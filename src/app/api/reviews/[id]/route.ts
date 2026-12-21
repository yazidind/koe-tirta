/**
 * Modul Tahap 2: Manajemen Ulasan & Rating Produk (Daeven Natan S M)
 * AI Prompt: "Buatkan REST API PUT dan DELETE /api/reviews/[id] dengan proteksi role admin/superadmin, validasi server HTTP 422, dan penanganan 404."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess, apiValidationError } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateReviewPayload } from '@/backend/lib/stage2-validations';
import { deleteReview, updateReview } from '@/backend/services/review.service';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user) return apiError('Silakan login terlebih dahulu.', 401);
    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak. Hanya admin atau superadmin yang dapat memoderasi ulasan.', 403);
    }

    const { id: rawId } = await params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return apiError('ID ulasan tidak valid.', 400);
    }

    const body = await request.json();
    const errors = validateReviewPayload({ ...body, product_id: body.product_id || 1 });
    delete errors.product_id;
    if (Object.keys(errors).length > 0) {
      return apiValidationError(errors);
    }

    const updated = await updateReview(id, {
      rating: Number(body.rating),
      title: String(body.title),
      comment: String(body.comment),
      is_published: body.is_published !== false,
    });
    if (!updated) return apiError('Ulasan tidak ditemukan.', 404);
    return apiSuccess(updated, 'Ulasan berhasil diperbarui.', 200);
  } catch (err) {
    console.error('PUT /api/reviews/[id] error:', err);
    return apiError('Gagal memperbarui ulasan.', 500);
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
      return apiError('Akses ditolak. Hanya admin atau superadmin yang dapat menghapus ulasan.', 403);
    }

    const { id: rawId } = await params;
    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return apiError('ID ulasan tidak valid.', 400);
    }

    const deleted = await deleteReview(id);
    if (!deleted) return apiError('Ulasan tidak ditemukan.', 404);
    return apiSuccess({ id }, 'Ulasan berhasil dihapus.', 200);
  } catch (err) {
    console.error('DELETE /api/reviews/[id] error:', err);
    return apiError('Gagal menghapus ulasan.', 500);
  }
}
