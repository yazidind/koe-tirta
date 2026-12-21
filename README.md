# KoeTirta - Sistem Pemesanan Kopi

**Kelompok 2**

Sistem pemesanan kopi berbasis web untuk melihat katalog, memilih varian kopi, melakukan checkout, membayar melalui transfer bank, dan mengambil pesanan di lokasi KoeTirta.

## Anggota Kelompok & Pembagian Modul

Setiap anggota bertanggung jawab penuh (Frontend, Backend/REST API, dan integrasi Database) atas satu modul berikut:

| No | Nama Anggota | NIM | Nama Modul | Tabel Basis Data | Halaman Antarmuka | Endpoint API Utama |
|---|---|---|---|---|---|---|
| 1 | Muhammad Arya S | 23083000006 | Autentikasi & Manajemen Role | `roles`, `users`, `role_change_logs` | `/login` (U1), `/superadmin/users` (S1), `/superadmin/riwayat-role` (S2) | `/api/auth/*`, `/api/users`, `/api/role-logs` |
| 2 | Daeven Natan Revo SM | 23083000015 | Manajemen Katalog | `categories`, `products` | `/`, `/katalog` (U2), `/produk/[slug]` (U3), `/admin/kategori` (A2), `/admin/produk` (A3), `/admin/produk/[id]` (A4) | `/api/categories/*`, `/api/products/*` |
| 3 | Yazid Indra Sangun | 23083000094 | Varian, Stok & Pesanan | `product_variants`, `orders` | `/admin/produk/[id]/varian` (A5), `/admin/pesanan` (A7), `/pesanan` (U6), `/pesanan/[orderNumber]` (U7) | `/api/products/[id]/variants`, `/api/orders/*` |
| 4 | Alfredo Budi S | 23083000132 | Checkout & Pembayaran | `order_items`, `payments` | `/checkout` (U4), `/pesanan/[orderNumber]/pembayaran` (U5), `/admin` (A1), `/admin/pembayaran` (A6) | `/api/orders/[orderNumber]/payment`, `/api/payments`, `/api/admin/summary` |

## Modul Tahap 2 (Tugas 8)

Setiap anggota membangun satu modul lanjutan (berbeda dari Tugas 7) dengan alur CRUD lengkap, validasi server (HTTP 422), query berparameter, dan proteksi hak akses di server:

| No | Nama Anggota | Nama Modul Tahap 2 | Tabel Basis Data | Halaman Antarmuka | Endpoint API |
|---|---|---|---|---|---|
| 1 | Muhammad Arya S | Manajemen Pengumuman & Banner Promo | `announcements` | `/admin/pengumuman` (B1) | `/api/announcements`, `/api/announcements/[id]` |
| 2 | Daeven Natan S M | Manajemen Ulasan & Rating Produk | `product_reviews` | `/admin/ulasan` (B2) | `/api/reviews`, `/api/reviews/[id]` |
| 3 | Yazid Indra Sangun | Manajemen Batch Sangrai (Roast Batch) | `roast_batches` | `/admin/roast-batch` (B3) | `/api/roast-batches`, `/api/roast-batches/[id]` |
| 4 | Alfredo Budi Dwi S | Manajemen Voucher & Kode Promo | `vouchers` | `/admin/voucher` (B4) | `/api/vouchers`, `/api/vouchers/[id]` |

### Pembagian Pekerjaan Kelompok (Fondasi Keamanan Tugas 8)

