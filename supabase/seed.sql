-- ==============================================================================
-- ArayaRent.id — Seed Data
-- ==============================================================================

-- 1. Insert Initial Categories
INSERT INTO public.categories (id, name, slug, description, image, display_order, is_published)
VALUES
    ('c1111111-1111-1111-1111-111111111111', 'Baju Bodo', 'baju-bodo', 'Busana tradisional tertua khas suku Bugis-Makassar berbahan kain sutra beraneka warna', '/images/hero-baju-bodo.jpg', 1, true),
    ('c2222222-2222-2222-2222-222222222222', 'Jas Modern', 'jas-modern', 'Setelan jas formal slim-fit dan kontemporer untuk wisuda, pesta, dan acara resmi', '/images/cat-jas-modern.jpg', 2, true),
    ('c3333333-3333-3333-3333-333333333333', 'Jas Tutup', 'jas-tutup', 'Jas adat pria khas Makassar berkerah tegak, lengkap ornamen sulam benang emas & songkok', '/images/cat-jas-tutup.jpg', 3, true),
    ('c4444444-4444-4444-4444-444444444444', 'Baju Adat', 'baju-adat', 'Koleksi lengkap busana adat pengantin Bugis-Makassar dan pakaian adat Nusantara', '/images/promo-wedding-couple.jpg', 4, true),
    ('c5555555-5555-5555-5555-555555555555', 'Gaun Pesta', 'gaun-pesta', 'Gaun malam premium dengan siluet anggun, bahan satin silk dan brokat mewah', '/images/cat-gaun-pesta.jpg', 5, true),
    ('c6666666-6666-6666-6666-666666666666', 'Kebaya', 'kebaya', 'Kebaya modern brokat Prancis bertabur payet elegan dengan padanan sarung batik sutra', '/images/cat-kebaya.jpg', 6, true),
    ('c7777777-7777-7777-7777-777777777777', 'Kaftan', 'kaftan', 'Kaftan sutra melayang dengan aplikasi bordir tangan halus untuk tampilan anggun bersahaja', '/images/cat-kaftan.jpg', 7, true),
    ('c8888888-8888-8888-8888-888888888888', 'Aksesoris', 'aksesoris', 'Pelengkap busana adat seperti Bando Kande-kande, Ponto Naga, Kalung Geno Ma''bule, dan Bros', '/images/cat-aksesoris.jpg', 8, true)
ON CONFLICT (slug) DO NOTHING;

