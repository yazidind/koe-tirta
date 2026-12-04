# koe-tirta

Kelompok 2
1. yazid indra sangun (23083000094)


# KoeTirta - Sistem Pemesanan Kopi

Sistem pemesanan kopi berbasis web untuk melihat katalog,
memilih varian kopi, melakukan checkout, membayar melalui
transfer bank, dan mengambil pesanan di lokasi KoeTirta.

## Teknologi

- Next.js
- React.js
- TypeScript
- PostgreSQL
- REST API
- Google OAuth 2.0

## Struktur Proyek

koe-tirta/
├── public/
│   ├── images/
│   │   ├── products/
│   │   └── logo.png
│   └── icons/
│
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── katalog/
│   │   │   │   └── page.tsx
│   │   │   ├── produk/
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx
│   │   │   └── layout.tsx
│   │   │
│   │   ├── (customer)/
│   │   │   ├── checkout/
│   │   │   │   └── page.tsx
│   │   │   └── pesanan/
│   │   │       ├── page.tsx
│   │   │       └── [orderNumber]/
│   │   │           ├── page.tsx
│   │   │           └── pembayaran/
│   │   │               └── page.tsx
│   │   │
│   │   ├── admin/
│   │   │   ├── page.tsx
│   │   │   ├── kategori/
│   │   │   │   └── page.tsx
│   │   │   ├── produk/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx
│   │   │   │       └── varian/
│   │   │   │           └── page.tsx
│   │   │   ├── pembayaran/
│   │   │   │   └── page.tsx
│   │   │   └── pesanan/
│   │   │       └── page.tsx
│   │   │
│   │   ├── superadmin/
│   │   │   ├── users/
│   │   │   │   └── page.tsx
│   │   │   └── riwayat-role/
│   │   │       └── page.tsx
│   │   │
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── ui/
│   │   ├── catalog/
│   │   ├── orders/
│   │   └── forms/
│   │
│   ├── lib/
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   ├── validations.ts
│   │   └── utils.ts
│   │
│   ├── types/
│   │   ├── user.ts
│   │   ├── product.ts
│   │   └── order.ts
│   │
│   └── services/
│       ├── auth.service.ts
│       ├── catalog.service.ts
│       ├── order.service.ts
│       └── payment.service.ts
│
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   └── README.md
│
├── .env.example
├── .gitignore
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── package-lock.json
├── postcss.config.mjs
├── tsconfig.json
└── README.md

## Persyaratan

- Node.js versi LTS yang kompatibel dengan Next.js
- npm
- PostgreSQL
- Git

## Instalasi

1. Clone repository.

   ```bash
   git clone <URL_REPOSITORY>
   cd koe-tirta
   ```

2. Instal dependency.

   ```bash
   npm install
   ```

3. Siapkan database PostgreSQL.

4. Jalankan schema dan seed SQL melalui
   PostgreSQL client atau pgAdmin.

5. Salin `.env.example` menjadi `.env.local`,
   kemudian isi konfigurasi sesuai kebutuhan.

6. Jalankan aplikasi.

   ```bash
   npm run dev
   ```

7. Buka http://localhost:3000

## Modul Sistem

1. Autentikasi Google dan manajemen pengguna
2. Katalog kategori dan produk kopi
3. Varian produk dan manajemen stok
4. Checkout dan transaksi pesanan
5. Verifikasi pembayaran
6. Pengelolaan status pesanan
7. Manajemen role dan riwayat perubahan role

## Database

Database menggunakan PostgreSQL dengan sembilan tabel:

- roles
- users
- role_change_logs
- categories
- products
- product_variants
- orders
- order_items
- payments

File SQL berada di folder `database/`.

## Pembagian Tugas Anggota

