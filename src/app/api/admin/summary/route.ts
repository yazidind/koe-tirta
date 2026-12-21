/**
 * Modul: Checkout & Pembayaran (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan REST API GET /api/admin/summary khusus admin untuk mengembalikan statistik ringkasan pesanan, pembayaran, dan pendapatan dari PostgreSQL."
 */

import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { getAdminDashboardSummary } from '@/backend/services/order.service';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return apiError('Silakan login terlebih dahulu.', 401);
    }

    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak.', 403);
    }

    const summary = await getAdminDashboardSummary();
    return apiSuccess(summary);
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memuat ringkasan dashboard.',
      500
    );
  }
}
