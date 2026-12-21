# Database KoeTirta (PostgreSQL / Neon Tech)

Folder ini berisi skema dan data awal (seed) untuk sistem pemesanan kopi **KoeTirta**.

## Daftar Tabel (9 Tabel)

1. `roles` — Menyimpan hak akses pengguna (`customer`, `admin`, `superadmin`).
2. `users` — Menyimpan data akun pengguna dan integrasi Google OAuth (`google_id`).
3. `role_change_logs` — Mencatat riwayat perubahan role pengguna oleh Superadmin.
4. `categories` — Menyimpan kategori katalog kopi dan minuman.
5. `products` — Menyimpan data produk utama beserta harga dasar dan gambar.
6. `product_variants` — Menyimpan varian produk (suhu, ukuran, level gula, harga varian, dan stok).
7. `orders` — Menyimpan data transaksi pesanan pelanggan dan jadwal pengambilan (`pickup_time`).
8. `order_items` — Menyimpan rincian item produk dan varian pada setiap pesanan.
9. `payments` — Menyimpan bukti pembayaran transfer bank dan status verifikasi admin.

## Cara Menjalankan di Neon Tech / PostgreSQL

1. Pastikan variabel `DATABASE_URL` pada `.env.local` mengarah ke connection string Neon Tech Anda.
2. Anda dapat mengeksekusi `schema.sql` diikuti `seed.sql` melalui Neon SQL Editor, `psql`, atau tombol **Inisialisasi / Reset Database** jika tersedia pada mode development.
