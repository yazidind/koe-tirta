/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan definisi tipe TypeScript Category, Product, dan ProductVariant sesuai skema database Tugas 6."
 */

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  is_active: boolean;
  product_count?: number;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: number;
  product_id: number;
  name: string;
  sku: string | null;
  temperature: string;
  size: string;
  sugar_level: string;
  price: number;
  stock: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  name: string;
  slug: string;
  description: string | null;
  base_price: number;
  image_url: string | null;
  is_available: boolean;
  variants?: ProductVariant[];
  total_stock?: number;
  variant_count?: number;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  product_id: number;
  variant_id: number;
  product_name: string;
  product_slug: string;
  image_url: string | null;
  variant_name: string;
  temperature: string;
  size: string;
  sugar_level: string;
  price: number;
  quantity: number;
  max_stock: number;
  notes?: string;
}
