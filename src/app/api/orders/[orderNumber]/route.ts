/**
 * Modul: Varian, Stok & Pesanan (Yazid Indra Sangun)
 * AI Prompt: "Buatkan REST API GET, PATCH, dan DELETE /api/orders/[orderNumber] untuk melihat detail pesanan, mengubah status pesanan (admin), dan membatalkan pesanan (pelanggan)."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import {
  getOrderByOrderNumber,
  updateOrderStatus,
} from '@/backend/services/order.service';
import { OrderStatus } from '@/shared/types/order';

const VALID_ORDER_STATUSES: OrderStatus[] = [
  'pending_payment',
  'waiting_verification',
  'processing',
  'ready_for_pickup',
  'completed',
  'cancelled',
];

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const { orderNumber } = await params;
    const order = await getOrderByOrderNumber(orderNumber);
    if (!order) {
      return apiError('Pesanan tidak ditemukan.', 404);
    }
    return apiSuccess(order);
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memuat detail pesanan.',
      500
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ orderNumber: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return apiError('Silakan login terlebih dahulu.', 401);
    }

    const { orderNumber } = await params;
    const body = await request.json();
    const newStatus = body.status as OrderStatus;

    if (!VALID_ORDER_STATUSES.includes(newStatus)) {
      return apiError('Status pesanan tidak valid.', 400);
    }

    // Pelanggan hanya boleh membatalkan pesanannya sendiri saat masih pending_payment
    if (user.role_name === 'customer') {
      const existing = await getOrderByOrderNumber(orderNumber);
      if (!existing || existing.user_id !== user.id) {
        return apiError('Akses ditolak.', 403);
      }
      if (newStatus !== 'cancelled' || existing.status !== 'pending_payment') {
        return apiError(
          'Pelanggan hanya dapat membatalkan pesanan yang belum dibayar.',
          403
        );
      }
    } else if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak.', 403);
    }

    const updated = await updateOrderStatus(orderNumber, newStatus);
    return apiSuccess(updated, 'Status pesanan berhasil diperbarui.');
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memperbarui status pesanan.',
      400
    );
  }
}
