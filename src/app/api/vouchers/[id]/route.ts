/**
 * Modul Tahap 2: Manajemen Voucher & Kode Promo (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan REST API PUT dan DELETE /api/vouchers/[id] dengan proteksi role admin/superadmin, validasi server HTTP 422, dan status 404."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess, apiValidationError } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateVoucherPayload } from '@/backend/lib/stage2-validations';
import { deleteVoucher, updateVoucher } from '@/backend/services/voucher.service';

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
      return apiError('ID voucher tidak valid.', 400);
    }

    const body = await request.json();
    const errors = validateVoucherPayload(body);
    if (Object.keys(errors).length > 0) {
      return apiValidationError(errors);
    }

    const updated = await updateVoucher(id, {
      code: String(body.code),
      description: String(body.description),
      discount_percent: Number(body.discount_percent),
      min_order_amount: Number(body.min_order_amount),
      max_discount_amount: Number(body.max_discount_amount),
      quota: Number(body.quota),
      valid_until: String(body.valid_until),
      is_active: body.is_active !== false,
    });

    if (!updated) return apiError('Voucher tidak ditemukan.', 404);
    return apiSuccess(updated, 'Voucher promo berhasil diperbarui.', 200);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.startsWith('DUPLICATE:')) {
      return apiValidationError({ code: msg.replace('DUPLICATE:', '') });
    }
    console.error('PUT /api/vouchers/[id] error:', err);
    return apiError('Gagal memperbarui voucher promo.', 500);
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
      return apiError('ID voucher tidak valid.', 400);
    }

    const deleted = await deleteVoucher(id);
    if (!deleted) return apiError('Voucher tidak ditemukan.', 404);
    return apiSuccess({ id }, 'Voucher promo berhasil dihapus.', 200);
  } catch (err) {
    console.error('DELETE /api/vouchers/[id] error:', err);
    return apiError('Gagal menghapus voucher promo.', 500);
  }
}
