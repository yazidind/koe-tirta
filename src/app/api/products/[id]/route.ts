/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan REST API GET, PUT/PATCH, dan DELETE /api/products/[id] untuk operasi detail, ubah, dan hapus data produk kopi pada PostgreSQL."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateProductInput } from '@/backend/lib/validations';
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from '@/backend/services/catalog.service';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return apiError('ID produk tidak valid.', 400);
    }

    const product = await getProductById(productId);
    if (!product) return apiError('Produk tidak ditemukan.', 404);
    return apiSuccess(product);
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memuat detail produk.',
      500
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role_name !== 'admin' && user.role_name !== 'superadmin')) {
      return apiError('Akses ditolak.', 403);
    }

    const { id } = await params;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return apiError('ID produk tidak valid.', 400);
    }

    const body = await request.json();
    const validation = validateProductInput(body);
    if (!validation.valid) {
      return apiError(validation.error || 'Data produk tidak valid.', 400);
    }

    const updated = await updateProduct(productId, {
      category_id: Number(body.category_id),
      name: body.name,
      description: body.description,
      base_price: Number(body.base_price),
      image_url: body.image_url,
      is_available: body.is_available,
    });
    return apiSuccess(updated, 'Produk berhasil diperbarui.');
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memperbarui produk.',
      400
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role_name !== 'admin' && user.role_name !== 'superadmin')) {
      return apiError('Akses ditolak.', 403);
    }

    const { id } = await params;
    const productId = Number(id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return apiError('ID produk tidak valid.', 400);
    }

    await deleteProduct(productId);
    return apiSuccess(null, 'Produk berhasil dihapus.');
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal menghapus produk.',
      400
    );
  }
}
