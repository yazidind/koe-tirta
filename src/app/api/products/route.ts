/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan REST API GET dan POST /api/products untuk membaca katalog produk dengan filter pencarian/kategori serta menambahkan produk baru ke PostgreSQL."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateProductInput } from '@/backend/lib/validations';
import {
  createProduct,
  getAllProducts,
  getProductBySlug,
} from '@/backend/services/catalog.service';

export async function GET(request: NextRequest) {
  try {
    const slug = request.nextUrl.searchParams.get('slug');
    if (slug) {
      const product = await getProductBySlug(slug);
      if (!product) return apiError('Produk tidak ditemukan.', 404);
      return apiSuccess(product);
    }

    const categorySlug = request.nextUrl.searchParams.get('category') || undefined;
    const search = request.nextUrl.searchParams.get('search') || undefined;
    const onlyAvailable = request.nextUrl.searchParams.get('available') === 'true';

    const products = await getAllProducts({
      categorySlug,
      search,
      onlyAvailable,
    });
    return apiSuccess(products);
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memuat produk.',
      500
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role_name !== 'admin' && user.role_name !== 'superadmin')) {
      return apiError('Akses ditolak.', 403);
    }

    const body = await request.json();
    const validation = validateProductInput(body);
    if (!validation.valid) {
      return apiError(validation.error || 'Input produk tidak valid.', 400);
    }

    const product = await createProduct({
      category_id: Number(body.category_id),
      name: body.name,
      description: body.description,
      base_price: Number(body.base_price),
      image_url: body.image_url,
      is_available: body.is_available,
    });
    return apiSuccess(product, 'Produk berhasil ditambahkan.', 201);
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal menambah produk.',
      500
    );
  }
}
