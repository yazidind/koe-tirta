/**
 * Modul: Fitur Unggah Berkas Aman (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan endpoint REST API GET dan POST /api/uploads untuk mengunggah berkas multipart/form-data secara aman dengan validasi ekstensi, MIME type, ukuran, nama acak, serta penyimpanan metadata di PostgreSQL."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { getUploadedFiles, saveSecureUpload } from '@/backend/services/upload.service';

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) {
      return apiError('Silakan login terlebih dahulu.', 401);
    }
    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Hanya admin atau superadmin yang dapat melihat daftar berkas.', 403);
    }
    const files = await getUploadedFiles(50);
    return apiSuccess(files, 'Daftar berkas unggahan berhasil diambil.', 200);
  } catch (err) {
    console.error('GET /api/uploads error:', err);
    return apiError('Gagal mengambil daftar berkas unggahan.', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return apiError('Silakan login terlebih dahulu untuk mengunggah berkas.', 401);
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const category =
      typeof formData.get('category') === 'string'
        ? String(formData.get('category'))
        : 'payment_proof';

    if (!(file instanceof File)) {
      return apiError('Berkas wajib dilampirkan pada field "file".', 422);
    }

    const saved = await saveSecureUpload(file, user.id, category);
    return apiSuccess(saved, 'Berkas berhasil diunggah dan divalidasi.', 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal mengunggah berkas.';
    return apiError(msg, 422);
  }
}
