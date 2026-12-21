/**
 * Modul: Fondasi Bersama (Kelompok 2) (Kelompok 2)
 * AI Prompt: "Buatkan helper koneksi pool PostgreSQL menggunakan library pg dan fungsi withTransaction untuk menjalankan transaksi SQL secara aman."
 */

import { Pool, PoolClient, QueryResult, QueryResultRow } from 'pg';
import fs from 'fs';
import path from 'path';

const DEFAULT_NEON_URL =
  'postgresql://neondb_owner:npg_TLBMHebjnv62@ep-odd-truth-aoswm1ul-pooler.c-2.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

const connectionString = process.env.DATABASE_URL || DEFAULT_NEON_URL;

declare global {
  var _pgPool: Pool | undefined;
  var _dbInitialized: boolean | undefined;
}

export const pool: Pool =
  global._pgPool ||
  new Pool({
    connectionString,
    ssl: {
      rejectUnauthorized: false,
    },
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 15000,
  });

if (process.env.NODE_ENV !== 'production') {
  global._pgPool = pool;
}

export async function ensureDatabaseInitialized(): Promise<void> {
  if (global._dbInitialized) return;
  try {
    const check = await pool.query(
      `SELECT to_regclass('public.roles') AS table_exists`
    );
    if (!check.rows[0]?.table_exists) {
      const schemaPath = path.join(process.cwd(), 'database', 'schema.sql');
      const seedPath = path.join(process.cwd(), 'database', 'seed.sql');
      if (fs.existsSync(schemaPath)) {
        const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
        await pool.query(schemaSql);
      }
      if (fs.existsSync(seedPath)) {
        const seedSql = fs.readFileSync(seedPath, 'utf-8');
        await pool.query(seedSql);
      }
    }
    global._dbInitialized = true;
  } catch (err) {
    console.error('Database initialization check error:', err);
  }
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<QueryResult<T>> {
  await ensureDatabaseInitialized();
  return pool.query<T>(text, params);
}

export async function withTransaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  await ensureDatabaseInitialized();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