-- 2. Insert Products
INSERT INTO public.products (
    id, sku, name, slug, category_id, short_description, description, rental_price, rental_duration_days, additional_day_price, deposit, late_fee_per_day,
    clothing_type, color, material, style, included_accessories, sizes, bust_measurement, waist_measurement, garment_length, recommended_height, condition,
    main_image_url, is_featured, is_popular, publication_status
) VALUES
(
    'p1111111-1111-1111-1111-111111111111', 'BDO-010', 'Baju Bodo 010', 'baju-bodo-010', 'c1111111-1111-1111-1111-111111111111',
    'Baju Bodo sutra ungu plum khas bangsawan Bugis-Makassar dengan tenunan sarung sutra Lipa Sabbe.',
    'Baju Bodo sutra ungu plum khas bangsawan Bugis-Makassar dengan tenunan sarung sutra Lipa Sabbe motif cura labba benang emas. Dilengkapi aksesoris bando kande-kande dan kalung adat.',
    150000, 3, 40000, 50000, 25000,
    'Baju Bodo Klasik', 'Deep Plum', 'Sutra Sengkang', 'Adat Bugis-Makassar Klasik',
    ARRAY['Atasan Baju Bodo Sutra', 'Kain Sarung Lipa Sabbe Tenun', 'Set Bando Adat Kande-Kande Emas', 'Kalung Geno Ma''bule & Gelang Ponto'],
    ARRAY['S', 'M', 'L', 'XL'], '92-104 cm', 'Free size', '125 cm', '155-170 cm', 'Sangat Baik',
    '/images/hero-baju-bodo.jpg', true, true, 'published'
),
(
    'p2222222-2222-2222-2222-222222222222', 'BDO-011', 'Baju Bodo 011', 'baju-bodo-011', 'c1111111-1111-1111-1111-111111111111',
    'Baju Bodo warna hijau zamrud (emerald) dengan aksen sulam bordir benang emas di bagian dada dan lengan.',
    'Baju Bodo warna hijau zamrud (emerald) dengan aksen sulam bordir benang emas di bagian dada dan lengan. Sangat diminati untuk acara lamaran (Mappetuada) serta resepsi adat.',
    150000, 3, 40000, 50000, 25000,
    'Baju Bodo Lamaran', 'Emerald Green', 'Sutra Halus Makassar', 'Modern Tradisional',
    ARRAY['Atasan Baju Bodo Sutra Halus', 'Sarung Tenun Sutra Sengkang', 'Set Perhiasan Adat Lengkap', 'Manset dalaman senada'],
    ARRAY['M', 'L', 'XL'], '96-108 cm', 'Free size', '128 cm', '155-170 cm', 'Sangat Baik',
    '/images/prod-baju-bodo-011.jpg', true, true, 'published'
),
(
    'p3333333-3333-3333-3333-333333333333', 'BDO-012', 'Baju Bodo 012', 'baju-bodo-012', 'c1111111-1111-1111-1111-111111111111',
    'Baju Bodo warna broken white champagne dengan taburan payet mutiara dan sarung sutra corak lontara emas.',
    'Baju Bodo warna broken white champagne dengan taburan payet mutiara dan sarung sutra corak lontara emas. Menghadirkan kesan suci, anggun, dan mewah nan modern.',
    150000, 3, 40000, 50000, 25000,
    'Baju Bodo Akad/Resepsi', 'Warm Ivory', 'Organza Sutra Premium', 'Glamour Tradisional',
    ARRAY['Atasan Baju Bodo Mutiara', 'Sarung Sutra Lontara Gold', 'Aksesoris Emas Klasik', 'Garment Bag Anti Debu'],
    ARRAY['S', 'M', 'L'], '88-100 cm', 'Free size', '130 cm', '155-170 cm', 'Baru',
    '/images/prod-baju-bodo-012.jpg', true, true, 'published'
),
(
    'p4444444-4444-4444-4444-444444444444', 'JAS-001', 'Jas Modern 001', 'jas-modern-001', 'c2222222-2222-2222-2222-222222222222',
    'Setelan jas formal pria potongan slim-fit warna midnight black dengan bahan semi-wool berstruktur rapi.',
    'Setelan jas formal pria potongan slim-fit warna midnight black dengan bahan semi-wool berstruktur rapi, tidak mudah kusut, dan breathable untuk cuaca tropis Makassar.',
    120000, 3, 35000, 50000, 20000,
    'Jas Formal Slim-Fit', 'Midnight Black', 'Semi Wool Premium', 'Modern Slim-Fit',
    ARRAY['Jas Blazer Formal', 'Celana Panjang Senada', 'Dasi Kupu-Kupu / Slim Tie', 'Cover Bag Jas'],
    ARRAY['M', 'L', 'XL', 'XXL'], '98-112 cm', '78-94 cm', '72 cm', '165-182 cm', 'Sangat Baik',
    '/images/prod-jas-modern-001.jpg', false, true, 'published'
),
(
    'p5555555-5555-5555-5555-555555555555', 'KAF-005', 'Kaftan Sutra 005', 'kaftan-sutra-005', 'c7777777-7777-7777-7777-777777777777',
    'Kaftan anggun sutra satin warna rose gold dengan bordir tangan kristal swarovski di bagian leher.',
    'Kaftan anggun sutra satin warna rose gold dengan bordir tangan kristal swarovski di bagian leher dan pergelangan tangan. Nyaman dan memberi siluet ramping bercahaya.',
    135000, 3, 35000, 50000, 20000,
    'Kaftan Pesta', 'Rose Gold', 'Sutra Satin Armani', 'Loose Fit Elegant',
    ARRAY['Kaftan Sutra Armani Bordir Kristal', 'Inner Gamis Manset Senada', 'Hanger Mewah'],
    ARRAY['All Size (Fit to XL)'], 'Free Size hingga 115 cm', 'Free size', '140 cm', '155-172 cm', 'Sangat Baik',
    '/images/prod-kaftan-005.jpg', false, false, 'published'
)
ON CONFLICT (sku) DO NOTHING;

