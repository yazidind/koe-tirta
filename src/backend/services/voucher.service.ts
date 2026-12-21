/**
 * Modul Tahap 2: Manajemen Voucher & Kode Promo (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan service layer voucher.service.ts untuk operasi CRUD tabel vouchers di PostgreSQL menggunakan parameterized query dan pengecekan duplikasi kode voucher."
 */

import { query } from '@/backend/lib/db';
import { Voucher } from '@/shared/types/stage2';

export async function listVouchers(search?: string): Promise<Voucher[]> {
  const params: unknown[] = [];
  let where = '';
  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    where = `WHERE code ILIKE $1 OR description ILIKE $1`;
  }

  const res = await query<Voucher>(
    `SELECT id, code, description, discount_percent, min_order_amount,
            max_discount_amount, quota, used_count,
            TO_CHAR(valid_until, 'YYYY-MM-DD') AS valid_until,
            is_active, created_by, created_at, updated_at
     FROM vouchers
     ${where}
     ORDER BY created_at DESC`,
    params
  );

  return res.rows.map((v) => ({
    ...v,
    min_order_amount: Number(v.min_order_amount),
    max_discount_amount: Number(v.max_discount_amount),
  }));
}

export async function createVoucher(input: {
  code: string;
  description: string;
  discount_percent: number;
  min_order_amount: number;
  max_discount_amount: number;
  quota: number;
  valid_until: string;
  is_active: boolean;
  created_by: number;
}): Promise<Voucher> {
  const code = input.code.trim().toUpperCase();
  const dup = await query<{ id: number }>(
    `SELECT id FROM vouchers WHERE code = $1 LIMIT 1`,
    [code]
  );
  if (dup.rows.length > 0) {
    throw new Error(`DUPLICATE:Kode voucher "${code}" sudah terdaftar.`);
  }

  const res = await query<Voucher>(
    `INSERT INTO vouchers (
       code, description, discount_percent, min_order_amount,
       max_discount_amount, quota, valid_until, is_active, created_by
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING id, code, description, discount_percent, min_order_amount,
               max_discount_amount, quota, used_count,
               TO_CHAR(valid_until, 'YYYY-MM-DD') AS valid_until,
               is_active, created_by, created_at, updated_at`,
    [
      code,
      input.description.trim(),
      input.discount_percent,
      input.min_order_amount,
      input.max_discount_amount,
      input.quota,
      input.valid_until,
      input.is_active,
      input.created_by,
    ]
  );
  const row = res.rows[0];
  return {
    ...row,
    min_order_amount: Number(row.min_order_amount),
    max_discount_amount: Number(row.max_discount_amount),
  };
}

export async function updateVoucher(
  id: number,
  input: {
    code: string;
    description: string;
    discount_percent: number;
    min_order_amount: number;
    max_discount_amount: number;
    quota: number;
    valid_until: string;
    is_active: boolean;
  }
): Promise<Voucher | null> {
  const code = input.code.trim().toUpperCase();
  const dup = await query<{ id: number }>(
    `SELECT id FROM vouchers WHERE code = $1 AND id <> $2 LIMIT 1`,
    [code, id]
  );
  if (dup.rows.length > 0) {
    throw new Error(`DUPLICATE:Kode voucher "${code}" sudah dipakai voucher lain.`);
  }

  const res = await query<Voucher>(
    `UPDATE vouchers
     SET code = $1, description = $2, discount_percent = $3,
         min_order_amount = $4, max_discount_amount = $5, quota = $6,
         valid_until = $7, is_active = $8, updated_at = CURRENT_TIMESTAMP
     WHERE id = $9
     RETURNING id, code, description, discount_percent, min_order_amount,
               max_discount_amount, quota, used_count,
               TO_CHAR(valid_until, 'YYYY-MM-DD') AS valid_until,
               is_active, created_by, created_at, updated_at`,
    [
      code,
      input.description.trim(),
      input.discount_percent,
      input.min_order_amount,
      input.max_discount_amount,
      input.quota,
      input.valid_until,
      input.is_active,
      id,
    ]
  );
  if (!res.rows[0]) return null;
  const row = res.rows[0];
  return {
    ...row,
    min_order_amount: Number(row.min_order_amount),
    max_discount_amount: Number(row.max_discount_amount),
  };
}

export async function deleteVoucher(id: number): Promise<boolean> {
  const res = await query(`DELETE FROM vouchers WHERE id = $1 RETURNING id`, [id]);
  return res.rows.length > 0;
}
