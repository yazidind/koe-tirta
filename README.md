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