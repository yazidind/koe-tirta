/**
 * Modul Integrasi: API Laporan Penjualan & Ekspor CSV (Kelompok 2)
 * AI Prompt: "Buatkan endpoint GET /api/reports/sales dengan proteksi hak akses admin/superadmin, filter periode start_date/end_date dan status, respons JSON agregat (SUM, COUNT, GROUP BY), serta opsi format=csv untuk unduh file CSV."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { buildSalesReportCsv, getSalesReport } from '@/backend/services/report.service';

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return apiError('Silakan login terlebih dahulu.', 401);
    }
    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak. Laporan penjualan hanya untuk admin atau superadmin.', 403);
    }

    const sp = request.nextUrl.searchParams;
    const start_date = sp.get('start_date') || undefined;
    const end_date = sp.get('end_date') || undefined;
    const status = sp.get('status') || 'all';
    const format = sp.get('format') || 'json';

    /**
     * Perbaikan BUG-04 (Yazid Indra Sangun)
     * AI Prompt: "Tambahkan validasi rentang tanggal pada GET /api/reports/sales agar menolak start_date > end_date dengan HTTP 422 dan pesan error spesifik."
     */
    if (start_date && end_date && start_date > end_date) {
      return apiError(
        'Rentang tanggal tidak valid: tanggal mulai tidak boleh lebih akhir dari tanggal selesai.',
        422
      );
    }

    const report = await getSalesReport({ start_date, end_date, status });

    if (format === 'csv') {
      const csv = buildSalesReportCsv(report);
      return new Response(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="laporan-penjualan-koetirta.csv"',
        },
      });
    }

    return apiSuccess(report, 'Laporan penjualan berhasil diambil.', 200);
  } catch (err) {
    console.error('GET /api/reports/sales error:', err);
    return apiError('Terjadi kesalahan saat memuat laporan penjualan.', 500);
  }
}
