/**
 * Modul Tahap 2: Manajemen Ulasan & Rating Produk (Daeven Natan S M)
 * AI Prompt: "Buatkan service layer review.service.ts untuk operasi CRUD tabel product_reviews di PostgreSQL dengan parameterized query dan pengecekan duplikasi ulasan per pengguna dan produk."
 */

import { query } from '@/backend/lib/db';
import { ProductReview } from '@/shared/types/stage2';

export async function listReviews(filters?: {
  productId?: number;
  search?: string;
}): Promise<ProductReview[]> {
  const clauses: string[] = [];
  const params: unknown[] = [];

  if (filters?.productId && Number.isInteger(filters.productId)) {
    params.push(filters.productId);
    clauses.push(`r.product_id = $${params.length}`);
  }
  if (filters?.search && filters.search.trim()) {
    params.push(`%${filters.search.trim()}%`);
    clauses.push(
      `(r.title ILIKE $${params.length} OR r.comment ILIKE $${params.length} OR p.name ILIKE $${params.length})`
    );
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const res = await query<ProductReview>(
    `SELECT r.id, r.product_id, p.name AS product_name,
            r.user_id, u.name AS user_name, u.email AS user_email,
            r.rating, r.title, r.comment, r.is_published, r.created_at, r.updated_at
     FROM product_reviews r
     JOIN products p ON p.id = r.product_id
     JOIN users u ON u.id = r.user_id
     ${where}
     ORDER BY r.created_at DESC`,
    params
  );
  return res.rows;
}

export async function createReview(input: {
  product_id: number;
  user_id: number;
  rating: number;
  title: string;
  comment: string;
  is_published: boolean;
}): Promise<ProductReview> {
  const dup = await query<{ id: number }>(
    `SELECT id FROM product_reviews WHERE product_id = $1 AND user_id = $2 LIMIT 1`,
    [input.product_id, input.user_id]
  );
  if (dup.rows.length > 0) {
    throw new Error('DUPLICATE:Anda sudah pernah memberikan ulasan untuk produk ini.');
  }

  const res = await query<ProductReview>(
    `INSERT INTO product_reviews (product_id, user_id, rating, title, comment, is_published)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, product_id, user_id, rating, title, comment, is_published, created_at, updated_at`,
    [
      input.product_id,
      input.user_id,
      input.rating,
      input.title.trim(),
      input.comment.trim(),
      input.is_published,
    ]
  );
  return res.rows[0];
}

export async function updateReview(
  id: number,
  input: {
    rating: number;
    title: string;
    comment: string;
    is_published: boolean;
  }
): Promise<ProductReview | null> {
  const res = await query<ProductReview>(
    `UPDATE product_reviews
     SET rating = $1, title = $2, comment = $3, is_published = $4, updated_at = CURRENT_TIMESTAMP
     WHERE id = $5
     RETURNING id, product_id, user_id, rating, title, comment, is_published, created_at, updated_at`,
    [input.rating, input.title.trim(), input.comment.trim(), input.is_published, id]
  );
  return res.rows[0] || null;
}

export async function deleteReview(id: number): Promise<boolean> {
  const res = await query(`DELETE FROM product_reviews WHERE id = $1 RETURNING id`, [id]);
  return res.rows.length > 0;
}
