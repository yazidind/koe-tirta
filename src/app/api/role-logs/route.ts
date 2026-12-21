/**
 * Modul: Autentikasi & Manajemen Role (Muhammad Arya S)
 * AI Prompt: "Buatkan REST API GET /api/role-logs khusus superadmin untuk mengambil daftar riwayat perubahan role dari tabel role_change_logs PostgreSQL."
 */

import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { getRoleChangeLogs } from '@/backend/services/auth.service';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user || user.role_name !== 'superadmin') {
      return apiError('Akses ditolak.', 403);
    }

    const logs = await getRoleChangeLogs();
    return apiSuccess(logs);
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memuat riwayat perubahan role.',
      500
    );
  }
}
