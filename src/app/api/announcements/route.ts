/**
 * Modul Tahap 2: Manajemen Pengumuman & Banner Promo (Muhammad Arya S)
 * AI Prompt: "Buatkan REST API GET dan POST /api/announcements dengan validasi server lengkap (HTTP 422), pengecekan duplikasi, pencarian JSON, serta proteksi role admin/superadmin."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess, apiValidationError } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateAnnouncementPayload } from '@/backend/lib/stage2-validations';
import { createAnnouncement, listAnnouncements } from '@/backend/services/announcement.service';
import { AnnouncementPriority } from '@/shared/types/stage2';

export async function GET(request: NextRequest) {
  try {
    const search = request.nextUrl.searchParams.get('search') || undefined;
    const rows = await listAnnouncements(search);
    return apiSuccess(rows, 'Daftar pengumuman berhasil diambil.', 200);
  } catch (err) {
    console.error('GET /api/announcements error:', err);
    return apiError('Gagal mengambil daftar pengumuman.', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return apiError('Silakan login terlebih dahulu.', 401);
    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak. Hanya admin atau superadmin yang berhak.', 403);
    }

    const body = await request.json();
    const errors = validateAnnouncementPayload(body);
    if (Object.keys(errors).length > 0) {
      return apiValidationError(errors);
    }

    const created = await createAnnouncement({
      title: String(body.title),
      content: String(body.content),
      priority: String(body.priority) as AnnouncementPriority,
      start_date: String(body.start_date),
      end_date: String(body.end_date),
      is_active: body.is_active !== false,
      created_by: user.id,
    });

    return apiSuccess(created, 'Pengumuman berhasil ditambahkan.', 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.startsWith('DUPLICATE:')) {
      return apiValidationError({ title: msg.replace('DUPLICATE:', '') });
    }
    console.error('POST /api/announcements error:', err);
    return apiError('Gagal menambahkan pengumuman.', 500);
  }
}