-- 3. Insert Physical Inventory Units
INSERT INTO public.inventory_units (id, product_id, inventory_code, size, condition, current_status, accessories_complete, notes)
VALUES
    ('i1111111-1111-1111-1111-111111111111', 'p1111111-1111-1111-1111-111111111111', 'BDO-010-S-01', 'S', 'Sangat Baik', 'Available', true, 'Rak Adat Wanita A1'),
    ('i2222222-2222-2222-2222-222222222222', 'p1111111-1111-1111-1111-111111111111', 'BDO-010-M-01', 'M', 'Sangat Baik', 'Available', true, 'Rak Adat Wanita A1'),
    ('i3333333-3333-3333-3333-333333333333', 'p1111111-1111-1111-1111-111111111111', 'BDO-010-L-01', 'L', 'Sangat Baik', 'Rented', true, 'Sedang disewa order #AR-2026-001'),
    ('i4444444-4444-4444-4444-444444444444', 'p2222222-2222-2222-2222-222222222222', 'BDO-011-M-01', 'M', 'Sangat Baik', 'Available', true, 'Rak Adat Wanita A2'),
    ('i5555555-5555-5555-5555-555555555555', 'p2222222-2222-2222-2222-222222222222', 'BDO-011-L-01', 'L', 'Sangat Baik', 'Available', true, 'Rak Adat Wanita A2'),
    ('i6666666-6666-6666-6666-666666666666', 'p3333333-3333-3333-3333-333333333333', 'BDO-012-M-01', 'M', 'Baru', 'Available', true, 'Koleksi Baru Showcase'),
    ('i7777777-7777-7777-7777-777777777777', 'p4444444-4444-4444-4444-444444444444', 'JAS-001-L-01', 'L', 'Sangat Baik', 'Available', true, 'Rak Jas Pria B1'),
    ('i8888888-8888-8888-8888-888888888888', 'p4444444-4444-4444-4444-444444444444', 'JAS-001-XL-01', 'XL', 'Baik', 'Maintenance', true, 'Perbaikan kancing jas')
ON CONFLICT (inventory_code) DO NOTHING;

-- 4. Insert Initial Bookings & Payments for Demonstration
INSERT INTO public.bookings (
    id, booking_number, customer_name, customer_phone, customer_email,
    start_date, end_date, duration_days, total_amount, deposit_amount,
    payment_status, booking_status, delivery_method, admin_notes
) VALUES
(
    'b1111111-1111-1111-1111-111111111111', 'AR-2026-001', 'Nurul Aulia, S.Ked', '081244556677', 'nurul.aulia@gmail.com',
    '2026-10-10', '2026-10-13', 3, 200000, 50000,
    'paid', 'ongoing', 'Pickup di Galeri (Makassar)', 'Acara mappetuada keluarga di Pettarani'
),
(
    'b2222222-2222-2222-2222-222222222222', 'AR-2026-002', 'Andi Muhammad Fahri', '085299887766', 'fahri.andi@yahoo.com',
    '2026-10-14', '2026-10-17', 3, 170000, 50000,
    'paid', 'confirmed', 'Kurir Antar-Jemput Makassar', 'Sewa jas untuk wisuda UNHAS'
),
(
    'b3333333-3333-3333-3333-333333333333', 'AR-2026-003', 'Siti Rahmawati', '082133445588', 'siti.rahma@gmail.com',
    '2026-10-18', '2026-10-21', 3, 200000, 50000,
    'pending', 'pending', 'Pickup di Galeri (Makassar)', 'Menunggu konfirmasi transfer DP'
)
ON CONFLICT (booking_number) DO NOTHING;

-- 5. Insert Booking Items
INSERT INTO public.booking_items (id, booking_id, product_id, inventory_unit_id, size, rental_price, deposit)
VALUES
    ('bi111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'p1111111-1111-1111-1111-111111111111', 'i3333333-3333-3333-3333-333333333333', 'L', 150000, 50000),
    ('bi222222-2222-2222-2222-222222222222', 'b2222222-2222-2222-2222-222222222222', 'p4444444-4444-4444-4444-444444444444', 'i7777777-7777-7777-7777-777777777777', 'L', 120000, 50000)
ON CONFLICT (id) DO NOTHING;

-- 6. Insert Payments
INSERT INTO public.payments (id, booking_id, amount, provider, payment_method, transaction_id, payment_status, paid_at)
VALUES
    ('pay11111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 200000, 'Midtrans', 'QRIS Mandiri', 'MID-20261010-001', 'paid', NOW() - INTERVAL '2 days'),
    ('pay22222-2222-2222-2222-222222222222', 'b2222222-2222-2222-2222-222222222222', 170000, 'Midtrans', 'BCA Virtual Account', 'MID-20261011-002', 'paid', NOW() - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;

-- 7. Insert Site Settings
INSERT INTO public.site_settings (key, value)
VALUES
(
    'business_profile',
    '{"business_name": "Araya Official Makassar", "website_name": "Arayarent", "address": "Jl. Swadaya, Masale, Kec. Panakkukang, Kota Makassar, Sulawesi Selatan", "whatsapp": "6281141014877", "instagram": "@arayaofficial.id", "email": "kontak@arayarent.id"}'::jsonb
),
(
    'rental_policy',
    '{"default_duration_days": 3, "pickup_time": "10:00 - 20:00 WITA", "late_fee_per_day": 25000, "default_deposit": 50000, "damage_terms": "Dikenakan biaya penggantian proporsional sesuai tingkat kerusakan kain/aksesoris"}'::jsonb
)
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
