/**
 * Modul Integrasi: Laporan Penjualan & Agregasi (Kelompok 2)
 * AI Prompt: "Buatkan service report.service.ts untuk laporan penjualan KoeTirta menggunakan query agregat PostgreSQL (SUM, COUNT, GROUP BY) dengan filter periode tanggal dan status pesanan secara berparameter, serta fungsi konversi ke CSV."
 */

import { query } from '@/backend/lib/db';

export interface SalesReportSummary {
  total_orders: number;
  gross_revenue: number;
  active_revenue: number;
  cancelled_orders: number;
  total_items_sold: number;
}

export interface SalesByStatusRow {
  status: string;
  order_count: number;
  total_amount: number;
}

export interface SalesByProductRow {
  product_id: number;
  product_name: string;
  order_count: number;
  total_quantity: number;
  total_revenue: number;
}

export interface SalesOrderRow {
  id: number;
  order_number: string;
  customer_name: string;
  status: string;
  total_amount: number;
  created_date: string;
}

export interface SalesReportData {
  filters: {
    start_date: string | null;
    end_date: string | null;
    status: string;
  };
  summary: SalesReportSummary;
  by_status: SalesByStatusRow[];
  by_product: SalesByProductRow[];
  orders: SalesOrderRow[];
}

export async function getSalesReport(filters: {
  start_date?: string;
  end_date?: string;
  status?: string;
}): Promise<SalesReportData> {
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (filters.start_date && /^\d{4}-\d{2}-\d{2}$/.test(filters.start_date)) {
    params.push(filters.start_date);
    clauses.push(`o.created_at::date >= $${params.length}::date`);
  }
  if (filters.end_date && /^\d{4}-\d{2}-\d{2}$/.test(filters.end_date)) {
    params.push(filters.end_date);
    clauses.push(`o.created_at::date <= $${params.length}::date`);
  }
  if (filters.status && filters.status !== 'all') {
    params.push(filters.status);
    clauses.push(`o.status = $${params.length}`);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';

  const [summaryRes, itemsRes, statusRes, productRes, ordersRes] = await Promise.all([
    query<{
      total_orders: string;
      gross_revenue: string;
      active_revenue: string;
      cancelled_orders: string;
    }>(
      `SELECT
         COUNT(o.id)::text AS total_orders,
         COALESCE(SUM(o.total_amount), 0)::text AS gross_revenue,
         COALESCE(SUM(CASE WHEN o.status <> 'cancelled' THEN o.total_amount ELSE 0 END), 0)::text AS active_revenue,
         COUNT(CASE WHEN o.status = 'cancelled' THEN 1 END)::text AS cancelled_orders
       FROM orders o
       ${where}`,
      params
    ),
    query<{ total_items_sold: string }>(
      `SELECT COALESCE(SUM(oi.quantity), 0)::text AS total_items_sold
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       ${where}`,
      params
    ),
    query<{ status: string; order_count: string; total_amount: string }>(
      `SELECT
         o.status,
         COUNT(o.id)::text AS order_count,
         COALESCE(SUM(o.total_amount), 0)::text AS total_amount
       FROM orders o
       ${where}
       GROUP BY o.status
       ORDER BY order_count DESC, o.status ASC`,
      params
    ),
    query<{
      product_id: number;
      product_name: string;
      order_count: string;
      total_quantity: string;
      total_revenue: string;
    }>(
      `SELECT
         oi.product_id,
         oi.product_name,
         COUNT(DISTINCT o.id)::text AS order_count,
         COALESCE(SUM(oi.quantity), 0)::text AS total_quantity,
         COALESCE(SUM(oi.subtotal), 0)::text AS total_revenue
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       ${where}
       GROUP BY oi.product_id, oi.product_name
       ORDER BY SUM(oi.subtotal) DESC`,
      params
    ),
    query<{
      id: number;
      order_number: string;
      customer_name: string;
      status: string;
      total_amount: string;
      created_date: string;
    }>(
      `SELECT
         o.id,
         o.order_number,
         o.customer_name,
         o.status,
         o.total_amount::text AS total_amount,
         TO_CHAR(o.created_at, 'YYYY-MM-DD') AS created_date
       FROM orders o
       ${where}
       ORDER BY o.id ASC`,
      params
    ),
  ]);

  const s = summaryRes.rows[0];
  return {
    filters: {
      start_date: filters.start_date || null,
      end_date: filters.end_date || null,
      status: filters.status || 'all',
    },
    summary: {
      total_orders: Number(s?.total_orders || 0),
      gross_revenue: Number(s?.gross_revenue || 0),
      active_revenue: Number(s?.active_revenue || 0),
      cancelled_orders: Number(s?.cancelled_orders || 0),
      total_items_sold: Number(itemsRes.rows[0]?.total_items_sold || 0),
    },
    by_status: statusRes.rows.map((r) => ({
      status: r.status,
      order_count: Number(r.order_count),
      total_amount: Number(r.total_amount),
    })),
    by_product: productRes.rows.map((r) => ({
      product_id: r.product_id,
      product_name: r.product_name,
      order_count: Number(r.order_count),
      total_quantity: Number(r.total_quantity),
      total_revenue: Number(r.total_revenue),
    })),
    orders: ordersRes.rows.map((r) => ({
      id: r.id,
      order_number: r.order_number,
      customer_name: r.customer_name,
      status: r.status,
      total_amount: Number(r.total_amount),
      created_date: r.created_date,
    })),
  };
}

function escapeCsv(val: string | number): string {
  const s = String(val);
  if (s.includes(',') || s.includes('"') || s.includes('\n')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildSalesReportCsv(report: SalesReportData): string {
  const lines: string[] = [];
  lines.push('LAPORAN PENJUALAN KOETIRTA');
  lines.push(
    `Periode,${report.filters.start_date || 'Semua'} s.d. ${report.filters.end_date || 'Semua'},Status,${report.filters.status}`
  );
  lines.push('');
  lines.push('RINGKASAN AGREGAT');
  lines.push('Total Pesanan,Omzet Kotor (Rp),Omzet Aktif Non-Batal (Rp),Total Item Terjual,Pesanan Dibatalkan');
  lines.push(
    [
      report.summary.total_orders,
      report.summary.gross_revenue,
      report.summary.active_revenue,
      report.summary.total_items_sold,
      report.summary.cancelled_orders,
    ].join(',')
  );
  lines.push('');
  lines.push('RINCIAN TRANSAKSI');
  lines.push('ID,Nomor Pesanan,Tanggal,Pelanggan,Status,Total (Rp)');
  for (const o of report.orders) {
    lines.push(
      [
        o.id,
        escapeCsv(o.order_number),
        o.created_date,
        escapeCsv(o.customer_name),
        escapeCsv(o.status),
        o.total_amount,
      ].join(',')
    );
  }
  lines.push('');
  lines.push('AGREGASI PER PRODUK (GROUP BY)');
  lines.push('ID Produk,Nama Produk,Jumlah Transaksi,Total Pack Terjual,Total Pendapatan (Rp)');
  for (const p of report.by_product) {
    lines.push(
      [
        p.product_id,
        escapeCsv(p.product_name),
        p.order_count,
        p.total_quantity,
        p.total_revenue,
      ].join(',')
    );
  }
  return lines.join('\r\n');
}
