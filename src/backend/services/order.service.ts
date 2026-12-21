/**
 * Modul: Varian, Stok & Pesanan (Yazid Indra Sangun)
 * AI Prompt: "Buatkan service layer order.service.ts untuk transaksi checkout pengurangan stok, query daftar/detail pesanan, pembaruan status pesanan, pembatalan dengan pengembalian stok, dan ringkasan admin."
 */

import { query, withTransaction } from '@/backend/lib/db';
import { generateOrderNumber } from '@/backend/lib/helpers';
import {
  CreateOrderPayload,
  Order,
  OrderItem,
  OrderStatus,
  Payment,
} from '@/shared/types/order';

function mapOrder(row: Order): Order {
  return {
    ...row,
    total_amount: Number(row.total_amount),
    item_count: row.item_count !== undefined ? Number(row.item_count) : undefined,
    items: row.items
      ? row.items.map((item) => ({
          ...item,
          price: Number(item.price),
          quantity: Number(item.quantity),
          subtotal: Number(item.subtotal),
        }))
      : undefined,
    payment: row.payment
      ? {
          ...row.payment,
          transfer_amount: Number(row.payment.transfer_amount),
        }
      : row.payment,
  };
}

export async function createCheckoutOrder(
  userId: number,
  payload: CreateOrderPayload
): Promise<Order> {
  return withTransaction(async (client) => {
    let totalAmount = 0;
    const resolvedItems: {
      product_id: number;
      variant_id: number;
      product_name: string;
      variant_name: string;
      price: number;
      quantity: number;
      subtotal: number;
      notes: string | null;
    }[] = [];

    for (const item of payload.items) {
      const qty = Number(item.quantity);
      if (!Number.isInteger(qty) || qty <= 0) {
        throw new Error('Jumlah item pesanan tidak valid.');
      }

      const variantRes = await client.query<{
        id: number;
        product_id: number;
        variant_name: string;
        price: string;
        stock: number;
        is_active: boolean;
        product_name: string;
        is_available: boolean;
      }>(
        `SELECT
           pv.id,
           pv.product_id,
           pv.name AS variant_name,
           pv.price,
           pv.stock,
           pv.is_active,
           p.name AS product_name,
           p.is_available
         FROM product_variants pv
         JOIN products p ON p.id = pv.product_id
         WHERE pv.id = $1 AND pv.product_id = $2
         FOR UPDATE`,
        [item.variant_id, item.product_id]
      );

      if (variantRes.rows.length === 0) {
        throw new Error('Varian produk tidak ditemukan.');
      }

      const v = variantRes.rows[0];
      if (!v.is_active || !v.is_available) {
        throw new Error(`Produk "${v.product_name} (${v.variant_name})" sedang tidak tersedia.`);
      }

      if (v.stock < qty) {
        throw new Error(
          `Stok "${v.product_name} (${v.variant_name})" tidak mencukupi. Tersisa ${v.stock} pack.`
        );
      }

      const price = Number(v.price);
      const subtotal = price * qty;
      totalAmount += subtotal;

      // Kurangi stok varian secara transaksional
      await client.query(
        `UPDATE product_variants
         SET stock = stock - $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2`,
        [qty, v.id]
      );

      resolvedItems.push({
        product_id: v.product_id,
        variant_id: v.id,
        product_name: v.product_name,
        variant_name: v.variant_name,
        price,
        quantity: qty,
        subtotal,
        notes: item.notes?.trim() || null,
      });
    }

    const orderNumber = generateOrderNumber();

    const orderRes = await client.query<Order>(
      `INSERT INTO orders (
         order_number,
         user_id,
         customer_name,
         customer_phone,
         pickup_time,
         notes,
         total_amount,
         status
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending_payment')
       RETURNING *`,
      [
        orderNumber,
        userId,
        payload.customer_name.trim(),
        payload.customer_phone.trim(),
        payload.pickup_time.trim(),
        payload.notes?.trim() || null,
        totalAmount,
      ]
    );

    const createdOrder = orderRes.rows[0];

    for (const ri of resolvedItems) {
      await client.query(
        `INSERT INTO order_items (
           order_id,
           product_id,
           variant_id,
           product_name,
           variant_name,
           price,
           quantity,
           subtotal,
           notes
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [
          createdOrder.id,
          ri.product_id,
          ri.variant_id,
          ri.product_name,
          ri.variant_name,
          ri.price,
          ri.quantity,
          ri.subtotal,
          ri.notes,
        ]
      );
    }

    return mapOrder(createdOrder);
  });
}

export async function getOrdersByUserId(userId: number): Promise<Order[]> {
  const res = await query<Order>(
    `SELECT
       o.*,
       COUNT(oi.id)::int AS item_count
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id = o.id
     WHERE o.user_id = $1
     GROUP BY o.id
     ORDER BY o.created_at DESC`,
    [userId]
  );
  return res.rows.map(mapOrder);
}

export async function getOrderByOrderNumber(orderNumber: string): Promise<Order | null> {
  const res = await query<Order>(
    `SELECT o.*, u.email AS user_email
     FROM orders o
     JOIN users u ON u.id = o.user_id
     WHERE o.order_number = $1
     LIMIT 1`,
    [orderNumber]
  );

  if (res.rows.length === 0) return null;
  const order = res.rows[0];

  const itemsRes = await query<OrderItem>(
    `SELECT oi.*, p.image_url
     FROM order_items oi
     LEFT JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = $1
     ORDER BY oi.id ASC`,
    [order.id]
  );

  const paymentRes = await query<Payment>(
    `SELECT pay.*, u.name AS verified_by_name
     FROM payments pay
     LEFT JOIN users u ON u.id = pay.verified_by
     WHERE pay.order_id = $1
     LIMIT 1`,
    [order.id]
  );

  order.items = itemsRes.rows;
  order.payment = paymentRes.rows[0] || null;

  return mapOrder(order);
}

export async function getAllOrdersForAdmin(statusFilter?: string): Promise<Order[]> {
  const params: unknown[] = [];
  let whereClause = '';
  if (statusFilter && statusFilter !== 'all') {
    params.push(statusFilter);
    whereClause = `WHERE o.status = $1`;
  }

  const res = await query<Order>(
    `SELECT
       o.*,
       u.email AS user_email,
       COUNT(oi.id)::int AS item_count
     FROM orders o
     JOIN users u ON u.id = o.user_id
     LEFT JOIN order_items oi ON oi.order_id = o.id
     ${whereClause}
     GROUP BY o.id, u.email
     ORDER BY o.created_at DESC`,
    params
  );

  const orders = res.rows.map(mapOrder);

  // Attach items for each order for quick view in admin table
  for (const ord of orders) {
    const itemsRes = await query<OrderItem>(
      `SELECT * FROM order_items WHERE order_id = $1 ORDER BY id ASC`,
      [ord.id]
    );
    const payRes = await query<Payment>(
      `SELECT * FROM payments WHERE order_id = $1 LIMIT 1`,
      [ord.id]
    );
    ord.items = itemsRes.rows.map((i) => ({
      ...i,
      price: Number(i.price),
      quantity: Number(i.quantity),
      subtotal: Number(i.subtotal),
    }));
    ord.payment = payRes.rows[0]
      ? {
          ...payRes.rows[0],
          transfer_amount: Number(payRes.rows[0].transfer_amount),
        }
      : null;
  }

  return orders;
}

export async function updateOrderStatus(
  orderNumber: string,
  newStatus: OrderStatus
): Promise<Order> {
  return withTransaction(async (client) => {
    const existingRes = await client.query<Order>(
      `SELECT * FROM orders WHERE order_number = $1 FOR UPDATE`,
      [orderNumber]
    );
    if (existingRes.rows.length === 0) {
      throw new Error('Pesanan tidak ditemukan.');
    }

    const existing = existingRes.rows[0];

    // Jika diubah menjadi cancelled dan sebelumnya belum cancelled, kembalikan stok varian
    if (newStatus === 'cancelled' && existing.status !== 'cancelled') {
      const itemsRes = await client.query<OrderItem>(
        `SELECT * FROM order_items WHERE order_id = $1`,
        [existing.id]
      );
      for (const item of itemsRes.rows) {
        await client.query(
          `UPDATE product_variants
           SET stock = stock + $1, updated_at = CURRENT_TIMESTAMP
           WHERE id = $2`,
          [item.quantity, item.variant_id]
        );
      }
    }

    const updatedRes = await client.query<Order>(
      `UPDATE orders
       SET status = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2
       RETURNING *`,
      [newStatus, existing.id]
    );

    return mapOrder(updatedRes.rows[0]);
  });
}

export async function getAdminDashboardSummary(): Promise<{
  totalRevenue: number;
  totalOrders: number;
  pendingPayments: number;
  activeProducts: number;
  lowStockVariants: number;
  recentOrders: Order[];
}> {
  const revRes = await query<{ revenue: string; total_orders: number }>(
    `SELECT
       COALESCE(SUM(CASE WHEN status IN ('processing', 'ready_for_pickup', 'completed') THEN total_amount ELSE 0 END), 0) AS revenue,
       COUNT(*)::int AS total_orders
     FROM orders`
  );

  const pendingPayRes = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM payments WHERE status = 'pending'`
  );

  const prodRes = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM products WHERE is_available = TRUE`
  );

  const lowStockRes = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM product_variants WHERE is_active = TRUE AND stock <= 5`
  );

  const recentOrdersRes = await query<Order>(
    `SELECT o.*, COUNT(oi.id)::int AS item_count
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id = o.id
     GROUP BY o.id
     ORDER BY o.created_at DESC
     LIMIT 6`
  );

  return {
    totalRevenue: Number(revRes.rows[0]?.revenue || 0),
    totalOrders: Number(revRes.rows[0]?.total_orders || 0),
    pendingPayments: Number(pendingPayRes.rows[0]?.count || 0),
    activeProducts: Number(prodRes.rows[0]?.count || 0),
    lowStockVariants: Number(lowStockRes.rows[0]?.count || 0),
    recentOrders: recentOrdersRes.rows.map(mapOrder),
  };
}
