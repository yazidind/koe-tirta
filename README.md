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

> Urutan folder & file di bawah ini disusun mengikuti urutan otomatis Explorer (folder A–Z terlebih dahulu, lalu file A–Z) agar mudah dicocokkan langsung dengan panel sidebar proyek.

```text
koe-tirta/
├── database/                            # [DATABASE] Skema SQL, seed & script migrasi PostgreSQL
│   ├── migrate.mjs
│   ├── README.md
│   ├── schema.sql
│   └── seed.sql
│
├── public/                              # [STATIC ASSETS] Aset statis publik (gambar, ikon)
│   ├── icons/
│   ├── images/
│   │   └── products/
│   ├── file.svg
│   ├── globe.svg
│   ├── next.svg
│   ├── vercel.svg
│   └── window.svg
│
├── src/
│   ├── app/                             # [NEXT.JS APP ROUTER] Pintu masuk routing
│   │   ├── (customer)/                  # Halaman Frontend pelanggan (checkout, pesanan, bayar)
│   │   │   ├── checkout/
│   │   │   │   └── page.tsx
│   │   │   └── pesanan/
│   │   │       ├── [orderNumber]/
│   │   │       │   ├── pembayaran/
│   │   │       │   │   └── page.tsx
│   │   │       │   └── page.tsx
│   │   │       └── page.tsx
│   │   ├── (public)/                    # Halaman Frontend publik (katalog, detail produk)
│   │   │   ├── katalog/
│   │   │   │   └── page.tsx
│   │   │   ├── produk/
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx
│   │   │   └── layout.tsx
│   │   ├── admin/                       # Halaman Frontend dashboard admin
│   │   │   ├── kategori/
│   │   │   │   └── page.tsx
│   │   │   ├── pembayaran/
│   │   │   │   └── page.tsx
│   │   │   ├── pesanan/
│   │   │   │   └── page.tsx
│   │   │   ├── produk/
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── varian/
│   │   │   │   │   │   └── page.tsx
│   │   │   │   │   └── page.tsx
│   │   │   │   └── page.tsx
│   │   │   └── page.tsx
│   │   ├── api/                         # Endpoint REST API Backend (/api/*)
│   │   │   ├── admin/
│   │   │   │   └── summary/
│   │   │   │       └── route.ts
│   │   │   ├── auth/
│   │   │   │   ├── google/
│   │   │   │   │   ├── callback/
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   └── route.ts
│   │   │   │   └── session/
│   │   │   │       └── route.ts
│   │   │   ├── categories/
│   │   │   │   ├── [id]/
│   │   │   │   │   └── route.ts
│   │   │   │   └── route.ts
│   │   │   ├── orders/
│   │   │   │   ├── [orderNumber]/
│   │   │   │   │   ├── payment/
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   └── route.ts
│   │   │   │   └── route.ts
│   │   │   ├── payments/
│   │   │   │   └── route.ts
│   │   │   ├── products/
│   │   │   │   ├── [id]/
│   │   │   │   │   ├── variants/
│   │   │   │   │   │   └── route.ts
│   │   │   │   │   └── route.ts
│   │   │   │   └── route.ts
│   │   │   ├── role-logs/
│   │   │   │   └── route.ts
│   │   │   └── users/
│   │   │       └── route.ts
│   │   ├── login/                       # Halaman Frontend login Google
│   │   │   └── page.tsx
│   │   ├── superadmin/                  # Halaman Frontend dashboard superadmin
│   │   │   ├── riwayat-role/
│   │   │   │   └── page.tsx
│   │   │   └── users/
│   │   │       └── page.tsx
│   │   ├── favicon.ico
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── backend/                         # [BACKEND] Logika server, DB, auth & validasi
│   │   ├── lib/
│   │   │   ├── api-response.ts          # Format standar JSON response (apiSuccess/apiError)
│   │   │   ├── auth.ts                  # Google OAuth 2.0 & manajemen session cookie
│   │   │   ├── db.ts                    # Koneksi PostgreSQL (Neon), query & transaksi SQL
│   │   │   ├── helpers.ts               # Generator slug & nomor pesanan
│   │   │   └── validations.ts           # Validasi payload API
│   │   └── services/
│   │       ├── auth.service.ts          # Layanan autentikasi, user & riwayat role
│   │       ├── catalog.service.ts       # Layanan CRUD kategori, produk & varian stok
│   │       ├── order.service.ts         # Layanan checkout, pesanan & ringkasan admin
│   │       └── payment.service.ts       # Layanan upload bukti & verifikasi pembayaran
│   │
│   ├── frontend/                        # [FRONTEND] Komponen UI & utilitas sisi klien
│   │   ├── components/
│   │   │   ├── catalog/
│   │   │   │   ├── ProductCard.tsx
│   │   │   │   └── VariantSelector.tsx
│   │   │   ├── forms/
│   │   │   │   └── PaymentUploadForm.tsx
│   │   │   ├── layout/
│   │   │   │   ├── AdminNav.tsx
│   │   │   │   ├── Footer.tsx
│   │   │   │   ├── Navbar.tsx
│   │   │   │   └── PageTransition.tsx
│   │   │   ├── orders/
│   │   │   │   └── OrderStatusStepper.tsx
│   │   │   └── ui/
│   │   │       ├── CartContext.tsx
│   │   │       └── StatusBadge.tsx
│   │   └── lib/
│   │       ├── api-client.ts            # Helper fetch HTTP ke REST API backend
│   │       └── format.ts                # Format Rupiah, tanggal, label status, rekening bank
│   │
│   └── shared/                          # [SHARED] Tipe data TypeScript bersama Frontend & Backend
│       └── types/
│           ├── api.ts
│           ├── order.ts
│           ├── product.ts
│           └── user.ts
│
├── .env.example
├── .gitignore
├── AGENTS.md
├── eslint.config.mjs
├── next.config.ts
├── package-lock.json
├── package.json
├── postcss.config.mjs
├── README.md
└── tsconfig.json
```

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
