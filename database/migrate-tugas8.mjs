/**
 * Modul: Fondasi Keamanan & Modul Tahap 2 (Kelompok 2)
 * AI Prompt: "Buatkan skrip migrasi idempoten PostgreSQL untuk Tugas 8: menambah kolom password_hash (bcrypt) pada users, tabel user_sessions, uploaded_files, serta 4 tabel modul tahap 2 (announcements, product_reviews, roast_batches, vouchers) beserta seed data awal."
 */

import pg from 'pg';
import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';

const { Pool } = pg;

function loadEnv() {
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnv();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('Error: DATABASE_URL belum disetel di .env.');
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

async function main() {
  console.log('1. Menambahkan kolom password_hash & tabel keamanan (user_sessions, uploaded_files)...');
  await pool.query(`
    ALTER TABLE users
      ADD COLUMN IF NOT EXISTS password_hash TEXT;

    CREATE TABLE IF NOT EXISTS user_sessions (
      id SERIAL PRIMARY KEY,
      session_token VARCHAR(128) UNIQUE NOT NULL,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(session_token);
    CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);

    CREATE TABLE IF NOT EXISTS uploaded_files (
      id SERIAL PRIMARY KEY,
      original_name VARCHAR(255) NOT NULL,
      stored_name VARCHAR(255) UNIQUE NOT NULL,
      file_path TEXT NOT NULL,
      mime_type VARCHAR(100) NOT NULL,
      file_size INTEGER NOT NULL CHECK (file_size > 0),
      category VARCHAR(50) NOT NULL DEFAULT 'payment_proof',
      uploaded_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_uploaded_files_uploaded_by ON uploaded_files(uploaded_by);
  `);

  console.log('2. Membuat 4 tabel Modul Tahap 2 (announcements, product_reviews, roast_batches, vouchers)...');
  await pool.query(`
    -- Modul Tahap 2 (Muhammad Arya S): Pengumuman & Banner Promo
    CREATE TABLE IF NOT EXISTS announcements (
      id SERIAL PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      slug VARCHAR(180) UNIQUE NOT NULL,
      content TEXT NOT NULL,
      priority VARCHAR(20) NOT NULL DEFAULT 'normal'
        CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
      start_date DATE NOT NULL,
      end_date DATE NOT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    -- Modul Tahap 2 (Daeven Natan S M): Ulasan & Rating Produk
    CREATE TABLE IF NOT EXISTS product_reviews (
      id SERIAL PRIMARY KEY,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      title VARCHAR(120) NOT NULL,
      comment TEXT NOT NULL,
      is_published BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE (product_id, user_id)
    );
    CREATE INDEX IF NOT EXISTS idx_product_reviews_product_id ON product_reviews(product_id);

    -- Modul Tahap 2 (Yazid Indra Sangun): Manajemen Batch Sangrai (Roast Batch)
    CREATE TABLE IF NOT EXISTS roast_batches (
      id SERIAL PRIMARY KEY,
      batch_code VARCHAR(50) UNIQUE NOT NULL,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
      supplier_name VARCHAR(150) NOT NULL,
      origin_region VARCHAR(120) NOT NULL,
      roast_level VARCHAR(40) NOT NULL
        CHECK (roast_level IN ('Light Roast', 'Light-Medium', 'Medium Roast', 'Medium-Dark', 'Dark Roast', 'Omni Roast')),
      roast_date DATE NOT NULL,
      green_bean_kg NUMERIC(8, 2) NOT NULL CHECK (green_bean_kg > 0),
      roasted_yield_kg NUMERIC(8, 2) NOT NULL CHECK (roasted_yield_kg > 0),
      quality_score NUMERIC(4, 1) NOT NULL CHECK (quality_score BETWEEN 60 AND 100),
      notes TEXT,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_roast_batches_product_id ON roast_batches(product_id);

    -- Modul Tahap 2 (Alfredo Budi Dwi S): Manajemen Voucher & Kode Promo
    CREATE TABLE IF NOT EXISTS vouchers (
      id SERIAL PRIMARY KEY,
      code VARCHAR(40) UNIQUE NOT NULL,
      description VARCHAR(200) NOT NULL,
      discount_percent INTEGER NOT NULL CHECK (discount_percent BETWEEN 1 AND 90),
      min_order_amount NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (min_order_amount >= 0),
      max_discount_amount NUMERIC(12, 2) NOT NULL DEFAULT 50000 CHECK (max_discount_amount > 0),
      quota INTEGER NOT NULL DEFAULT 50 CHECK (quota >= 1),
      used_count INTEGER NOT NULL DEFAULT 0 CHECK (used_count >= 0),
      valid_until DATE NOT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log('3. Mengisi password_hash (bcrypt) untuk akun pengguna yang belum memiliki password...');
  const adminHash = await bcrypt.hash('AdminKoeTirta2026!', 10);
  const customerHash = await bcrypt.hash('KopiKoeTirta2026!', 10);

  await pool.query(
    `UPDATE users SET password_hash = $1 WHERE password_hash IS NULL AND role_id IN (2, 3)`,
    [adminHash]
  );
  await pool.query(
    `UPDATE users SET password_hash = $1 WHERE password_hash IS NULL AND role_id = 1`,
    [customerHash]
  );

  console.log('4. Mengisi seed data awal untuk 4 tabel Modul Tahap 2...');
  await pool.query(`
    INSERT INTO announcements (title, slug, content, priority, start_date, end_date, is_active, created_by) VALUES
      ('Panen Baru Ethiopia Yirgacheffe Kochere 2026', 'panen-baru-ethiopia-2026', 'Stok biji kopi filter Ethiopia Yirgacheffe Kochere hasil sangrai mingguan sudah tersedia di gerai KoeTirta.', 'high', '2026-12-01', '2026-12-31', TRUE, 1),
      ('Jam Operasional Khusus Libur Akhir Tahun', 'jam-operasional-akhir-tahun', 'Pengambilan pesanan di gerai KoeTirta buka pukul 09.00 - 20.00 WIB setiap hari selama Desember 2026.', 'normal', '2026-12-15', '2027-01-05', TRUE, 1)
    ON CONFLICT (slug) DO NOTHING;

    INSERT INTO product_reviews (product_id, user_id, rating, title, comment, is_published) VALUES
      (1, 4, 5, 'Aroma Floral Sangat Jelas', 'Disajikan dengan V60 1:15 rasanya clean, aroma jasmine dan white peach keluar banget. Roast date masih sangat segar.', TRUE),
      (3, 5, 5, 'Crema Tebal untuk Kopi Susu', 'KoeTirta Signature Espresso Blend cocok sekali buat espresso rumahan, body tebal dan notes cokelatnya mantap.', TRUE),
      (2, 4, 4, 'Manis Natural Gayo Pas', 'Aftertaste brown sugar terasa lembut, sangat cocok buat seduhan Kalita Wave pagi hari.', TRUE)
    ON CONFLICT (product_id, user_id) DO NOTHING;

    INSERT INTO roast_batches (batch_code, product_id, supplier_name, origin_region, roast_level, roast_date, green_bean_kg, roasted_yield_kg, quality_score, notes, created_by) VALUES
      ('RB-202612-001', 1, 'PT Kopi Nusantara Sejahtera', 'Yirgacheffe, Ethiopia', 'Light Roast', '2026-12-14', 15.00, 12.60, 87.5, 'First crack 08:45, drop temp 202C, profil floral & clean.', 2),
      ('RB-202612-002', 2, 'Koperasi Petani Gayo Lestari', 'Takengon, Aceh Gayo', 'Light-Medium', '2026-12-15', 20.00, 16.80, 86.0, 'Proses natural kering merata, sweetness tinggi.', 2),
      ('RB-202612-003', 3, 'CV Agro Kopi Priangan', 'Jawa Barat & Temanggung', 'Medium-Dark', '2026-12-16', 25.00, 20.50, 84.5, 'Profil espresso blend dengan body tebal dan low acidity.', 2)
    ON CONFLICT (batch_code) DO NOTHING;

    INSERT INTO vouchers (code, description, discount_percent, min_order_amount, max_discount_amount, quota, used_count, valid_until, is_active, created_by) VALUES
      ('KOETIRTA15', 'Diskon 15% untuk pembelian biji kopi minimal Rp 100.000', 15, 100000, 45000, 100, 4, '2027-01-31', TRUE, 2),
      ('ROASTERY20', 'Promo spesial Roastery Pack diskon 20% minimal belanja Rp 250.000', 20, 250000, 75000, 50, 2, '2027-02-28', TRUE, 2),
      ('NEWBREW10', 'Potongan 10% khusus pelanggan baru KoeTirta', 10, 50000, 25000, 200, 9, '2027-03-31', TRUE, 2)
    ON CONFLICT (code) DO NOTHING;
  `);

  console.log('Migrasi Tugas 8 selesai dengan sukses!');
  await pool.end();
}

main().catch((err) => {
  console.error('Gagal migrasi Tugas 8:', err);
  process.exit(1);
});
