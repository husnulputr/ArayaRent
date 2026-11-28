-- ==============================================================================
-- ArayaRent.id — Anti-Double-Booking & Rental Integrity Migration
-- "Perancangan E-Commerce ArayaRent.id sebagai Sistem Informasi Penyewaan Baju Adat"
-- ==============================================================================

-- 1. Enable btree_gist extension for PostgreSQL exclusion constraints
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- 2. Enhance BOOKINGS table with detailed rental & financial attributes
ALTER TABLE public.bookings
    ADD COLUMN IF NOT EXISTS delivery_address TEXT,
    ADD COLUMN IF NOT EXISTS delivery_fee NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
    ADD COLUMN IF NOT EXISTS down_payment_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (down_payment_amount >= 0),
    ADD COLUMN IF NOT EXISTS remaining_balance NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (remaining_balance >= 0),
    ADD COLUMN IF NOT EXISTS deposit_refund_status TEXT NOT NULL DEFAULT 'held'
        CHECK (deposit_refund_status IN ('held', 'refunded_full', 'deducted', 'forfeited')),
    ADD COLUMN IF NOT EXISTS deposit_refund_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (deposit_refund_amount >= 0),
    ADD COLUMN IF NOT EXISTS fitting_notes TEXT,
    ADD COLUMN IF NOT EXISTS payment_proof_url TEXT,
    ADD COLUMN IF NOT EXISTS payment_verified_by TEXT,
    ADD COLUMN IF NOT EXISTS payment_verified_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS reservation_expires_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS cancellation_reason TEXT;

-- 3. Enhance BOOKING_ITEMS with explicit schedule dates for multi-item flexibility
ALTER TABLE public.booking_items
    ADD COLUMN IF NOT EXISTS start_date DATE,
    ADD COLUMN IF NOT EXISTS end_date DATE,
    ADD COLUMN IF NOT EXISTS size_snapshot TEXT;

-- Set default dates from parent booking if empty
UPDATE public.booking_items bi
SET 
    start_date = b.start_date,
    end_date = b.end_date
FROM public.bookings b
WHERE bi.booking_id = b.id AND bi.start_date IS NULL;

-- 4. Dedicated Index for High-Performance Collision Checks
CREATE INDEX IF NOT EXISTS idx_booking_items_unit_schedule 
ON public.booking_items (inventory_unit_id, start_date, end_date);

CREATE INDEX IF NOT EXISTS idx_bookings_active_status
ON public.bookings (booking_status, payment_status, reservation_expires_at);

-- 5. FUNCTION: Check Unit Availability & Collision
-- Timezone context: Asia/Makassar (WITA / UTC+8)
CREATE OR REPLACE FUNCTION public.check_unit_collision(
    p_unit_id UUID,
    p_start_date DATE,
    p_end_date DATE,
    p_exclude_booking_id UUID DEFAULT NULL
)
RETURNS BOOLEAN AS $$
DECLARE
    v_conflict_count INTEGER;
    v_now_wita TIMESTAMPTZ := NOW() AT TIME ZONE 'Asia/Makassar';
BEGIN
    -- Check if physical unit is currently in maintenance or inactive
    IF EXISTS (
        SELECT 1 FROM public.inventory_units
        WHERE id = p_unit_id AND current_status IN ('Maintenance', 'Inactive')
    ) THEN
        RETURN TRUE; -- Collides/unavailable
    END IF;

    -- Check overlapping active bookings
    -- Collision condition: start_date <= p_end_date AND end_date >= p_start_date
    SELECT COUNT(*) INTO v_conflict_count
    FROM public.booking_items bi
    JOIN public.bookings b ON bi.booking_id = b.id
    WHERE bi.inventory_unit_id = p_unit_id
      AND (p_exclude_booking_id IS NULL OR b.id <> p_exclude_booking_id)
      AND b.booking_status IN ('pending', 'confirmed', 'ongoing')
      AND (
          -- If booking is pending, ignore if reservation hold (15 mins) has expired
          b.payment_status <> 'pending' 
          OR b.reservation_expires_at IS NULL 
          OR b.reservation_expires_at > v_now_wita
      )
      AND bi.start_date <= p_end_date
      AND bi.end_date >= p_start_date;

    RETURN v_conflict_count > 0;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. STORED PROCEDURE: Atomic Booking Creation with Row Locking
