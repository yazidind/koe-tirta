/**
 * Modul Tahap 2: Manajemen Batch Sangrai / Roast Batch (Yazid Indra Sangun)
 * AI Prompt: "Buatkan service layer roast-batch.service.ts untuk operasi CRUD tabel roast_batches di PostgreSQL menggunakan parameterized query dan pengecekan duplikasi batch_code."
 */

import { query } from '@/backend/lib/db';
import { RoastBatch, RoastLevelOption } from '@/shared/types/stage2';

export async function listRoastBatches(search?: string): Promise<RoastBatch[]> {
  const params: unknown[] = [];
  let where = '';
  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    where = `WHERE rb.batch_code ILIKE $1 OR rb.supplier_name ILIKE $1 OR rb.origin_region ILIKE $1 OR p.name ILIKE $1`;
  }

  const res = await query<RoastBatch>(
    `SELECT rb.id, rb.batch_code, rb.product_id, p.name AS product_name,
            rb.supplier_name, rb.origin_region, rb.roast_level,
            TO_CHAR(rb.roast_date, 'YYYY-MM-DD') AS roast_date,
            rb.green_bean_kg, rb.roasted_yield_kg, rb.quality_score,
            rb.notes, rb.created_by, rb.created_at, rb.updated_at
     FROM roast_batches rb
     JOIN products p ON p.id = rb.product_id
     ${where}
     ORDER BY rb.roast_date DESC, rb.id DESC`,
    params
  );

  return res.rows.map((r) => ({
    ...r,
    green_bean_kg: Number(r.green_bean_kg),
    roasted_yield_kg: Number(r.roasted_yield_kg),
    quality_score: Number(r.quality_score),
  }));
}

export async function createRoastBatch(input: {
  batch_code: string;
  product_id: number;
  supplier_name: string;
  origin_region: string;
  roast_level: RoastLevelOption;
  roast_date: string;
  green_bean_kg: number;
  roasted_yield_kg: number;
  quality_score: number;
  notes?: string;
  created_by: number;
}): Promise<RoastBatch> {
  const code = input.batch_code.trim().toUpperCase();
  const dup = await query<{ id: number }>(
    `SELECT id FROM roast_batches WHERE batch_code = $1 LIMIT 1`,
    [code]
  );
  if (dup.rows.length > 0) {
    throw new Error(`DUPLICATE:Kode batch "${code}" sudah terdaftar di basis data.`);
  }

  const res = await query<RoastBatch>(
    `INSERT INTO roast_batches (
       batch_code, product_id, supplier_name, origin_region, roast_level,
       roast_date, green_bean_kg, roasted_yield_kg, quality_score, notes, created_by
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING id, batch_code, product_id, supplier_name, origin_region, roast_level,
               TO_CHAR(roast_date, 'YYYY-MM-DD') AS roast_date,
               green_bean_kg, roasted_yield_kg, quality_score, notes, created_by, created_at, updated_at`,
    [
      code,
      input.product_id,
      input.supplier_name.trim(),
      input.origin_region.trim(),
      input.roast_level,
      input.roast_date,
      input.green_bean_kg,
      input.roasted_yield_kg,
      input.quality_score,
      input.notes?.trim() || null,
      input.created_by,
    ]
  );
  const row = res.rows[0];
  return {
    ...row,
    green_bean_kg: Number(row.green_bean_kg),
    roasted_yield_kg: Number(row.roasted_yield_kg),
    quality_score: Number(row.quality_score),
  };
}

export async function updateRoastBatch(
  id: number,
  input: {
    batch_code: string;
    product_id: number;
    supplier_name: string;
    origin_region: string;
    roast_level: RoastLevelOption;
    roast_date: string;
    green_bean_kg: number;
    roasted_yield_kg: number;
    quality_score: number;
    notes?: string;
  }
): Promise<RoastBatch | null> {
  const code = input.batch_code.trim().toUpperCase();
  const dup = await query<{ id: number }>(
    `SELECT id FROM roast_batches WHERE batch_code = $1 AND id <> $2 LIMIT 1`,
    [code, id]
  );
  if (dup.rows.length > 0) {
    throw new Error(`DUPLICATE:Kode batch "${code}" sudah digunakan batch lain.`);
  }

  const res = await query<RoastBatch>(
    `UPDATE roast_batches
     SET batch_code = $1, product_id = $2, supplier_name = $3, origin_region = $4,
         roast_level = $5, roast_date = $6, green_bean_kg = $7, roasted_yield_kg = $8,
         quality_score = $9, notes = $10, updated_at = CURRENT_TIMESTAMP
     WHERE id = $11
     RETURNING id, batch_code, product_id, supplier_name, origin_region, roast_level,
               TO_CHAR(roast_date, 'YYYY-MM-DD') AS roast_date,
               green_bean_kg, roasted_yield_kg, quality_score, notes, created_by, created_at, updated_at`,
    [
      code,
      input.product_id,
      input.supplier_name.trim(),
      input.origin_region.trim(),
      input.roast_level,
      input.roast_date,
      input.green_bean_kg,
      input.roasted_yield_kg,
      input.quality_score,
      input.notes?.trim() || null,
      id,
    ]
  );
  if (!res.rows[0]) return null;
  const row = res.rows[0];
  return {
    ...row,
    green_bean_kg: Number(row.green_bean_kg),
    roasted_yield_kg: Number(row.roasted_yield_kg),
    quality_score: Number(row.quality_score),
  };
}

export async function deleteRoastBatch(id: number): Promise<boolean> {
  const res = await query(`DELETE FROM roast_batches WHERE id = $1 RETURNING id`, [id]);
  return res.rows.length > 0;
}