| Anggota | Tanggung Jawab Fondasi Kelompok | Implementasi Utama |
|---|---|---|
| Muhammad Arya S | Autentikasi Password Hash & Session Timeout | `bcryptjs` pada `users.password_hash`, tabel `user_sessions` (ID acak 32-byte + timeout 2 jam + hapus saat logout), `POST /api/auth/login` dengan pesan error generik `"Email atau password salah"` |
| Daeven Natan S M | Validasi Server Lengkap (HTTP 422) & Endpoint API JSON | `src/backend/lib/stage2-validations.ts`, `apiValidationError` (422), pencarian JSON tanpa reload di frontend |
| Yazid Indra Sangun | Hak Akses Role Server-Side (RBAC Layout & API Guard) | `src/app/admin/layout.tsx`, `src/app/superadmin/layout.tsx`, `AccessDeniedCard` (403) & redirect `/login?error=auth_required` |
| Alfredo Budi Dwi S | Fitur Unggah Berkas Aman | `POST /api/uploads`, `upload.service.ts` (whitelist ekstensi & MIME, magic bytes, maks. 2 MB, rename UUID acak, folder `public/uploads/payments/`, metadata di tabel `uploaded_files`) |

## Teknologi

- **Framework Fullstack:** Next.js 16 (App Router) & React 19
- **Bahasa:** TypeScript
- **Styling & Ikon:** Tailwind CSS v4, Lucide React
- **Backend & API:** Next.js Route Handlers (REST API `/api/*`) dengan pemisahan layer `services/`, `lib/`, dan `shared/types/`
- **Basis Data:** PostgreSQL (Neon Tech) dengan driver `pg`
- **Autentikasi:** Google OAuth 2.0 & Session Cookie (HMAC-SHA256)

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

- Node.js versi LTS (disarankan v20+)
- npm
- PostgreSQL (lokal atau Neon Tech)
- Git

## Cara Menjalankan Sistem

1. Clone repositori dan masuk ke direktori proyek:

   ```bash
   git clone https://github.com/yazidind/koe-tirta.git
   cd koe-tirta
   ```

2. Instal dependency:

   ```bash
   npm install
   ```

3. Salin `.env.example` menjadi `.env` (atau `.env.local`), lalu isi variabel lingkungan yang dibutuhkan (`DATABASE_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`, `NEXT_PUBLIC_APP_URL`, dan `AUTH_SECRET`). File `.env*` sudah masuk `.gitignore` sehingga tidak ikut ter-commit.

4. Inisialisasi skema tabel, data awal (*seed*), dan migrasi keamanan Tugas 8 PostgreSQL:

   ```bash
   npm run db:setup
   node database/migrate-tugas8.mjs
   ```

   *(Atau jalankan `database/schema.sql` diikuti `database/seed.sql` secara manual melalui `psql`, pgAdmin, atau Neon SQL Editor, lalu jalankan `node database/migrate-tugas8.mjs`.)*

5. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

6. Buka `http://localhost:3000` di browser.

### Akun Uji Setiap Role (Login Email & Password)

| Role | Email | Password Uji | Hak Akses Utama |
|---|---|---|---|
| `superadmin` | `aryasantoso712@gmail.com` | `AdminKoeTirta2026!` | Akses penuh: `/superadmin/*`, `/admin/*`, `/admin/laporan` |
| `admin` | `daeven@koetirta.id` | `AdminKoeTirta2026!` | Panel operasional: `/admin/*`, `/admin/laporan` (ditolak di `/superadmin/*`) |
| `customer` | `alfredobudi255@gmail.com` | `KopiKoeTirta2026!` | Belanja, `/checkout`, `/pesanan/*` (ditolak 403 di `/admin/*` & `/superadmin/*`) |

## Putaran Integrasi & Integrator Bergilir (Tugas 9)

Integrasi seluruh modul Tugas 7 dan Tugas 8 dilakukan bertahap ke branch `dev` dengan peran **Integrator** bergilir untuk setiap anggota sebelum dirilis ke `main` dengan tag `v0.9`:

