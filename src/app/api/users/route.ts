/**
 * Modul: Autentikasi & Manajemen Role (Muhammad Arya S)
 * AI Prompt: "Buatkan REST API GET dan PATCH /api/users khusus superadmin untuk membaca daftar pengguna serta memperbarui role pengguna sekaligus mencatat audit log ke role_change_logs."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import {
  changeUserRole,
  getAllRoles,
  getAllUsers,
  toggleUserActiveStatus,
} from '@/backend/services/auth.service';

export async function GET(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || user.role_name !== 'superadmin') {
      return apiError('Hanya Superadmin yang memiliki akses manajemen pengguna.', 403);
    }

    const search = request.nextUrl.searchParams.get('search') || undefined;
    const roleFilter = request.nextUrl.searchParams.get('role') || undefined;

    const [users, roles] = await Promise.all([
      getAllUsers(search, roleFilter),
      getAllRoles(),
    ]);

    return apiSuccess({ users, roles });
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memuat daftar pengguna.',
      500
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || user.role_name !== 'superadmin') {
      return apiError('Akses ditolak. Hanya Superadmin yang dapat mengubah role.', 403);
    }

    const body = await request.json();

    if (typeof body.is_active === 'boolean' && body.user_id) {
      const updated = await toggleUserActiveStatus(Number(body.user_id), body.is_active);
      return apiSuccess(updated, 'Status akun pengguna berhasil diperbarui.');
    }

    const { user_id, new_role_id, reason } = body;
    if (!user_id || !new_role_id) {
      return apiError('ID pengguna dan role baru wajib diisi.', 400);
    }

    /**
     * Perbaikan BUG-01 (Muhammad Arya S)
     * AI Prompt: "Cegah superadmin mengubah role akunnya sendiri pada PATCH /api/users agar tidak terjadi lockout dengan mengembalikan HTTP 422."
     */
    if (Number(user_id) === user.id) {
      return apiError(
        'Superadmin tidak dapat mengubah role akunnya sendiri untuk mencegah kehilangan akses sistem.',
        422
      );
    }

    const updated = await changeUserRole({
      targetUserId: Number(user_id),
      newRoleId: Number(new_role_id),
      changedByUserId: user.id,
      reason,
    });

    return apiSuccess(updated, 'Role pengguna berhasil diperbarui & dicatat pada riwayat.');
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal mengubah role pengguna.',
      400
    );
  }
}
