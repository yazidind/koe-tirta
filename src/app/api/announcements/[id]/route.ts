/**
 * Modul Tahap 2: Manajemen Pengumuman & Banner Promo (Muhammad Arya S)
 * AI Prompt: "Buatkan REST API PUT dan DELETE /api/announcements/[id] dengan proteksi hak akses role admin/superadmin, validasi server HTTP 422, dan status 404 jika data tidak ditemukan."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess, apiValidationError } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateAnnouncementPayload } from '@/backend/lib/stage2-validations';
import { deleteAnnouncement, updateAnnouncement } from '@/backend/services/announcement.service';
import { AnnouncementPriority } from '@/shared/types/stage2';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) return apiError('Silakan login terlebih dahulu.', 401);
    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak. Hanya admin atau superadmin yang berhak.', 403);
    }

    const { id: rawId } = await params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return apiError('ID pengumuman tidak valid.', 400);
    }

    const body = await request.json();
    const errors = validateAnnouncementPayload(body);
    if (Object.keys(errors).length > 0) {
      return apiValidationError(errors);
    }

    const updated = await updateAnnouncement(id, {
      title: String(body.title),
      content: String(body.content),
      priority: String(body.priority) as AnnouncementPriority,
      start_date: String(body.start_date),
      end_date: String(body.end_date),
      is_active: body.is_active !== false,
    });

    if (!updated) return apiError('Pengumuman tidak ditemukan.', 404);
    return apiSuccess(updated, 'Pengumuman berhasil diperbarui.', 200);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.startsWith('DUPLICATE:')) {
      return apiValidationError({ title: msg.replace('DUPLICATE:', '') });
    }
    console.error('PUT /api/announcements/[id] error:', err);
    return apiError('Gagal memperbarui pengumuman.', 500);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) return apiError('Silakan login terlebih dahulu.', 401);
    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak. Hanya admin atau superadmin yang berhak.', 403);
    }

    const { id: rawId } = await params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return apiError('ID pengumuman tidak valid.', 400);
    }

    const deleted = await deleteAnnouncement(id);
    if (!deleted) return apiError('Pengumuman tidak ditemukan.', 404);
    return apiSuccess({ id }, 'Pengumuman berhasil dihapus.', 200);
  } catch (err) {
    console.error('DELETE /api/announcements/[id] error:', err);
    return apiError('Gagal menghapus pengumuman.', 500);
  }
}
