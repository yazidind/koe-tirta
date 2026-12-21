/**
 * Modul: Checkout & Pembayaran (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan service layer payment.service.ts untuk menyimpan unggahan bukti pembayaran dan transaksi verifikasi/penolakan pembayaran sekaligus memperbarui status pesanan di PostgreSQL."
 */

import { query, withTransaction } from '@/backend/lib/db';
import { Payment, PaymentStatus, SubmitPaymentPayload } from '@/shared/types/order';

function mapPayment(row: Payment): Payment {
  return {
    ...row,
    transfer_amount: Number(row.transfer_amount),
    order_total: row.order_total !== undefined ? Number(row.order_total) : undefined,
  };
}

export async function submitOrderPayment(
  orderNumber: string,
  userId: number,
  payload: SubmitPaymentPayload
): Promise<Payment> {
  return withTransaction(async (client) => {
    const orderRes = await client.query<{
      id: number;
      user_id: number;
      status: string;
      total_amount: string;
    }>(
      `SELECT id, user_id, status, total_amount
       FROM orders
       WHERE order_number = $1
       FOR UPDATE`,
      [orderNumber]
    );

    if (orderRes.rows.length === 0) {
      throw new Error('Pesanan tidak ditemukan.');
    }

    const order = orderRes.rows[0];
    if (order.user_id !== userId) {
      throw new Error('Anda tidak memiliki akses untuk membayar pesanan ini.');
    }

    if (order.status === 'cancelled') {
      throw new Error('Pesanan telah dibatalkan dan tidak dapat dibayar.');
    }

    if (
      order.status !== 'pending_payment' &&
      order.status !== 'waiting_verification'
    ) {
      throw new Error('Pembayaran untuk pesanan ini sudah diverifikasi.');
    }

    const existingPayment = await client.query<Payment>(
      `SELECT * FROM payments WHERE order_id = $1`,
      [order.id]
    );

    let payment: Payment;

    if (existingPayment.rows.length > 0) {
      const updatedPay = await client.query<Payment>(
        `UPDATE payments
         SET bank_name = $1,
             sender_name = $2,
             sender_account_number = $3,
             transfer_amount = $4,
             proof_image_url = $5,
             status = 'pending',
             admin_notes = NULL,
             verified_by = NULL,
             verified_at = NULL,
             transfer_date = CURRENT_TIMESTAMP,
             updated_at = CURRENT_TIMESTAMP
         WHERE order_id = $6
         RETURNING *`,
        [
          payload.bank_name.trim(),
          payload.sender_name.trim(),
          payload.sender_account_number?.trim() || null,
          Number(payload.transfer_amount),
          payload.proof_image_url.trim(),
          order.id,
        ]
      );
      payment = updatedPay.rows[0];
    } else {
      const insertedPay = await client.query<Payment>(
        `INSERT INTO payments (
           order_id,
           bank_name,
           sender_name,
           sender_account_number,
           transfer_amount,
           proof_image_url,
           status
         )
         VALUES ($1, $2, $3, $4, $5, $6, 'pending')
         RETURNING *`,
        [
          order.id,
          payload.bank_name.trim(),
          payload.sender_name.trim(),
          payload.sender_account_number?.trim() || null,
          Number(payload.transfer_amount),
          payload.proof_image_url.trim(),
        ]
      );
      payment = insertedPay.rows[0];
    }

    // Ubah status order menjadi waiting_verification
    await client.query(
      `UPDATE orders
       SET status = 'waiting_verification', updated_at = CURRENT_TIMESTAMP
       WHERE id = $1`,
      [order.id]
    );

    return mapPayment(payment);
  });
}

export async function getAllPaymentsForAdmin(statusFilter?: string): Promise<Payment[]> {
  const params: unknown[] = [];
  let whereClause = '';
  if (statusFilter && statusFilter !== 'all') {
    params.push(statusFilter);
    whereClause = `WHERE pay.status = $1`;
  }

  const res = await query<Payment>(
    `SELECT
       pay.*,
       o.order_number,
       o.customer_name,
       o.total_amount AS order_total,
       o.status AS order_status,
       u.name AS verified_by_name
     FROM payments pay
     JOIN orders o ON o.id = pay.order_id
     LEFT JOIN users u ON u.id = pay.verified_by
     ${whereClause}
     ORDER BY pay.created_at DESC`,
    params
  );

  return res.rows.map(mapPayment);
}

export async function verifyPaymentByAdmin(params: {
  paymentId: number;
  adminUserId: number;
  decision: Extract<PaymentStatus, 'verified' | 'rejected'>;
  adminNotes?: string;
}): Promise<Payment> {
  return withTransaction(async (client) => {
    const payRes = await client.query<Payment>(
      `SELECT * FROM payments WHERE id = $1 FOR UPDATE`,
      [params.paymentId]
    );
    if (payRes.rows.length === 0) {
      throw new Error('Data pembayaran tidak ditemukan.');
    }

    const pay = payRes.rows[0];

    const updatedPay = await client.query<Payment>(
      `UPDATE payments
       SET status = $1,
           admin_notes = $2,
           verified_by = $3,
           verified_at = CURRENT_TIMESTAMP,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [
        params.decision,
        params.adminNotes?.trim() ||
          (params.decision === 'verified'
            ? 'Pembayaran sah & terverifikasi.'
            : 'Bukti transfer tidak sesuai, silakan unggah ulang.'),
        params.adminUserId,
        params.paymentId,
      ]
    );

    // Jika pembayaran verified -> status order jadi 'processing' (Sedang Diproses)
    // Jika pembayaran rejected -> status order kembali ke 'pending_payment' agar pelanggan bisa upload ulang
    const nextOrderStatus =
      params.decision === 'verified' ? 'processing' : 'pending_payment';

    await client.query(
      `UPDATE orders
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [nextOrderStatus, pay.order_id]
    );

    return mapPayment(updatedPay.rows[0]);
  });
}