| Putaran | Fokus Integrasi | Integrator | Modul / Komponen yang Digabung |
|---|---|---|---|
| Putaran 1 | Basis Data, Koneksi & Migrasi | Yazid Indra Sangun | `database/schema.sql`, `seed.sql`, `migrate-tugas8.mjs`, `db.ts`, transaksi `withTransaction` |
| Putaran 2 | Autentikasi, Layout Bersama & RBAC | Muhammad Arya S | `auth.ts` (`bcrypt` + `user_sessions`), `/login`, `admin/layout.tsx`, `superadmin/layout.tsx`, `Navbar` & `AdminNav` |
| Putaran 3 | Modul Inti & Modul Tahap 2 | Daeven Natan S M | Katalog, Varian & Stok, Pesanan, Pengumuman (B1), Ulasan (B2), Roast Batch (B3), Voucher (B4) |
| Putaran 4 | Unggah Berkas, Laporan Agregat, Ekspor CSV & Error Handling | Alfredo Budi Dwi S | `POST /api/uploads`, `/admin/laporan` (C1), `/api/reports/sales?format=csv`, `error.tsx`, `not-found.tsx`, rilis `main` (`v0.9`) |

## Modul Sistem

1. Autentikasi Google dan manajemen pengguna
2. Katalog kategori dan produk kopi
3. Varian produk dan manajemen stok
4. Checkout dan transaksi pesanan
5. Verifikasi pembayaran
6. Pengelolaan status pesanan
7. Manajemen role dan riwayat perubahan role

## Database

Database menggunakan PostgreSQL dengan sembilan tabel (skema dan seed berada di folder `database/`):

- `roles`
- `users`
- `role_change_logs`
- `categories`
- `products`
- `product_variants`
- `orders`
- `order_items`
- `payments`

## Workflow Git

Repositori menerapkan strategi percabangan berikut:

- `main`: versi stabil yang siap rilis / dinilai.
- `dev`: branch integrasi gabungan seluruh modul anggota.
- `feature/<nama>-<fitur>`: branch pengerjaan per anggota/modul (contoh: `feature/arya-login-google`, `feature/daeven-kelola-produk`, `feature/yazid-varian-stok`, `feature/alfredo-keranjang-checkout`).

Alur kerja kolaborasi:

1. Buat branch baru dari `dev` untuk modul/fitur masing-masing anggota.
2. Lakukan commit secara bertahap dengan akun Git masing-masing dan pesan commit yang jelas.
3. Push branch fitur ke GitHub.
4. Buat **Pull Request** dari branch fitur ke `dev` untuk peninjauan dan penggabungan.
5. Setelah seluruh modul terintegrasi dan teruji di `dev`, gabungkan ke `main` melalui Pull Request.

## Status Pengembangan

- [x] Setup Next.js & struktur proyek (`src/app`, `src/frontend`, `src/backend`, `src/shared`)
- [x] Setup PostgreSQL (`schema.sql`, `seed.sql`, `migrate.mjs`)
- [x] Autentikasi Google OAuth 2.0 & sesi RBAC
- [x] Katalog produk & CRUD kategori/produk
- [x] Manajemen varian dan stok
- [x] Checkout dan transaksi pesanan
- [x] Upload bukti & verifikasi pembayaran
- [x] Pengelolaan status pesanan (pelanggan & admin)
- [x] Manajemen role & riwayat perubahan role
- [x] Validasi keamanan server, 4 Modul Tahap 2, laporan agregat & ekspor CSV (Tugas 8–9)
- [x] Pengujian fungsional, keamanan dasar, perbaikan bug, dan uji regresi (`v1.0-rc1`, Tugas 10)

## Daftar Batasan yang Diketahui (Known Issues)

1. **Verifikasi Pembayaran Manual (BUG-06 — Minor / Open):** Konfirmasi transfer bank masih dilakukan secara manual oleh admin di `/admin/pembayaran` (belum terintegrasi dengan payment gateway / webhook mutasi bank otomatis). Masuk ke daftar rekomendasi pengembangan lanjutan (Tugas 11).
2. **Penyimpanan Berkas Unggahan Lokal:** Berkas bukti transfer disimpan pada direktori lokal `public/uploads/payments/` (metadata di PostgreSQL). Untuk deployment serverless multi-instance di produksi, disarankan migrasi ke object storage (misal S3 / Cloudflare R2).
3. **Notifikasi Real-Time:** Perubahan status pesanan saat ini terlihat setelah pelanggan memuat ulang halaman detail pesanan (belum memakai push notification / WhatsApp API otomatis).