CREATE OR REPLACE FUNCTION public.create_booking_atomic(
    p_customer_name TEXT,
    p_customer_phone TEXT,
    p_customer_email TEXT,
    p_delivery_method TEXT,
    p_delivery_address TEXT,
    p_delivery_fee NUMERIC,
    p_start_date DATE,
    p_end_date DATE,
    p_duration_days INTEGER,
    p_notes TEXT,
    p_items JSONB, -- Array of { productId, size, rentalPrice, deposit }
    p_created_by TEXT DEFAULT 'Customer'
)
RETURNS JSONB AS $$
DECLARE
    v_booking_id UUID;
    v_booking_number TEXT;
    v_item JSONB;
    v_unit_id UUID;
    v_total_rent NUMERIC := 0;
    v_total_deposit NUMERIC := 0;
    v_grand_total NUMERIC := 0;
    v_expires_at TIMESTAMPTZ := (NOW() AT TIME ZONE 'Asia/Makassar') + INTERVAL '15 minutes';
    v_date_prefix TEXT := TO_CHAR(NOW() AT TIME ZONE 'Asia/Makassar', 'YYYYMMDD');
    v_rand_suffix TEXT := LPAD(FLOOR(RANDOM() * 9000 + 1000)::TEXT, 4, '0');
BEGIN
    v_booking_number := 'AR-' || v_date_prefix || '-' || v_rand_suffix;

    -- Validate dates
    IF p_end_date < p_start_date THEN
        RAISE EXCEPTION 'Tanggal pengembalian tidak boleh sebelum tanggal mulai sewa.';
    END IF;

    -- 1. Create parent booking record
    INSERT INTO public.bookings (
        booking_number,
        customer_name,
        customer_phone,
        customer_email,
        delivery_method,
        delivery_address,
        delivery_fee,
        start_date,
        end_date,
        duration_days,
        total_amount,
        deposit_amount,
        payment_status,
        booking_status,
        reservation_expires_at,
        fitting_notes,
        created_at,
        updated_at
    ) VALUES (
        v_booking_number,
        p_customer_name,
        p_customer_phone,
        p_customer_email,
        p_delivery_method,
        p_delivery_address,
        COALESCE(p_delivery_fee, 0),
        p_start_date,
        p_end_date,
        p_duration_days,
        0, -- Will update with exact sum
        0,
        'pending',
        'pending',
        v_expires_at,
        p_notes,
        NOW(),
        NOW()
    ) RETURNING id INTO v_booking_id;

    -- 2. Process each item and acquire row lock on physical unit
    FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
    LOOP
        -- Find available inventory unit of this product & size, locking the row FOR UPDATE
        SELECT id INTO v_unit_id
        FROM public.inventory_units iu
        WHERE iu.product_id = (v_item->>'productId')::UUID
          AND LOWER(iu.size) = LOWER(v_item->>'size')
          AND iu.current_status IN ('Available', 'Reserved')
          AND NOT public.check_unit_collision(iu.id, p_start_date, p_end_date)
        ORDER BY iu.inventory_code ASC
        LIMIT 1
        FOR UPDATE SKIP LOCKED;

        IF v_unit_id IS NULL THEN
            -- Rollback entire transaction immediately
            RAISE EXCEPTION 'Unit fisik untuk busana % ukuran % tidak tersedia pada tanggal % s/d %.',
                v_item->>'productName', v_item->>'size', p_start_date, p_end_date;
        END IF;

        -- Insert booking item
        INSERT INTO public.booking_items (
            booking_id,
            product_id,
            inventory_unit_id,
            size,
            rental_price,
            deposit,
            start_date,
            end_date
        ) VALUES (
            v_booking_id,
            (v_item->>'productId')::UUID,
            v_unit_id,
            v_item->>'size',
            (v_item->>'rentalPrice')::NUMERIC,
            (v_item->>'deposit')::NUMERIC,
            p_start_date,
            p_end_date
        );

        v_total_rent := v_total_rent + (v_item->>'rentalPrice')::NUMERIC;
        v_total_deposit := v_total_deposit + (v_item->>'deposit')::NUMERIC;
    END LOOP;

    v_grand_total := v_total_rent + v_total_deposit + COALESCE(p_delivery_fee, 0);

    -- 3. Update parent booking with definitive totals
    UPDATE public.bookings
    SET 
        total_amount = v_grand_total,
        deposit_amount = v_total_deposit,
        remaining_balance = v_grand_total
    WHERE id = v_booking_id;

    -- 4. Audit Log
    INSERT INTO public.audit_logs (
        action,
        entity_type,
        entity_id,
        details,
        created_at
    ) VALUES (
        'CREATE_BOOKING_ATOMIC',
        'bookings',
        v_booking_id::TEXT,
        jsonb_build_object(
            'booking_number', v_booking_number,
            'customer_name', p_customer_name,
            'total_amount', v_grand_total,
            'created_by', p_created_by
        ),
        NOW()
    );

    RETURN jsonb_build_object(
        'success', true,
        'bookingId', v_booking_id,
        'bookingNumber', v_booking_number,
        'totalAmount', v_grand_total,
        'depositAmount', v_total_deposit,
        'expiresAt', v_expires_at
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

