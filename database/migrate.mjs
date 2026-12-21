import pg from 'pg';
import fs from 'fs';
import path from 'path';

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  console.error(
    'Error: DATABASE_URL belum disetel. Pastikan variabel DATABASE_URL ada di file .env atau environment shell.'
  );
  process.exit(1);
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
});

async function main() {
  const schemaPath = path.join(process.cwd(), 'database', 'schema.sql');
  const seedPath = path.join(process.cwd(), 'database', 'seed.sql');

  console.log('1. Menjalankan database/schema.sql pada Neon PostgreSQL...');
  const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
  await pool.query(schemaSql);

  console.log('2. Menjalankan database/seed.sql pada Neon PostgreSQL...');
  const seedSql = fs.readFileSync(seedPath, 'utf-8');
  await pool.query(seedSql);

  const tablesRes = await pool.query(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
    ORDER BY table_name;
  `);
  console.log(
    '3. Sukses! 9 Tabel aktif di Neon:',
    tablesRes.rows.map((r) => r.table_name).join(', ')
  );
  await pool.end();
}

main().catch((err) => {
  console.error('Gagal menginisialisasi database:', err);
  process.exit(1);
});
