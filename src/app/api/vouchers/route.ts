/**
 * Modul Tahap 2: Manajemen Voucher & Kode Promo (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan REST API GET dan POST /api/vouchers dengan pencarian JSON, validasi server HTTP 422 (persentase, kuota, format kode, duplikasi), serta proteksi role admin/superadmin."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess, apiValidationError } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateVoucherPayload } from '@/backend/lib/stage2-validations';
import { createVoucher, listVouchers } from '@/backend/services/voucher.service';

export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get('search') || undefined;
    const rows = await listVouchers(search);
    return apiSuccess(rows, 'Daftar voucher berhasil diambil.', 200);
  } catch (err) {
    console.error('GET /api/vouchers error:', err);
    return apiError('Gagal mengambil daftar voucher.', 500);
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
    const errors = validateVoucherPayload(body);
    if (Object.keys(errors).length > 0) {
      return apiValidationError(errors);
    }

    const created = await createVoucher({
      code: String(body.code),
      description: String(body.description),
      discount_percent: Number(body.discount_percent),
      min_order_amount: Number(body.min_order_amount),
      max_discount_amount: Number(body.max_discount_amount),
      quota: Number(body.quota),
      valid_until: String(body.valid_until),
      is_active: body.is_active !== false,
      created_by: user.id,
    });

    return apiSuccess(created, 'Voucher promo berhasil ditambahkan.', 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.startsWith('DUPLICATE:')) {
      return apiValidationError({ code: msg.replace('DUPLICATE:', '') });
    }
    console.error('POST /api/vouchers error:', err);
    return apiError('Gagal menambahkan voucher promo.', 500);
  }
}
