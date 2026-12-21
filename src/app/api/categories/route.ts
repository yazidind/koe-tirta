/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan REST API GET dan POST /api/categories untuk mengambil daftar kategori dan menambahkan kategori baru ke tabel categories PostgreSQL."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess } from '@/backend/lib/api-response';
import { getSessionUser } from '@/backend/lib/auth';
import { query } from '@/backend/lib/db';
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
    /**
     * Perbaikan BUG-02 & BUG-03 (Daeven Natan S M)
     * AI Prompt: "Pisahkan pengecekan autentikasi (HTTP 401) dari otorisasi role (HTTP 403), dan tambahkan validasi duplikasi nama kategori case-insensitive di POST /api/categories dengan respons HTTP 422."
     */
    const user = await getSessionUser();
    if (!user) {
      return apiError('Silakan login terlebih dahulu.', 401);
    }
    if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
      return apiError('Akses ditolak. Hanya Admin yang dapat menambah kategori.', 403);
    }

    const body = await request.json();
    const validation = validateCategoryInput(body);
    if (!validation.valid) {
      return apiError(validation.error || 'Input tidak valid.', 422);
    }

    const dupCheck = await query<{ id: number }>(
      `SELECT id FROM categories WHERE LOWER(TRIM(name)) = LOWER(TRIM($1)) LIMIT 1`,
      [String(body.name)]
    );
    if (dupCheck.rows.length > 0) {
      return apiError(
        `Nama kategori "${String(body.name).trim()}" sudah terdaftar.`,
        422
      );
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
