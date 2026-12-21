/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan service layer catalog.service.ts untuk operasi CRUD tabel categories, products, dan product_variants di PostgreSQL beserta slug otomatis."
 */

import { query } from '@/backend/lib/db';
import { slugify } from '@/backend/lib/helpers';
import { Category, Product, ProductVariant } from '@/shared/types/product';

function mapVariant(row: ProductVariant): ProductVariant {
  return {
    ...row,
    price: Number(row.price),
    stock: Number(row.stock),
  };
}

function mapProduct(row: Product): Product {
  return {
    ...row,
    base_price: Number(row.base_price),
    total_stock: row.total_stock !== undefined ? Number(row.total_stock) : undefined,
    variant_count: row.variant_count !== undefined ? Number(row.variant_count) : undefined,
    variants: row.variants ? row.variants.map(mapVariant) : undefined,
  };
}

// ============================================================
// CATEGORIES (Tabel: categories)
// ============================================================

export async function getAllCategories(onlyActive = false): Promise<Category[]> {
  const whereClause = onlyActive ? `WHERE c.is_active = TRUE` : '';
  const res = await query<Category>(
    `SELECT
       c.*,
       COUNT(p.id)::int AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     ${whereClause}
     GROUP BY c.id
     ORDER BY c.id ASC`
  );
  return res.rows;
}

export async function createCategory(data: {
  name: string;
  description?: string;
  is_active?: boolean;
}): Promise<Category> {
  const baseSlug = slugify(data.name);
  const slug = baseSlug || `kategori-${Date.now()}`;
  const res = await query<Category>(
    `INSERT INTO categories (name, slug, description, is_active)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [data.name.trim(), slug, data.description?.trim() || null, data.is_active ?? true]
  );
  return res.rows[0];
}

export async function updateCategory(
  id: number,
  data: {
    name: string;
    description?: string;
    is_active?: boolean;
  }
): Promise<Category> {
  const slug = slugify(data.name) || `kategori-${id}`;
  const res = await query<Category>(
    `UPDATE categories
     SET name = $1,
         slug = $2,
         description = $3,
         is_active = COALESCE($4, is_active),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $5
     RETURNING *`,
    [data.name.trim(), slug, data.description?.trim() || null, data.is_active, id]
  );
  if (res.rows.length === 0) {
    throw new Error('Kategori tidak ditemukan.');
  }
  return res.rows[0];
}

export async function deleteCategory(id: number): Promise<void> {
  const prodCount = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM products WHERE category_id = $1`,
    [id]
  );
  if ((prodCount.rows[0]?.count || 0) > 0) {
    throw new Error(
      'Kategori tidak dapat dihapus karena masih memiliki produk terkait. Pindahkan atau hapus produk terlebih dahulu.'
    );
  }
  await query(`DELETE FROM categories WHERE id = $1`, [id]);
}

// ============================================================
// PRODUCTS (Tabel: products)
// ============================================================

export async function getAllProducts(filters?: {
  categorySlug?: string;
  categoryId?: number;
  search?: string;
  onlyAvailable?: boolean;
}): Promise<Product[]> {
  const params: unknown[] = [];
  const conditions: string[] = [];

  if (filters?.onlyAvailable) {
    conditions.push(`p.is_available = TRUE AND c.is_active = TRUE`);
  }

  if (filters?.categorySlug && filters.categorySlug !== 'all') {
    params.push(filters.categorySlug);
    conditions.push(`c.slug = $${params.length}`);
  }

  if (filters?.categoryId) {
    params.push(filters.categoryId);
    conditions.push(`p.category_id = $${params.length}`);
  }

  if (filters?.search && filters.search.trim()) {
    params.push(`%${filters.search.trim()}%`);
    conditions.push(
      `(p.name ILIKE $${params.length} OR p.description ILIKE $${params.length} OR c.name ILIKE $${params.length})`
    );
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const res = await query<Product>(
    `SELECT
       p.*,
       c.name AS category_name,
       c.slug AS category_slug,
       COALESCE(SUM(CASE WHEN pv.is_active THEN pv.stock ELSE 0 END), 0)::int AS total_stock,
       COUNT(pv.id)::int AS variant_count
     FROM products p
     JOIN categories c ON c.id = p.category_id
     LEFT JOIN product_variants pv ON pv.product_id = p.id
     ${whereClause}
     GROUP BY p.id, c.name, c.slug
     ORDER BY p.id ASC`,
    params
  );

  return res.rows.map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const res = await query<Product>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE p.slug = $1
     LIMIT 1`,
    [slug]
  );

  if (res.rows.length === 0) return null;
  const product = mapProduct(res.rows[0]);

  const variantsRes = await query<ProductVariant>(
    `SELECT * FROM product_variants
     WHERE product_id = $1 AND is_active = TRUE
     ORDER BY price ASC, id ASC`,
    [product.id]
  );
  product.variants = variantsRes.rows.map(mapVariant);
  return product;
}

export async function getProductById(id: number): Promise<Product | null> {
  const res = await query<Product>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug
     FROM products p
     JOIN categories c ON c.id = p.category_id
     WHERE p.id = $1
     LIMIT 1`,
    [id]
  );

  if (res.rows.length === 0) return null;
  const product = mapProduct(res.rows[0]);

  const variantsRes = await query<ProductVariant>(
    `SELECT * FROM product_variants
     WHERE product_id = $1
     ORDER BY id ASC`,
    [product.id]
  );
  product.variants = variantsRes.rows.map(mapVariant);
  return product;
}

