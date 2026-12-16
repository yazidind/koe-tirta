import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import {
  getAllPaymentsForAdmin,
  verifyPaymentByAdmin,
} from '@/backend/services/payment.service';

const VALID_PAYMENT_FILTERS = ['all', 'pending', 'verified', 'rejected'] as const;

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return apiError('Silakan login terlebih dahulu.', 401);
    }

    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak.', 403);
    }

    const rawStatus = request.nextUrl.searchParams.get('status') || undefined;
    const status =
      rawStatus &&
      VALID_PAYMENT_FILTERS.includes(
        rawStatus as (typeof VALID_PAYMENT_FILTERS)[number]
      )
        ? rawStatus
        : undefined;

    const payments = await getAllPaymentsForAdmin(status);
    return apiSuccess(payments);
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memuat daftar pembayaran.',
      500
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return apiError('Silakan login terlebih dahulu.', 401);
    }

    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak.', 403);
    }

    const body = await request.json();
    const { payment_id, decision, admin_notes } = body;
    const paymentId = Number(payment_id);

    if (
      !Number.isInteger(paymentId) ||
      paymentId <= 0 ||
      (decision !== 'verified' && decision !== 'rejected')
    ) {
      return apiError('Parameter verifikasi tidak valid.', 400);
    }

    const updated = await verifyPaymentByAdmin({
      paymentId,
      adminUserId: user.id,
      decision,
      adminNotes: typeof admin_notes === 'string' ? admin_notes : undefined,
    });

    return apiSuccess(
      updated,
      decision === 'verified'
        ? 'Pembayaran berhasil diverifikasi!'
        : 'Pembayaran telah ditolak.'
    );
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memverifikasi pembayaran.',
      400
    );
  }
}