| Nama Anggota | Nama Modul | Tabel yang Dikelola | Halaman Antarmuka |
|---|---|---|---|
| Muhammad Arya S | Autentikasi & Manajemen Role | roles, users, role_change_logs | U1, S1, S2 |
| Daeven Natan S M | Manajemen Katalog | categories, products | U2, U3, A2, A3, A4 |
| Yazid Indra Sangun | Varian, Stok & Pesanan | product_variants, orders | A5, A7, U6, U7 |
| Alfredo Budi Dwi S | Checkout & Pembayaran | order_items, payments | U4, U5, A1, A6 |

## Workflow Git

- `main`: development, testing, dan perbaikan fitur.
- `production`: kode yang telah diuji dan siap dirilis.

Alur kerja:

1. Kerjakan fitur pada branch `main`.
2. Commit dan push ke `main`.
3. Lakukan pengujian.
4. Buat Pull Request dari `main` ke `production`.
5. Merge setelah perubahan dinyatakan siap.

## Status Pengembangan

- [ ] Setup Next.js
- [ ] Setup PostgreSQL
- [ ] Autentikasi Google
- [ ] Katalog produk
- [ ] Manajemen varian dan stok
- [ ] Checkout dan transaksi
- [ ] Verifikasi pembayaran
- [ ] Pengelolaan pesanan
- [ ] Manajemen role
- [ ] Pengujian dan integrasi

## Urutan 1 — 23083000006 – Muhammad Arya S

### A. Tugas Pembukaan
- Membuka presentasi, memperkenalkan anggota Kelompok 2, menjelaskan singkat sistem **KoeTirta** (toko kopi online dengan 9 tabel di PostgreSQL), dan menjelaskan tujuan Tugas 6 (menguji apakah database mampu menjaga kebenaran dan keutuhan data secara otomatis).

### B. Tabel yang Dibuat & Dikelola (PIC Entitas)
1. **`roles`** *(3 baris)* — Menyimpan daftar peran pengguna (`user`, `admin`, `super admin`).
   - *Constraint:* `PK (id)`, `UNIQUE (name)`, `NOT NULL (name)`.
2. **`users`** *(8 baris)* — Menyimpan data akun pengguna & login Google.
   - *Constraint:* `PK (id)`, `FK role_id → roles(id) ON DELETE RESTRICT`, `UNIQUE (email, google_id)`, `NOT NULL (name, email, role_id, is_active)`.
3. **`role_change_logs`** *(5 baris)* — Menyimpan riwayat perubahan peran user.
   - *Constraint:* `PK (id)`, `FK user_id → users(id) ON DELETE CASCADE`, `FK changed_by → users(id) ON DELETE SET NULL`, `FK old_role_id & new_role_id → roles(id) ON DELETE RESTRICT`.

### C. Bagian Pengujian: Skenario 1 — Integritas Referensial (Foreign Key)
*Tujuan: Membuktikan data anak tidak boleh merujuk ke induk fiktif, induk yang masih dipakai tidak bisa dihapus sembarangan, dan tidak ada data yatim (orphan).*

1. **Uji 1a — `INSERT orders` dengan `user_id = 9999` (Gambar 1.1)**
   - **Fungsi query:** Mencoba membuat pesanan baru atas nama user dengan ID `9999` (tidak ada di tabel `users`).
   - **Hasil:** **ERROR** (`SQLSTATE 23503` — `orders_user_id_fkey`).
   - **Penjelasan ke dosen:** Error ini berarti **LULUS**. Karena `orders.user_id` punya Foreign Key ke `users.id`, database langsung menolak pesanan "hantu" yang tidak punya pembeli.
2. **Uji 1b — `INSERT order_items` dengan `variant_id = 9999` (Gambar 1.1)**
   - **Fungsi query:** Mencoba memasukkan item belanjaan dengan varian produk ID `9999` yang tidak terdaftar di `product_variants`.
   - **Hasil:** **ERROR** (`SQLSTATE 23503` — `order_items_variant_id_fkey`).
   - **Penjelasan ke dosen:** **LULUS**. Database mencegah masuknya barang fiktif ke dalam rincian pesanan.