export async function createProduct(data: {
  category_id: number;
  name: string;
  description?: string;
  base_price: number;
  image_url?: string;
  is_available?: boolean;
}): Promise<Product> {
  let slug = slugify(data.name) || `produk-${Date.now()}`;
  const existing = await query(`SELECT id FROM products WHERE slug = $1`, [slug]);
  if (existing.rows.length > 0) {
    slug = `${slug}-${Math.floor(100 + Math.random() * 900)}`;
  }

  const res = await query<Product>(
    `INSERT INTO products (category_id, name, slug, description, base_price, image_url, is_available)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      Number(data.category_id),
      data.name.trim(),
      slug,
      data.description?.trim() || null,
      Number(data.base_price),
      data.image_url?.trim() ||
        'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80',
      data.is_available ?? true,
    ]
  );

  const created = mapProduct(res.rows[0]);

  // Buat 1 varian default agar produk langsung bisa dipesan jika belum ditambah varian lain
  await query(
    `INSERT INTO product_variants (product_id, name, sku, temperature, size, sugar_level, price, stock, is_active)
     VALUES ($1, $2, $3, 'Medium Roast', '200g', 'Whole Bean', $4, 25, TRUE)`,
    [
      created.id,
      '200g - Whole Bean (Biji Utuh)',
      `KT-P${created.id}-200-WB`,
      created.base_price,
    ]
  );

  return created;
}

export async function updateProduct(
  id: number,
  data: {
    category_id: number;
    name: string;
    description?: string;
    base_price: number;
    image_url?: string;
    is_available?: boolean;
  }
): Promise<Product> {
  const res = await query<Product>(
    `UPDATE products
     SET category_id = $1,
         name = $2,
         description = $3,
         base_price = $4,
         image_url = COALESCE($5, image_url),
         is_available = COALESCE($6, is_available),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $7
     RETURNING *`,
    [
      Number(data.category_id),
      data.name.trim(),
      data.description?.trim() || null,
      Number(data.base_price),
      data.image_url?.trim() || null,
      data.is_available,
      id,
    ]
  );
  if (res.rows.length === 0) {
    throw new Error('Produk tidak ditemukan.');
  }
  return mapProduct(res.rows[0]);
}

export async function deleteProduct(id: number): Promise<void> {
  const usedInOrders = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM order_items WHERE product_id = $1`,
    [id]
  );
  if ((usedInOrders.rows[0]?.count || 0) > 0) {
    throw new Error(
      'Produk tidak dapat dihapus karena sudah tercatat dalam riwayat pesanan. Anda dapat menonaktifkan status ketersediaannya.'
    );
  }
  await query(`DELETE FROM products WHERE id = $1`, [id]);
}

// ============================================================
// PRODUCT VARIANTS & STOCK (Tabel: product_variants)
// ============================================================

export async function getVariantsByProductId(productId: number): Promise<ProductVariant[]> {
  const res = await query<ProductVariant>(
    `SELECT * FROM product_variants WHERE product_id = $1 ORDER BY id ASC`,
    [productId]
  );
  return res.rows.map(mapVariant);
}

export async function createProductVariant(data: {
  product_id: number;
  name: string;
  sku?: string;
  temperature?: string;
  size?: string;
  sugar_level?: string;
  price: number;
  stock: number;
  is_active?: boolean;
}): Promise<ProductVariant> {
  const sku =
    data.sku?.trim() ||
    `KT-P${data.product_id}-${Math.floor(1000 + Math.random() * 9000)}`;
  const res = await query<ProductVariant>(
    `INSERT INTO product_variants (product_id, name, sku, temperature, size, sugar_level, price, stock, is_active)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      Number(data.product_id),
      data.name.trim(),
      sku,
      data.temperature || 'Medium Roast',
      data.size || '200g',
      data.sugar_level || 'Whole Bean',
      Number(data.price),
      Number(data.stock),
      data.is_active ?? true,
    ]
  );
  return mapVariant(res.rows[0]);
}

export async function updateProductVariant(
  variantId: number,
  data: {
    name: string;
    sku?: string;
    temperature?: string;
    size?: string;
    sugar_level?: string;
    price: number;
    stock: number;
    is_active?: boolean;
  }
): Promise<ProductVariant> {
  const res = await query<ProductVariant>(
    `UPDATE product_variants
     SET name = $1,
         sku = COALESCE($2, sku),
         temperature = COALESCE($3, temperature),
         size = COALESCE($4, size),
         sugar_level = COALESCE($5, sugar_level),
         price = $6,
         stock = $7,
         is_active = COALESCE($8, is_active),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $9
     RETURNING *`,
    [
      data.name.trim(),
      data.sku?.trim() || null,
      data.temperature,
      data.size,
      data.sugar_level,
      Number(data.price),
      Number(data.stock),
      data.is_active,
      variantId,
    ]
  );
  if (res.rows.length === 0) {
    throw new Error('Varian produk tidak ditemukan.');
  }
  return mapVariant(res.rows[0]);
}

export async function deleteProductVariant(variantId: number): Promise<void> {
  const usedInOrders = await query<{ count: number }>(
    `SELECT COUNT(*)::int AS count FROM order_items WHERE variant_id = $1`,
    [variantId]
  );
  if ((usedInOrders.rows[0]?.count || 0) > 0) {
    throw new Error(
      'Varian ini sudah pernah dipesan dan tidak dapat dihapus. Silakan nonaktifkan varian atau ubah stok menjadi 0.'
    );
  }
  await query(`DELETE FROM product_variants WHERE id = $1`, [variantId]);
}
