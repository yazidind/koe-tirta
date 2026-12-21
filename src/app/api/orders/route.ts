/**
 * Modul: Varian, Stok & Pesanan (Yazid Indra Sangun)
 * AI Prompt: "Buatkan REST API GET dan POST /api/orders untuk membaca daftar pesanan berdasarkan role/pengguna serta membuat pesanan baru secara transaksional di PostgreSQL."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateCheckoutInput } from '@/backend/lib/validations';
import {
  createCheckoutOrder,
  getAllOrdersForAdmin,
  getOrdersByUserId,
} from '@/backend/services/order.service';

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return apiError('Silakan login terlebih dahulu.', 401);
    }

    const scope = request.nextUrl.searchParams.get('scope');
    const statusFilter = request.nextUrl.searchParams.get('status') || undefined;

    if (
      scope === 'admin' &&
      (user.role_name === 'admin' || user.role_name === 'superadmin')
    ) {
      const orders = await getAllOrdersForAdmin(statusFilter);
      return apiSuccess(orders);
    }

    const orders = await getOrdersByUserId(user.id);
    return apiSuccess(orders);
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memuat daftar pesanan.',
      500
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return apiError('Silakan login terlebih dahulu untuk melakukan checkout.', 401);
    }

    if (user.role_name === 'admin' || user.role_name === 'superadmin') {
      return apiError(
        'Akun Admin dan Superadmin tidak dapat melakukan pemesanan atau checkout.',
        403
      );
    }

    const body = await request.json();
    const validation = validateCheckoutInput(body);
    if (!validation.valid) {
      return apiError(validation.error || 'Data checkout belum lengkap.', 400);
    }

    const order = await createCheckoutOrder(user.id, body);
    return apiSuccess(order, 'Pesanan berhasil dibuat!', 201);
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal membuat pesanan.',
      400
    );
  }
}
