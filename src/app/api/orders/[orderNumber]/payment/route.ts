/**
 * Modul: Checkout & Pembayaran (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan REST API GET dan POST /api/orders/[orderNumber]/payment untuk mengambil status pembayaran pesanan dan menyimpan bukti transfer ke tabel payments PostgreSQL."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validatePaymentInput } from '@/backend/lib/validations';
import { submitOrderPayment } from '@/backend/services/payment.service';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return apiError('Silakan login terlebih dahulu.', 401);
    }

    if (user.role_name === 'admin' || user.role_name === 'superadmin') {
      return apiError(
        'Akun Admin dan Superadmin tidak dapat melakukan pembayaran pesanan.',
        403
      );
    }

    const { orderNumber } = await params;
    const body = await request.json();
    const validation = validatePaymentInput(body);
    if (!validation.valid) {
      return apiError(validation.error || 'Data pembayaran tidak valid.', 400);
    }

    const payment = await submitOrderPayment(orderNumber, user.id, {
      bank_name: body.bank_name,
      sender_name: body.sender_name,
      sender_account_number: body.sender_account_number,
      transfer_amount: Number(body.transfer_amount),
      proof_image_url: body.proof_image_url,
    });

    return apiSuccess(
      payment,
      'Bukti pembayaran berhasil dikirim dan sedang menunggu verifikasi admin.',
      201
    );
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal mengirim bukti pembayaran.',
      400
    );
  }
}
