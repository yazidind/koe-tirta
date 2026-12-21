/**
 * Modul: Varian, Stok & Pesanan (Yazid Indra Sangun)
 * AI Prompt: "Buatkan REST API GET, POST, PATCH/PUT, dan DELETE /api/products/[id]/variants untuk operasi CRUD varian dan manajemen stok pada tabel product_variants PostgreSQL."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateVariantInput } from '@/backend/lib/validations';
import {
  createProductVariant,
  deleteProductVariant,
  getVariantsByProductId,
  updateProductVariant,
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

    const variants = await getVariantsByProductId(productId);
    return apiSuccess(variants);
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memuat varian produk.',
      500
    );
  }
}

export async function POST(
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
    const validation = validateVariantInput(body);
    if (!validation.valid) {
      return apiError(validation.error || 'Input varian tidak valid.', 400);
    }

    const variant = await createProductVariant({
      product_id: productId,
      name: body.name,
      sku: body.sku,
      temperature: body.temperature,
      size: body.size,
      sugar_level: body.sugar_level,
      price: Number(body.price),
      stock: Number(body.stock),
      is_active: body.is_active,
    });

    return apiSuccess(variant, 'Varian produk berhasil ditambahkan.', 201);
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal menambah varian produk.',
      400
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role_name !== 'admin' && user.role_name !== 'superadmin')) {
      return apiError('Akses ditolak.', 403);
    }

    const body = await request.json();
    const variantId = Number(body.variant_id);
    if (!Number.isInteger(variantId) || variantId <= 0) {
      return apiError('ID varian wajib disertakan dan valid.', 400);
    }

    const validation = validateVariantInput(body);
    if (!validation.valid) {
      return apiError(validation.error || 'Input varian tidak valid.', 400);
    }

    const updated = await updateProductVariant(variantId, {
      name: body.name,
      sku: body.sku,
      temperature: body.temperature,
      size: body.size,
      sugar_level: body.sugar_level,
      price: Number(body.price),
      stock: Number(body.stock),
      is_active: body.is_active,
    });

    return apiSuccess(updated, 'Varian & stok berhasil diperbarui.');
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memperbarui varian.',
      400
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role_name !== 'admin' && user.role_name !== 'superadmin')) {
      return apiError('Akses ditolak.', 403);
    }

    const variantIdParam = request.nextUrl.searchParams.get('variantId');
    const variantId = Number(variantIdParam);
    if (!variantIdParam || !Number.isInteger(variantId) || variantId <= 0) {
      return apiError('Parameter variantId diperlukan dan harus valid.', 400);
    }

    await deleteProductVariant(variantId);
    return apiSuccess(null, 'Varian berhasil dihapus.');
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal menghapus varian.',
      400
    );
  }
}
