-- ==============================================================================
-- ArayaRent.id — PostgreSQL Database Schema
-- "Sistem Informasi Penyewaan Baju Adat pada Araya Official Makassar"
-- ==============================================================================

-- Enable UUID and Btree Gist extensions (for atomic booking exclusion constraints)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "btree_gist";

-- 1. PROFILES (Admins, Staff, and Customers)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('admin', 'staff', 'customer')),
    phone TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. CATEGORIES
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    image TEXT,
    display_order INTEGER NOT NULL DEFAULT 0,
    is_published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. PRODUCTS (Catalog)
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
    short_description TEXT,
    description TEXT,
    rental_price NUMERIC(12, 2) NOT NULL CHECK (rental_price >= 0),
    rental_duration_days INTEGER NOT NULL DEFAULT 3 CHECK (rental_duration_days > 0),
    additional_day_price NUMERIC(12, 2) DEFAULT 0 CHECK (additional_day_price >= 0),
    deposit NUMERIC(12, 2) DEFAULT 0 CHECK (deposit >= 0),
    late_fee_per_day NUMERIC(12, 2) DEFAULT 25000 CHECK (late_fee_per_day >= 0),
    damage_policy TEXT,
    
    -- Clothing Specs
    clothing_type TEXT,
    color TEXT,
    material TEXT,
    style TEXT,
    included_accessories TEXT[] DEFAULT '{}',
    sizes TEXT[] NOT NULL DEFAULT '{"M"}',
    bust_measurement TEXT,
    waist_measurement TEXT,
    garment_length TEXT,
    recommended_height TEXT,
    condition TEXT DEFAULT 'Sangat Baik',
    admin_notes TEXT,
    tags TEXT[] DEFAULT '{}',
    
    -- Media & Flags
    main_image_url TEXT NOT NULL,
    inventory_quantity INTEGER NOT NULL DEFAULT 1 CHECK (inventory_quantity >= 0),
    is_featured BOOLEAN NOT NULL DEFAULT false,
    is_popular BOOLEAN NOT NULL DEFAULT false,
    publication_status TEXT NOT NULL DEFAULT 'published' CHECK (publication_status IN ('draft', 'published', 'archived')),
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. PRODUCT IMAGES (Gallery)
CREATE TABLE IF NOT EXISTS public.product_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    is_main BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. INVENTORY UNITS (Physical rental items)
CREATE TABLE IF NOT EXISTS public.inventory_units (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
    inventory_code TEXT NOT NULL UNIQUE,
    size TEXT NOT NULL,
    condition TEXT NOT NULL DEFAULT 'Sangat Baik' CHECK (condition IN ('Baru', 'Sangat Baik', 'Baik', 'Perlu Perbaikan')),
    current_status TEXT NOT NULL DEFAULT 'Available' CHECK (current_status IN ('Available', 'Reserved', 'Rented', 'Maintenance', 'Inactive')),
    accessories_complete BOOLEAN NOT NULL DEFAULT true,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. CUSTOMERS (Guest or registered rental clients)
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    id_card_number TEXT,
    address TEXT,
    instagram_handle TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. BOOKINGS
CREATE TABLE IF NOT EXISTS public.bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_number TEXT NOT NULL UNIQUE,
    customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_email TEXT,
    id_card_number TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration_days INTEGER NOT NULL CHECK (duration_days > 0),
    total_amount NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
    deposit_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (deposit_amount >= 0),
    down_payment_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (down_payment_amount >= 0),
    remaining_balance NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (remaining_balance >= 0),
    payment_type TEXT NOT NULL DEFAULT 'full' CHECK (payment_type IN ('full', 'dp')),
    delivery_method TEXT NOT NULL DEFAULT 'Pickup di Galeri (Makassar)',
    delivery_address TEXT,
    delivery_fee NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (delivery_fee >= 0),
    fitting_notes TEXT,
    payment_proof_url TEXT,
    payment_verified_by TEXT,
    payment_verified_at TIMESTAMPTZ,
    reservation_expires_at TIMESTAMPTZ,
    cancellation_reason TEXT,
    deposit_refund_status TEXT DEFAULT 'held' CHECK (deposit_refund_status IN ('held', 'refunded_full', 'deducted', 'forfeited')),
    deposit_refund_amount NUMERIC(12, 2) DEFAULT 0 CHECK (deposit_refund_amount >= 0),
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'expired', 'refunded')),
    booking_status TEXT NOT NULL DEFAULT 'pending' CHECK (booking_status IN ('pending', 'confirmed', 'ongoing', 'completed', 'cancelled')),
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT valid_dates CHECK (end_date >= start_date)
);

