import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { validateCategoryInput } from '@/backend/lib/validations';
import { createCategory, getAllCategories } from '@/backend/services/catalog.service';

export async function GET(request: NextRequest) {
  try {
    const onlyActive = request.nextUrl.searchParams.get('active') === 'true';
    const categories = await getAllCategories(onlyActive);
    return apiSuccess(categories);
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal memuat kategori.',
      500
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getSessionUser();
    if (!user || (user.role_name !== 'admin' && user.role_name !== 'superadmin')) {
      return apiError('Akses ditolak. Hanya Admin yang dapat menambah kategori.', 403);
    }

    const body = await request.json();
    const validation = validateCategoryInput(body);
    if (!validation.valid) {
      return apiError(validation.error || 'Input tidak valid.', 400);
    }

    const category = await createCategory(body);
    return apiSuccess(category, 'Kategori berhasil ditambahkan.', 201);
  } catch (err) {
    return apiError(
      err instanceof Error ? err.message : 'Gagal membuat kategori.',
      500
    );
  }
}
