-- ============================================================
-- KoeTirta - Sistem Pemesanan Biji Kopi (Coffee Beans Roastery)
-- Seed Data Awal (PostgreSQL / Neon Tech)
-- ============================================================

-- 1. Seed roles
INSERT INTO roles (id, name, description) VALUES
(1, 'customer', 'Pelanggan yang dapat memesan biji kopi dan melakukan pembayaran'),
(2, 'admin', 'Admin operasional untuk mengelola katalog beans, varian, stok, pesanan, dan verifikasi pembayaran'),
(3, 'superadmin', 'Super Admin dengan akses penuh termasuk pengelolaan user dan perubahan role')
ON CONFLICT (name) DO NOTHING;

SELECT setval('roles_id_seq', (SELECT MAX(id) FROM roles));

-- 2. Seed users (termasuk akun anggota kelompok & demo role)
INSERT INTO users (id, google_id, name, email, avatar_url, phone, role_id, is_active) VALUES
(1, 'google-superadmin-001', 'Muhammad Arya S', 'aryasantoso712@gmail.com', 'https://ui-avatars.com/api/?name=Muhammad+Arya&background=6F4E37&color=fff', '081234567801', 3, TRUE),
(2, 'google-admin-001', 'Yazid Indra Sangun', 'yazidindra28@gmail.com', 'https://ui-avatars.com/api/?name=Yazid+Indra&background=8B5A2B&color=fff', '081234567802', 3, TRUE),
(3, 'google-admin-002', 'Daeven Natan S M', 'daeven@koetirta.id', 'https://ui-avatars.com/api/?name=Daeven+Natan&background=5C4033&color=fff', '081234567803', 2, TRUE),
(4, 'google-customer-001', 'Alfredo Budi Dwi S', 'alfredobudi255@gmail.com', 'https://ui-avatars.com/api/?name=Alfredo+Budi&background=A0522D&color=fff', '081234567804', 1, TRUE),
(5, 'google-customer-002', 'Rina Kartika', 'rina.kartika@gmail.com', 'https://ui-avatars.com/api/?name=Rina+Kartika&background=D2691E&color=fff', '081298765432', 1, TRUE)
ON CONFLICT (email) DO NOTHING;

SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));

-- 3. Seed role_change_logs
INSERT INTO role_change_logs (user_id, changed_by, old_role_id, new_role_id, reason) VALUES
(2, 1, 1, 2, 'Penunjukan sebagai Admin Operasional Varian, Stok & Pesanan'),
(3, 1, 1, 2, 'Penunjukan sebagai Admin Manajemen Katalog Produk');

-- 4. Seed categories (Kategori Biji Kopi / Coffee Beans)
INSERT INTO categories (id, name, slug, description, is_active) VALUES
(1, 'Filter / Manual Brew Beans', 'filter-beans', 'Biji kopi sangrai light hingga light-medium roast khusus untuk seduhan manual brew (V60, Kalita, AeroPress, Chemex) dengan profil rasa fruity, floral, dan clean.', TRUE),
(2, 'Espresso Roast Beans', 'espresso-beans', 'Biji kopi sangrai medium hingga medium-dark roast untuk ekstraksi mesin espresso, moka pot, dan basis minuman kopi susu dengan crema tebal serta body kaya.', TRUE),
(3, 'Single Origin Nusantara', 'single-origin-nusantara', 'Biji kopi Arabika & Fine Robusta pilihan dari dataran tinggi terbaik Indonesia (Gayo, Kintamani, Toraja, Temanggung) dengan karakter terroir autentik.', TRUE),
(4, 'House Blend & Omni Roast', 'house-blend-omni', 'Racikan perpaduan biji kopi Arabika & Robusta serta sangrai omni roast yang serbaguna untuk seduhan filter, tubruk, maupun espresso.', TRUE),
(5, 'Specialty & Exotic Microlot', 'specialty-microlot', 'Biji kopi proses eksperimental (Anaerobic, Honey, Natural) dan jenis kopi langka seperti Liberika serta microlot Ethiopia & Kerinci.', TRUE)
ON CONFLICT (slug) DO NOTHING;

SELECT setval('categories_id_seq', (SELECT MAX(id) FROM categories));