3. **Uji 1c — `DELETE users` yang masih punya pesanan (Gambar 1.1)**
   - **Fungsi query:** Mencoba menghapus akun pembeli yang masih dirujuk oleh data di tabel `orders`.
   - **Hasil:** **ERROR** (`SQLSTATE 23001` — `RESTRICT` pada `orders_user_id_fkey`).
   - **Penjelasan ke dosen:** **LULUS**. Karena relasinya memakai aturan `ON DELETE RESTRICT`, database melarang penghapusan user agar riwayat transaksinya tidak kehilangan identitas pembeli.
4. **Uji 1d — Cek Data Yatim / Orphan pada 9 Relasi dengan `LEFT JOIN` (Gambar 1.2)**
   - **Fungsi query:** Mencocokkan setiap data anak dengan data induknya pada 9 relasi utama, lalu menghitung berapa yang induknya kosong (`IS NULL`).
   - **Hasil:** **BERHASIL**, seluruh 9 relasi bernilai **`0` orphan**.
   - **Penjelasan ke dosen:** **LULUS**. Seluruh data yang sudah tersimpan di database KoeTirta bersih dan tidak ada satu pun data yatim.

---

## Urutan 2 — 23083000015 – Daeven Natan Revo SM

### A. Tabel yang Dibuat & Dikelola (PIC Entitas)
1. **`categories`** *(5 baris)* — Menyimpan kategori produk kopi.
   - *Constraint:* `PK (id)`, `UNIQUE (slug)`, `NOT NULL (name, slug, is_active)`.
2. **`products`** *(9 baris)* — Menyimpan master produk kopi beserta harga dasar.
   - *Constraint:* `PK (id)`, `FK category_id → categories(id) ON DELETE RESTRICT`, `UNIQUE (slug)`, `NOT NULL (name, slug, base_price, is_available)`.

### B. Bagian Pengujian: Skenario 2 — Constraint Unik, NOT NULL & CHECK
*Tujuan: Membuktikan database menolak data kembar, menolak data wajib yang kosong, dan menolak nilai yang melanggar aturan bisnis.*

1. **Uji 2a — `INSERT users` dengan email duplikat `'aryasantoso712@gmail.com'` (Gambar 2.1)**
   - **Fungsi query:** Mencoba mendaftarkan user baru dengan email yang sudah dipakai akun lain.
   - **Hasil:** **ERROR** (`SQLSTATE 23505` — `users_email_key`).
   - **Penjelasan ke dosen:** **LULUS**. Aturan `UNIQUE` menjaga satu email hanya untuk satu akun.
2. **Uji 2b — `INSERT product_variants` dengan SKU duplikat `'KT-AREN-IR-NS'` (Gambar 2.1)**
   - **Fungsi query:** Mencoba menambahkan varian kopi baru dengan kode SKU yang sudah terdaftar.
   - **Hasil:** **ERROR** (`SQLSTATE 23505` — `product_variants_sku_key`).
   - **Penjelasan ke dosen:** **LULUS**. Kode SKU sebagai identitas unik barang tidak boleh ganda.
3. **Uji 2c — `INSERT orders` dengan `order_number` duplikat `'KT-20261116-0001'` (Gambar 2.1)**
   - **Fungsi query:** Mencoba membuat pesanan baru dengan nomor nota yang sudah dipakai transaksi sebelumnya.
   - **Hasil:** **ERROR** (`SQLSTATE 23505` — `orders_order_number_key`).
   - **Penjelasan ke dosen:** **LULUS**. Setiap transaksi dijamin memiliki nomor nota unik.
4. **Uji 2d — `INSERT users` dengan `name = NULL` (Gambar 2.1)**
   - **Fungsi query:** Mencoba menyimpan akun user baru tanpa mengisi nama.
   - **Hasil:** **ERROR** (`SQLSTATE 23502` — `not-null constraint`).
   - **Penjelasan ke dosen:** **LULUS**. Kolom wajib (`NOT NULL`) tidak bisa dikosongkan.
