/**
 * Modul: Autentikasi & Manajemen Role (Muhammad Arya S)
 * AI Prompt: "Buatkan route handler GET dan DELETE /api/auth/session untuk memeriksa sesi login aktif pengguna (RBAC) serta melakukan logout dengan menghapus cookie sesi."
 */

import {
  clearSessionCookie,
  getSessionUser,
  isGoogleOAuthConfigured,
} from '@/backend/lib/auth';
import { apiSuccess } from '@/backend/lib/api-response';

export async function GET() {
  const user = await getSessionUser();
  return apiSuccess({
    user,
    googleConfigured: isGoogleOAuthConfigured(),
  });
}

export async function DELETE() {
  await clearSessionCookie();
  return apiSuccess(null, 'Berhasil keluar dari sesi.');
}
