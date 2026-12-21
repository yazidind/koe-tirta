/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan REST API GET, PUT/PATCH, dan DELETE /api/categories/[id] untuk melihat detail, mengubah, dan menghapus kategori di PostgreSQL."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateCategoryInput } from '@/backend/lib/validations';
import { deleteCategory, updateCategory } from '@/backend/services/catalog.service';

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
    const categoryId = Number(id);
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return apiError('ID kategori tidak valid.', 400);
    }

    const body = await request.json();
    const validation = validateCategoryInput(body);
    if (!validation.valid) {
      return apiError(validation.error || 'Input tidak valid.', 400);
    }

    const updated = await updateCategory(categoryId, body);
    return apiSuccess(updated, 'Kategori berhasil diperbarui.');
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memperbarui kategori.',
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
    const categoryId = Number(id);
    if (!Number.isInteger(categoryId) || categoryId <= 0) {
      return apiError('ID kategori tidak valid.', 400);
    }

    await deleteCategory(categoryId);
    return apiSuccess(null, 'Kategori berhasil dihapus.');
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal menghapus kategori.',
      400
    );
  }
}