5. **Uji 2e-1 — `INSERT order_items` dengan `quantity = 0` (Gambar 2.2)**
   - **Fungsi query:** Mencoba memesan barang dengan jumlah `0`.
   - **Hasil:** **ERROR** (`SQLSTATE 23514` — `order_items_quantity_check`).
   - **Penjelasan ke dosen:** **LULUS**. Aturan `CHECK (quantity > 0)` mewajibkan jumlah beli minimal 1.
6. **Uji 2e-2 — `INSERT product_variants` dengan `stock = -5` (Gambar 2.2)**
   - **Fungsi query:** Mencoba memasukkan stok barang bernilai negatif (`-5`).
   - **Hasil:** **ERROR** (`SQLSTATE 23514` — `product_variants_stock_check`).
   - **Penjelasan ke dosen:** **LULUS**. Aturan `CHECK (stock >= 0)` mencegah stok minus.
7. **Uji 2e-3 — `INSERT orders` dengan `status = 'status_tidak_valid'` (Gambar 2.2)**
   - **Fungsi query:** Mencoba memasukkan status pesanan sembarangan di luar 6 status resmi.
   - **Hasil:** **ERROR** (`SQLSTATE 23514` — `orders_status_check`).
   - **Penjelasan ke dosen:** **LULUS**. Status pesanan dijaga agar hanya menerima 6 nilai sah (`pending_payment`, `waiting_verification`, `processing`, `ready_for_pickup`, `completed`, `cancelled`).
8. **Uji 2e-4 — `INSERT payments` dengan `status = 'status_salah'` (Gambar 2.2)**
   - **Fungsi query:** Mencoba memasukkan status pembayaran di luar `pending`, `verified`, `rejected`.
   - **Hasil:** **ERROR** (`SQLSTATE 23514` — `payments_status_check`).
   - **Penjelasan ke dosen:** **LULUS**. Status pembayaran hanya menerima nilai resmi.
9. **Uji 2f — Audit Format Email Eksisting dengan Regex (Gambar 2.2)**
   - **Fungsi query:** Mencari apakah ada email pada tabel `users` yang formatnya tidak valid atau typo (misal `.coom`).
   - **Hasil:** **BERHASIL** dengan **`0 baris`** (`No result`).
   - **Penjelasan ke dosen:** Seluruh 8 email eksisting sudah valid, namun database belum punya `CHECK` format email di DDL sehingga kami sarankan ditambah pada rekomendasi.

---

## Urutan 3 — 23083000132 – Alfredo Budi S

### A. Tabel yang Dibuat & Dikelola (PIC Entitas)
1. **`order_items`** *(5 baris)* — Menyimpan rincian produk, harga, jumlah, dan subtotal per pesanan.
   - *Constraint:* `PK (id)`, `FK order_id → orders(id) ON DELETE CASCADE`, `FK product_id → products(id) ON DELETE RESTRICT`, `FK variant_id → product_variants(id) ON DELETE RESTRICT`, `CHECK (quantity > 0)`.
2. **`payments`** *(3 baris)* — Menyimpan bukti transfer bank, nominal bayar, dan status verifikasi admin.
   - *Constraint:* `PK (id)`, `FK & UNIQUE order_id → orders(id) ON DELETE CASCADE`, `FK verified_by → users(id) ON DELETE SET NULL`, `CHECK (status IN ('pending','verified','rejected'))`.

### B. Bagian Pengujian: Skenario 3 — Trigger & Cascade
*Tujuan: Mengecek apakah database punya reaksi otomatis (trigger) saat data berubah, serta membuktikan perilaku `ON DELETE CASCADE` dan `ON DELETE RESTRICT`.*

