/**
 * Modul Tahap 2: Manajemen Batch Sangrai / Roast Batch (Yazid Indra Sangun)
 * AI Prompt: "Buatkan REST API GET dan POST /api/roast-batches dengan validasi server HTTP 422, cek duplikasi kode batch, pencarian JSON, dan proteksi hak akses role admin/superadmin."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess, apiValidationError } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateRoastBatchPayload } from '@/backend/lib/stage2-validations';
import { createRoastBatch, listRoastBatches } from '@/backend/services/roast-batch.service';
import { RoastLevelOption } from '@/shared/types/stage2';

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return apiError('Silakan login terlebih dahulu.', 401);
    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak. Hanya admin atau superadmin yang berhak.', 403);
    }

    const search = request.nextUrl.searchParams.get('search') || undefined;
    const rows = await listRoastBatches(search);
    return apiSuccess(rows, 'Daftar batch sangrai berhasil diambil.', 200);
  } catch (err) {
    console.error('GET /api/roast-batches error:', err);
    return apiError('Gagal mengambil daftar batch sangrai.', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return apiError('Silakan login terlebih dahulu.', 401);
    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak. Hanya admin atau superadmin yang berhak.', 403);
    }

    const body = await request.json();
    const errors = validateRoastBatchPayload(body);
    if (Object.keys(errors).length > 0) {
      return apiValidationError(errors);
    }

    const created = await createRoastBatch({
      batch_code: String(body.batch_code),
      product_id: Number(body.product_id),
      supplier_name: String(body.supplier_name),
      origin_region: String(body.origin_region),
      roast_level: String(body.roast_level) as RoastLevelOption,
      roast_date: String(body.roast_date),
      green_bean_kg: Number(body.green_bean_kg),
      roasted_yield_kg: Number(body.roasted_yield_kg),
      quality_score: Number(body.quality_score),
      notes: typeof body.notes === 'string' ? body.notes : undefined,
      created_by: user.id,
    });

    return apiSuccess(created, 'Batch sangrai berhasil ditambahkan.', 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.startsWith('DUPLICATE:')) {
      return apiValidationError({ batch_code: msg.replace('DUPLICATE:', '') });
    }
    console.error('POST /api/roast-batches error:', err);
    return apiError('Gagal menambahkan batch sangrai.', 500);
  }
}