-- 8. BOOKING ITEMS (With Exclusion Constraint preventing double-booking collision)
CREATE TABLE IF NOT EXISTS public.booking_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    inventory_unit_id UUID REFERENCES public.inventory_units(id) ON DELETE SET NULL,
    inventory_code TEXT,
    product_name TEXT,
    size TEXT NOT NULL,
    rental_price NUMERIC(12, 2) NOT NULL,
    deposit NUMERIC(12, 2) NOT NULL DEFAULT 0,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT valid_item_dates CHECK (end_date >= start_date),
    CONSTRAINT no_overlapping_unit_rental
    EXCLUDE USING gist (
        inventory_unit_id WITH =,
        daterange(start_date, end_date, '[]') WITH &&
    ) WHERE (is_active = true AND inventory_unit_id IS NOT NULL)
);

-- 9. PAYMENTS
CREATE TABLE IF NOT EXISTS public.payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE RESTRICT,
    amount NUMERIC(12, 2) NOT NULL CHECK (amount > 0),
    provider TEXT NOT NULL DEFAULT 'Midtrans',
    payment_method TEXT,
    transaction_id TEXT UNIQUE,
    payment_status TEXT NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'expired', 'refunded')),
    paid_at TIMESTAMPTZ,
    raw_response JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. PAYMENT EVENTS (Webhook log for idempotency)