-- 5. Seed products (Berbagai Macam Jenis Biji Kopi)
INSERT INTO products (id, category_id, name, slug, description, base_price, image_url, is_available) VALUES
(1, 1, 'Ethiopia Yirgacheffe Kochere (Filter)', 'ethiopia-yirgacheffe-kochere', '100% Arabika Ethiopia Washed Process, sangrai Light Roast khusus filter/V60. Tasting notes: Jasmine, Bergamot, White Peach, dan tea-like finish yang bersih.', 115000, 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=800&q=80', TRUE),
(2, 1, 'Aceh Gayo Pantan Musara Natural (Filter)', 'aceh-gayo-pantan-musara', 'Arabika Single Origin dataran tinggi Aceh Gayo 1600 mdpl proses Natural, sangrai Light-Medium Roast. Tasting notes: Wild Berry, Jackfruit, Brown Sugar, dan sweet finish.', 95000, 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80', TRUE),
(3, 2, 'KoeTirta Signature Espresso Blend', 'koetirta-signature-espresso-blend', 'House blend 70% Arabika Jawa Barat & 30% Fine Robusta Temanggung, sangrai Medium-Dark Roast. Tasting notes: Dark Chocolate, Roasted Almond, Caramel, dengan crema tebal.', 85000, 'https://images.unsplash.com/photo-1610889556528-9a770e32642f?auto=format&fit=crop&w=800&q=80', TRUE),
(4, 2, 'Brazil Santos & Mandheling Espresso', 'brazil-santos-mandheling-espresso', '100% Arabika Espresso Roast untuk mesin espresso rumahan maupun komersial. Tasting notes: Hazelnut, Milk Chocolate, Molasses, dan low acidity yang creamy.', 98000, 'https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=800&q=80', TRUE),
(5, 3, 'Bali Kintamani Black Honey Arabica', 'bali-kintamani-black-honey', 'Arabika Single Origin lereng Gunung Batur, Bali dengan proses Black Honey. Tasting notes: Sweet Orange, Cane Sugar, Floral, dengan keasaman cerah dan body seimbang.', 92000, 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80', TRUE),
(6, 3, 'Toraja Sapan Washed Arabica', 'toraja-sapan-washed', 'Arabika khas pegunungan Sapan, Tana Toraja proses Full Washed. Tasting notes: Sweet Spices, Dark Cocoa, Herbal lembut, dan clean aftertaste.', 96000, 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80', TRUE),
(7, 3, 'Temanggung Fine Robusta Natural', 'temanggung-fine-robusta', 'Fine Robusta petik merah asal Temanggung, Jawa Tengah proses Natural. Tasting notes: Dark Cocoa, Toasted Nut, Caramelized Sugar; sangat mantap untuk espresso, kopi susu, atau tubruk.', 68000, 'https://images.unsplash.com/photo-1511537190424-bbbab87ac5eb?auto=format&fit=crop&w=800&q=80', TRUE),
(8, 4, 'Nusantara Omni Roast Blend', 'nusantara-omni-roast-blend', 'Perpaduan 100% Arabika Gayo, Flores Bajawa, dan Ciwidey dengan profil sangrai Omni Roast. Fleksibel untuk seduhan manual filter, tubruk, hingga espresso modern.', 88000, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80', TRUE),
(9, 5, 'Jambi Liberika Excelsa Roast', 'jambi-liberika-excelsa', 'Jenis kopi langka Liberika asal lahan gambut Tanjung Jabung Barat, Jambi. Karakter aroma nangka (jackfruit) eksotis, smoky sweet, dan body tebal unik.', 82000, 'https://images.unsplash.com/photo-1504630083234-14187a9df0f5?auto=format&fit=crop&w=800&q=80', TRUE),
(10, 5, 'Kerinci Kayu Aro Anaerobic Natural', 'kerinci-kayu-aro-anaerobic', 'Microlot Arabika Gunung Kerinci fermentasi anaerobik 72 jam. Tasting notes: Tropical Fruit, Strawberry Jam, Winey Acidity, dan syrupy body yang kompleks.', 125000, 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?auto=format&fit=crop&w=800&q=80', TRUE)
ON CONFLICT (slug) DO NOTHING;

SELECT setval('products_id_seq', (SELECT MAX(id) FROM products));

-- 6. Seed product_variants
-- Keterangan kolom untuk Coffee Beans:
-- temperature = Level Sangrai (Roast Level)
-- size        = Berat Kemasan (200g / 250g / 500g / 1 Kg)
-- sugar_level = Gilingan (Whole Bean / Giling Halus / Giling Medium / Giling Kasar)
INSERT INTO product_variants (id, product_id, name, sku, temperature, size, sugar_level, price, stock, is_active) VALUES
-- 1. Ethiopia Yirgacheffe Kochere (Filter)
(1, 1, '200g - Whole Bean (Biji Utuh)', 'KT-ETHY-200-WB', 'Light Roast', '200g', 'Whole Bean', 115000, 28, TRUE),
(2, 1, '200g - Giling Medium (Filter/V60)', 'KT-ETHY-200-GM', 'Light Roast', '200g', 'Giling Medium', 115000, 20, TRUE),
(3, 1, '500g - Whole Bean (Biji Utuh)', 'KT-ETHY-500-WB', 'Light Roast', '500g', 'Whole Bean', 265000, 12, TRUE),

-- 2. Aceh Gayo Pantan Musara Natural (Filter)
(4, 2, '200g - Whole Bean (Biji Utuh)', 'KT-GAYO-200-WB', 'Light-Medium', '200g', 'Whole Bean', 95000, 32, TRUE),
(5, 2, '200g - Giling Medium (Filter/V60)', 'KT-GAYO-200-GM', 'Light-Medium', '200g', 'Giling Medium', 95000, 24, TRUE),
(6, 2, '500g - Whole Bean (Biji Utuh)', 'KT-GAYO-500-WB', 'Light-Medium', '500g', 'Whole Bean', 218000, 15, TRUE),

-- 3. KoeTirta Signature Espresso Blend
(7, 3, '250g - Whole Bean (Biji Utuh)', 'KT-ESPB-250-WB', 'Medium-Dark', '250g', 'Whole Bean', 85000, 40, TRUE),
(8, 3, '250g - Giling Halus (Espresso)', 'KT-ESPB-250-GH', 'Medium-Dark', '250g', 'Giling Halus', 85000, 30, TRUE),
(9, 3, '1 Kg - Whole Bean (Roastery Pack)', 'KT-ESPB-1KG-WB', 'Medium-Dark', '1 Kg', 'Whole Bean', 295000, 18, TRUE),

-- 4. Brazil Santos & Mandheling Espresso
(10, 4, '250g - Whole Bean (Biji Utuh)', 'KT-BRZM-250-WB', 'Medium Roast', '250g', 'Whole Bean', 98000, 25, TRUE),
(11, 4, '250g - Giling Halus (Espresso)', 'KT-BRZM-250-GH', 'Medium Roast', '250g', 'Giling Halus', 98000, 20, TRUE),
(12, 4, '1 Kg - Whole Bean (Roastery Pack)', 'KT-BRZM-1KG-WB', 'Medium Roast', '1 Kg', 'Whole Bean', 345000, 14, TRUE),

-- 5. Bali Kintamani Black Honey Arabica
(13, 5, '200g - Whole Bean (Biji Utuh)', 'KT-BALI-200-WB', 'Light-Medium', '200g', 'Whole Bean', 92000, 26, TRUE),
(14, 5, '200g - Giling Medium (Filter/V60)', 'KT-BALI-200-GM', 'Light-Medium', '200g', 'Giling Medium', 92000, 18, TRUE),
(15, 5, '500g - Whole Bean (Biji Utuh)', 'KT-BALI-500-WB', 'Light-Medium', '500g', 'Whole Bean', 210000, 12, TRUE),

-- 6. Toraja Sapan Washed Arabica
(16, 6, '200g - Whole Bean (Biji Utuh)', 'KT-TRJA-200-WB', 'Medium Roast', '200g', 'Whole Bean', 96000, 22, TRUE),
(17, 6, '200g - Giling Kasar (French Press)', 'KT-TRJA-200-GK', 'Medium Roast', '200g', 'Giling Kasar', 96000, 16, TRUE),

-- 7. Temanggung Fine Robusta Natural
(18, 7, '250g - Whole Bean (Biji Utuh)', 'KT-ROBT-250-WB', 'Medium-Dark', '250g', 'Whole Bean', 68000, 38, TRUE),
(19, 7, '250g - Giling Halus (Tubruk/Espresso)', 'KT-ROBT-250-GH', 'Medium-Dark', '250g', 'Giling Halus', 68000, 30, TRUE),
(20, 7, '1 Kg - Whole Bean (Roastery Pack)', 'KT-ROBT-1KG-WB', 'Medium-Dark', '1 Kg', 'Whole Bean', 235000, 16, TRUE),

-- 8. Nusantara Omni Roast Blend
(21, 8, '250g - Whole Bean (Biji Utuh)', 'KT-OMNI-250-WB', 'Omni Roast', '250g', 'Whole Bean', 88000, 30, TRUE),
(22, 8, '250g - Giling Medium (Manual Brew)', 'KT-OMNI-250-GM', 'Omni Roast', '250g', 'Giling Medium', 88000, 22, TRUE),
(23, 8, '500g - Whole Bean (Biji Utuh)', 'KT-OMNI-500-WB', 'Omni Roast', '500g', 'Whole Bean', 165000, 15, TRUE),

-- 9. Jambi Liberika Excelsa Roast
(24, 9, '200g - Whole Bean (Biji Utuh)', 'KT-LIBR-200-WB', 'Medium Roast', '200g', 'Whole Bean', 82000, 20, TRUE),
(25, 9, '200g - Giling Medium (Filter/Tubruk)', 'KT-LIBR-200-GM', 'Medium Roast', '200g', 'Giling Medium', 82000, 15, TRUE),

-- 10. Kerinci Kayu Aro Anaerobic Natural
(26, 10, '200g - Whole Bean (Biji Utuh)', 'KT-KRNC-200-WB', 'Light Roast', '200g', 'Whole Bean', 125000, 16, TRUE),
(27, 10, '200g - Giling Medium (Filter/V60)', 'KT-KRNC-200-GM', 'Light Roast', '200g', 'Giling Medium', 125000, 12, TRUE)
ON CONFLICT (sku) DO NOTHING;

SELECT setval('product_variants_id_seq', (SELECT MAX(id) FROM product_variants));

-- 7. Seed orders
INSERT INTO orders (id, order_number, user_id, customer_name, customer_phone, pickup_time, notes, total_amount, status) VALUES
(1, 'KT-20261116-0001', 4, 'Alfredo Budi Dwi S', '081234567804', '14:30 WIB', 'Tolong sertakan roast date terbaru ya kak', 285000, 'waiting_verification'),
(2, 'KT-20261116-0002', 5, 'Rina Kartika', '081298765432', '16:00 WIB', 'Ambil di roastery bar depan', 190000, 'ready_for_pickup'),
(3, 'KT-20261116-0003', 4, 'Alfredo Budi Dwi S', '081234567804', '17:00 WIB', 'Siapkan kantong kertas', 295000, 'pending_payment')
ON CONFLICT (order_number) DO NOTHING;

SELECT setval('orders_id_seq', (SELECT MAX(id) FROM orders));

-- 8. Seed order_items
INSERT INTO order_items (order_id, product_id, variant_id, product_name, variant_name, price, quantity, subtotal, notes) VALUES
(1, 1, 1, 'Ethiopia Yirgacheffe Kochere (Filter)', '200g - Whole Bean (Biji Utuh)', 115000, 1, 115000, 'Whole bean segar'),
(1, 3, 7, 'KoeTirta Signature Espresso Blend', '250g - Whole Bean (Biji Utuh)', 85000, 2, 170000, NULL),
(2, 2, 5, 'Aceh Gayo Pantan Musara Natural (Filter)', '200g - Giling Medium (Filter/V60)', 95000, 2, 190000, 'Giling untuk V60'),
(3, 3, 9, 'KoeTirta Signature Espresso Blend', '1 Kg - Whole Bean (Roastery Pack)', 295000, 1, 295000, NULL);

-- 9. Seed payments
INSERT INTO payments (order_id, bank_name, sender_name, sender_account_number, transfer_amount, proof_image_url, status, admin_notes, verified_by, verified_at) VALUES
(1, 'BCA', 'Alfredo Budi Dwi S', '8720192831', 285000, 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80', 'pending', NULL, NULL, NULL),
(2, 'Mandiri', 'Rina Kartika', '1400029381920', 190000, 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80', 'verified', 'Transfer telah masuk sesuai nominal.', 2, CURRENT_TIMESTAMP)
ON CONFLICT (order_id) DO NOTHING;
