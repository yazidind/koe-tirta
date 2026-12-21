/**
 * Modul Tahap 2: Manajemen Batch Sangrai / Roast Batch (Yazid Indra Sangun)
 * AI Prompt: "Buatkan REST API PUT dan DELETE /api/roast-batches/[id] dengan proteksi hak akses admin/superadmin, validasi server HTTP 422, dan penanganan 404."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess, apiValidationError } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateRoastBatchPayload } from '@/backend/lib/stage2-validations';
import { deleteRoastBatch, updateRoastBatch } from '@/backend/services/roast-batch.service';
import { RoastLevelOption } from '@/shared/types/stage2';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) return apiError('Silakan login terlebih dahulu.', 401);
    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak. Hanya admin atau superadmin yang berhak.', 403);
    }

    const { id: rawId } = await params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return apiError('ID batch sangrai tidak valid.', 400);
    }

    const body = await request.json();
    const errors = validateRoastBatchPayload(body);
    if (Object.keys(errors).length > 0) {
      return apiValidationError(errors);
    }

    const updated = await updateRoastBatch(id, {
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
    });

    if (!updated) return apiError('Batch sangrai tidak ditemukan.', 404);
    return apiSuccess(updated, 'Batch sangrai berhasil diperbarui.', 200);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.startsWith('DUPLICATE:')) {
      return apiValidationError({ batch_code: msg.replace('DUPLICATE:', '') });
    }
    console.error('PUT /api/roast-batches/[id] error:', err);
    return apiError('Gagal memperbarui batch sangrai.', 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) return apiError('Silakan login terlebih dahulu.', 401);
    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak. Hanya admin atau superadmin yang berhak.', 403);
    }

    const { id: rawId } = await params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return apiError('ID batch sangrai tidak valid.', 400);
    }

    const deleted = await deleteRoastBatch(id);
    if (!deleted) return apiError('Batch sangrai tidak ditemukan.', 404);
    return apiSuccess({ id }, 'Batch sangrai berhasil dihapus.', 200);
  } catch (err) {
    console.error('DELETE /api/roast-batches/[id] error:', err);
    return apiError('Gagal menghapus batch sangrai.', 500);
  }
}