CREATE TABLE IF NOT EXISTS public.payment_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID REFERENCES public.payments(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    status TEXT NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. RETURNS
CREATE TABLE IF NOT EXISTS public.returns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE RESTRICT,
    actual_return_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    condition_after TEXT NOT NULL DEFAULT 'Sempurna',
    missing_accessories TEXT[] DEFAULT '{}',
    damage_notes TEXT,
    late_days INTEGER NOT NULL DEFAULT 0,
    late_fee_assessed NUMERIC(12, 2) NOT NULL DEFAULT 0,
    inspection_result TEXT NOT NULL DEFAULT 'Sempurna' CHECK (inspection_result IN ('Sempurna', 'Denda Keterlambatan', 'Kerusakan Ringan', 'Aksesoris Hilang')),
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. RETURN ITEMS
CREATE TABLE IF NOT EXISTS public.return_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    return_id UUID NOT NULL REFERENCES public.returns(id) ON DELETE CASCADE,
    inventory_unit_id UUID NOT NULL REFERENCES public.inventory_units(id) ON DELETE RESTRICT,
    condition TEXT NOT NULL,
    status_after TEXT NOT NULL CHECK (status_after IN ('Available', 'Maintenance', 'Inactive')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. SITE SETTINGS
CREATE TABLE IF NOT EXISTS public.site_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    key TEXT NOT NULL UNIQUE,
    value JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 14. AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    details JSONB,
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==============================================================================
-- INDEXES FOR PERFORMANCE
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(publication_status);
CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products(sku);
CREATE INDEX IF NOT EXISTS idx_inventory_product ON public.inventory_units(product_id);
CREATE INDEX IF NOT EXISTS idx_inventory_status ON public.inventory_units(current_status);
CREATE INDEX IF NOT EXISTS idx_inventory_code ON public.inventory_units(inventory_code);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(booking_status);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON public.bookings(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON public.payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_transaction ON public.payments(transaction_id);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.returns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.return_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Helper function: Is Current User Admin?
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. Profiles Policies
CREATE POLICY "Public profiles can view basic info" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Admins full manage profiles" ON public.profiles FOR ALL USING (public.is_admin());
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- 2. Categories Policies
CREATE POLICY "Public read published categories" ON public.categories FOR SELECT USING (is_published = true OR public.is_admin());
CREATE POLICY "Admins full manage categories" ON public.categories FOR ALL USING (public.is_admin());

-- 3. Products Policies
CREATE POLICY "Public read published products" ON public.products FOR SELECT USING (publication_status = 'published' OR public.is_admin());
CREATE POLICY "Admins full manage products" ON public.products FOR ALL USING (public.is_admin());

-- 4. Product Images Policies
CREATE POLICY "Public read product images" ON public.product_images FOR SELECT USING (true);
CREATE POLICY "Admins full manage product images" ON public.product_images FOR ALL USING (public.is_admin());

-- 5. Inventory Units Policies
CREATE POLICY "Public can view inventory availability" ON public.inventory_units FOR SELECT USING (true);
CREATE POLICY "Admins full manage inventory" ON public.inventory_units FOR ALL USING (public.is_admin());

-- 6. Customers Policies
CREATE POLICY "Admins view all customers" ON public.customers FOR ALL USING (public.is_admin());
CREATE POLICY "Users view own customer profile" ON public.customers FOR SELECT USING (auth.uid() = user_id);

-- 7. Bookings Policies
CREATE POLICY "Admins full manage bookings" ON public.bookings FOR ALL USING (public.is_admin());
CREATE POLICY "Public create booking" ON public.bookings FOR INSERT WITH CHECK (true);

-- 8. Booking Items Policies
CREATE POLICY "Admins full manage booking items" ON public.booking_items FOR ALL USING (public.is_admin());
CREATE POLICY "Public insert booking items" ON public.booking_items FOR INSERT WITH CHECK (true);

-- 9. Payments Policies
CREATE POLICY "Admins full manage payments" ON public.payments FOR ALL USING (public.is_admin());

-- 10. Payment Events Policies
CREATE POLICY "Admins full manage payment events" ON public.payment_events FOR ALL USING (public.is_admin());

-- 11. Returns Policies
CREATE POLICY "Admins full manage returns" ON public.returns FOR ALL USING (public.is_admin());

-- 12. Return Items Policies
CREATE POLICY "Admins full manage return items" ON public.return_items FOR ALL USING (public.is_admin());

-- 13. Site Settings Policies
CREATE POLICY "Public view public site settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Admins full manage site settings" ON public.site_settings FOR ALL USING (public.is_admin());

-- 14. Audit Logs Policies
CREATE POLICY "Only admins view audit logs" ON public.audit_logs FOR SELECT USING (public.is_admin());
CREATE POLICY "System insert audit logs" ON public.audit_logs FOR INSERT WITH CHECK (true);

-- ==============================================================================
-- 15. ATOMIC FUNCTIONS FOR DOUBLE-BOOKING PREVENTION & CONCURRENCY CONTROL
-- ==============================================================================

-- Function 1: Atomic Unit Allocation with Row Locking (Prevents race conditions)
CREATE OR REPLACE FUNCTION public.allocate_inventory_unit_atomic(
    p_product_id UUID,
    p_size TEXT,
    p_start_date DATE,
    p_end_date DATE
)
RETURNS UUID AS $$
DECLARE
    v_unit_id UUID;
BEGIN
    -- Auto-expire any stale pending reservations before allocating
    PERFORM public.expire_stale_reservations();

    -- Select and lock a physical inventory unit that is ready and has no overlapping active rentals
    SELECT u.id INTO v_unit_id
    FROM public.inventory_units u
    WHERE u.product_id = p_product_id
      AND u.size = p_size
      AND u.current_status IN ('Available', 'Reserved')
      AND NOT EXISTS (
          SELECT 1
          FROM public.booking_items bi
          JOIN public.bookings b ON b.id = bi.booking_id
          WHERE bi.inventory_unit_id = u.id
            AND bi.is_active = true
            AND b.booking_status NOT IN ('cancelled', 'completed')
            AND NOT (
                b.payment_status = 'pending'
                AND b.reservation_expires_at IS NOT NULL
                AND b.reservation_expires_at < NOW()
            )
            AND b.start_date <= p_end_date
            AND b.end_date >= p_start_date
      )
    ORDER BY u.inventory_code ASC
    LIMIT 1
    FOR UPDATE SKIP LOCKED;

    RETURN v_unit_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function 2: Expire Stale Reservations (15-Minute Hold Release)
CREATE OR REPLACE FUNCTION public.expire_stale_reservations()
RETURNS INTEGER AS $$
DECLARE
    v_expired_count INTEGER := 0;
BEGIN
    WITH expired AS (
        UPDATE public.bookings
        SET booking_status = 'cancelled',
            payment_status = 'expired',
            cancellation_reason = 'Waktu reservasi sementara (15 menit) telah kedaluwarsa sebelum pembayaran dikonfirmasi.',
            updated_at = NOW()
        WHERE payment_status = 'pending'
          AND reservation_expires_at IS NOT NULL
          AND reservation_expires_at < NOW()
        RETURNING id
    ),
    deactivated_items AS (
        UPDATE public.booking_items
        SET is_active = false
        WHERE booking_id IN (SELECT id FROM expired)
        RETURNING id
    )
    SELECT COUNT(*) INTO v_expired_count FROM expired;

    -- Return number of released bookings
    RETURN v_expired_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==============================================================================
-- 16. SUPABASE REALTIME REPLICATION SETUP
-- ==============================================================================
-- Enable Realtime publication for key operational tables so client subscriptions
-- receive live row changes (INSERT, UPDATE, DELETE) automatically
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.products;
        EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.categories;
        EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.inventory_units;
        EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.bookings;
        EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.booking_items;
        EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.payments;
        EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.returns;
        EXCEPTION WHEN OTHERS THEN NULL; END;
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.site_settings;
        EXCEPTION WHEN OTHERS THEN NULL; END;
    END IF;
END;
$$;

