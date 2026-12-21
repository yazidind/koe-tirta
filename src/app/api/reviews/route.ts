/**
 * Modul Tahap 2: Manajemen Ulasan & Rating Produk (Daeven Natan S M)
 * AI Prompt: "Buatkan REST API GET dan POST /api/reviews dengan pencarian JSON, validasi server HTTP 422, cek duplikasi ulasan per produk/user, serta proteksi login di server."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess, apiValidationError } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateReviewPayload } from '@/backend/lib/stage2-validations';
import { createReview, listReviews } from '@/backend/services/review.service';

export async function GET(request: NextRequest) {
  try {
    const productIdRaw = request.nextUrl.searchParams.get('product_id');
    const search = request.nextUrl.searchParams.get('search') || undefined;
    const productId = productIdRaw ? Number(productIdRaw) : undefined;
    const rows = await listReviews({ productId, search });
    return apiSuccess(rows, 'Daftar ulasan produk berhasil diambil.', 200);
  } catch (err) {
    console.error('GET /api/reviews error:', err);
    return apiError('Gagal mengambil daftar ulasan produk.', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user) return apiError('Silakan login terlebih dahulu.', 401);

    const body = await request.json();
    const errors = validateReviewPayload(body);
    if (Object.keys(errors).length > 0) {
      return apiValidationError(errors);
    }

    const created = await createReview({
      product_id: Number(body.product_id),
      user_id: user.id,
      rating: Number(body.rating),
      title: String(body.title),
      comment: String(body.comment),
      is_published: body.is_published !== false,
    });

    return apiSuccess(created, 'Ulasan produk berhasil ditambahkan.', 201);
  } catch (err) {
    const msg = err instanceof Error ? err.message : '';
    if (msg.startsWith('DUPLICATE:')) {
      return apiValidationError({ product_id: msg.replace('DUPLICATE:', '') });
    }
    console.error('POST /api/reviews error:', err);
    return apiError('Gagal menambahkan ulasan produk.', 500);
  }
}
