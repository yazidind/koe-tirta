/**
 * Modul: Fondasi Bersama & Modul Tahap 2 (Kelompok 2)
 * AI Prompt: "Buatkan definisi tipe TypeScript untuk 4 modul tahap 2 (Announcement, ProductReview, RoastBatch, Voucher) serta UploadedFile dan ValidationErrors untuk respons HTTP 422."
 */

export type ValidationErrors = Record<string, string>;

export interface UploadedFile {
  id: number;
  original_name: string;
  stored_name: string;
  file_path: string;
  mime_type: string;
  file_size: number;
  category: string;
  uploaded_by: number | null;
  created_at: string;
}

export type AnnouncementPriority = 'low' | 'normal' | 'high' | 'urgent';

export interface Announcement {
  id: number;
  title: string;
  slug: string;
  content: string;
  priority: AnnouncementPriority;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_by: number | null;
  created_by_name?: string;
  created_at: string;
  updated_at: string;
}

export interface ProductReview {
  id: number;
  product_id: number;
  product_name?: string;
  user_id: number;
  user_name?: string;
  user_email?: string;
  rating: number;
  title: string;
  comment: string;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export type RoastLevelOption =
  | 'Light Roast'
  | 'Light-Medium'
  | 'Medium Roast'
  | 'Medium-Dark'
  | 'Dark Roast'
  | 'Omni Roast';

export interface RoastBatch {
  id: number;
  batch_code: string;
  product_id: number;
  product_name?: string;
  supplier_name: string;
  origin_region: string;
  roast_level: RoastLevelOption;
  roast_date: string;
  green_bean_kg: number;
  roasted_yield_kg: number;
  quality_score: number;
  notes: string | null;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}

export interface Voucher {
  id: number;
  code: string;
  description: string;
  discount_percent: number;
  min_order_amount: number;
  max_discount_amount: number;
  quota: number;
  used_count: number;
  valid_until: string;
  is_active: boolean;
  created_by: number | null;
  created_at: string;
  updated_at: string;
}