1. **Uji 3a — Perbandingan `orders.total_amount`, `SUM(order_items.subtotal)`, dan `payments.transfer_amount` (Gambar 3.1)**
   - **Fungsi query:** Mengecek apakah total pada 4 pesanan eksisting sudah cocok dengan jumlah subtotal item dan nominal transfer.
   - **Hasil:** **BERHASIL** — ke-4 order (`70.000`, `50.000`, `75.000`, `27.000`) sinkron dengan subtotal item (3 order sudah punya catatan pembayaran; order ke-3 `pending_payment` belum bayar).
   - **Penjelasan ke dosen:** Data eksisting sinkron karena dihitung oleh lapisan aplikasi/seeding. Untuk membuktikan apakah database punya *trigger* otomatis, kita lanjut ke Uji 3b.
2. **Uji 3b — Uji Trigger Hitung Total (`BEGIN` → `INSERT order_items` Rp22.000 → `SELECT` → `ROLLBACK`) (Gambar 3.1)**
   - **Fungsi query:** Menambahkan 1 item baru Rp22.000 pada order `id = 1` secara sementara, lalu mengecek apakah `orders.total_amount` otomatis naik dari `70.000` menjadi `92.000`.
   - **Hasil:** Query berjalan, tetapi `total_sesudah` tetap **`70.000,00`** (**GAGAL untuk trigger**).
   - **Penjelasan ke dosen:** Membuktikan belum ada *trigger* pada tabel `order_items` yang otomatis memperbarui `orders.total_amount`.
3. **Uji 3c — Uji Trigger Audit Peran (`BEGIN` → `UPDATE users.role_id` → `SELECT count(*) role_change_logs` → `ROLLBACK`) (Gambar 3.1)**
   - **Fungsi query:** Mengubah peran user `id = 1` secara sementara, lalu mengecek apakah tabel `role_change_logs` otomatis bertambah dari `5` menjadi `6`.
   - **Hasil:** Query berjalan, tetapi jumlah log tetap **`5`** (**GAGAL untuk trigger**).
   - **Penjelasan ke dosen:** Membuktikan pencatatan log peran belum otomatis di level database (terkonfirmasi `0 trigger` pada `pg_trigger`).
4. **Uji 3d-1 — Uji `ON DELETE CASCADE` (`BEGIN` → `DELETE orders id = 1` → cek `order_items` & `payments` → `ROLLBACK`) (Gambar 3.2)**
   - **Fungsi query:** Menghapus order `id = 1` di dalam transaksi aman untuk melihat apakah anak-anaknya di `order_items` dan `payments` ikut terhapus otomatis.
   - **Hasil:** **BERHASIL** — jumlah `items_sesudah` dan `payments_sesudah` langsung turun menjadi **`0`**, lalu pulih kembali seperti semula setelah `ROLLBACK`.
   - **Penjelasan ke dosen:** Aturan **`ON DELETE CASCADE` LULUS** — jika pesanan dihapus, detail item dan pembayarannya langsung bersih otomatis tanpa meninggalkan data yatim.
5. **Uji 3d-2 — Uji `ON DELETE RESTRICT` (`DELETE FROM categories ...`) (Gambar 3.2)**
   - **Fungsi query:** Mencoba menghapus kategori kopi yang masih memiliki produk di tabel `products`.
   - **Hasil:** **ERROR** (`SQLSTATE 23001` — `RESTRICT` pada `products_category_id_fkey`).
   - **Penjelasan ke dosen:** **LULUS** — kategori sengaja diproteksi dengan `RESTRICT` agar admin tidak tidak sengaja menghapus banyak produk sekaligus.
6. **Kesimpulan Skenario 3 (Kenapa Statusnya GAGAL?):**
   - Walaupun **`ON DELETE CASCADE` dan `RESTRICT` sudah berjalan dengan baik**, mekanisme **trigger otomatis** (`orders.total_amount` & `role_change_logs`) belum tersedia di level database, sehingga Skenario 3 dilaporkan jujur sebagai **GAGAL — Perlu perbaikan**.

---