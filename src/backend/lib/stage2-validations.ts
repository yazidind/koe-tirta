/**
 * Modul: Validasi Server Lengkap Tugas 8 (Daeven Natan S M & Kelompok 2)
 * AI Prompt: "Buatkan fungsi validasi server lengkap (wajib isi, tipe data, panjang min/maks, format tanggal/kode, rentang nilai) untuk 4 modul tahap 2 (announcements, product_reviews, roast_batches, vouchers) yang mengembalikan objek pesan error spesifik per field untuk respons HTTP 422."
 */

import { ValidationErrors } from '@/shared/types/stage2';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const VALID_PRIORITIES = ['low', 'normal', 'high', 'urgent'];
const VALID_ROAST_LEVELS = [
  'Light Roast',
  'Light-Medium',
  'Medium Roast',
  'Medium-Dark',
  'Dark Roast',
  'Omni Roast',
];

function isValidDateStr(v: string): boolean {
  if (!DATE_REGEX.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export function validateAnnouncementPayload(body: Record<string, unknown>): ValidationErrors {
  const errors: ValidationErrors = {};
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const content = typeof body.content === 'string' ? body.content.trim() : '';
  const priority = typeof body.priority === 'string' ? body.priority.trim() : '';
  const startDate = typeof body.start_date === 'string' ? body.start_date.trim() : '';
  const endDate = typeof body.end_date === 'string' ? body.end_date.trim() : '';

  if (!title) {
    errors.title = 'Judul pengumuman wajib diisi.';
  } else if (title.length < 5 || title.length > 150) {
    errors.title = 'Judul pengumuman harus 5 sampai 150 karakter.';
  }

  if (!content) {
    errors.content = 'Isi pengumuman wajib diisi.';
  } else if (content.length < 15 || content.length > 1000) {
    errors.content = 'Isi pengumuman harus 15 sampai 1000 karakter.';
  }

  if (!VALID_PRIORITIES.includes(priority)) {
    errors.priority = 'Prioritas harus salah satu dari: low, normal, high, atau urgent.';
  }

  if (!startDate || !isValidDateStr(startDate)) {
    errors.start_date = 'Tanggal mulai wajib berformat YYYY-MM-DD yang valid.';
  }
  if (!endDate || !isValidDateStr(endDate)) {
    errors.end_date = 'Tanggal selesai wajib berformat YYYY-MM-DD yang valid.';
  }
  if (isValidDateStr(startDate) && isValidDateStr(endDate) && endDate < startDate) {
    errors.end_date = 'Tanggal selesai tidak boleh lebih awal dari tanggal mulai.';
  }

  return errors;
}

export function validateReviewPayload(body: Record<string, unknown>): ValidationErrors {
  const errors: ValidationErrors = {};
  const productId = Number(body.product_id);
  const rating = Number(body.rating);
  const title = typeof body.title === 'string' ? body.title.trim() : '';
  const comment = typeof body.comment === 'string' ? body.comment.trim() : '';

  if (!Number.isInteger(productId) || productId <= 0) {
    errors.product_id = 'Produk wajib dipilih dengan ID yang valid.';
  }
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = 'Rating harus berupa bilangan bulat antara 1 sampai 5.';
  }
  if (!title) {
    errors.title = 'Judul ulasan wajib diisi.';
  } else if (title.length < 4 || title.length > 120) {
    errors.title = 'Judul ulasan harus 4 sampai 120 karakter.';
  }
  if (!comment) {
    errors.comment = 'Komentar ulasan wajib diisi.';
  } else if (comment.length < 10 || comment.length > 800) {
    errors.comment = 'Komentar ulasan harus 10 sampai 800 karakter.';
  }

  return errors;
}

export function validateRoastBatchPayload(body: Record<string, unknown>): ValidationErrors {
  const errors: ValidationErrors = {};
  const batchCode = typeof body.batch_code === 'string' ? body.batch_code.trim().toUpperCase() : '';
  const productId = Number(body.product_id);
  const supplierName = typeof body.supplier_name === 'string' ? body.supplier_name.trim() : '';
  const originRegion = typeof body.origin_region === 'string' ? body.origin_region.trim() : '';
  const roastLevel = typeof body.roast_level === 'string' ? body.roast_level.trim() : '';
  const roastDate = typeof body.roast_date === 'string' ? body.roast_date.trim() : '';
  const greenKg = Number(body.green_bean_kg);
  const yieldKg = Number(body.roasted_yield_kg);
  const qualityScore = Number(body.quality_score);

  if (!batchCode) {
    errors.batch_code = 'Kode batch wajib diisi.';
  } else if (!/^[A-Z0-9-]{4,30}$/.test(batchCode)) {
    errors.batch_code = 'Kode batch harus 4–30 karakter huruf kapital, angka, atau tanda hubung (contoh: RB-202612-004).';
  }

  if (!Number.isInteger(productId) || productId <= 0) {
    errors.product_id = 'Produk biji kopi wajib dipilih.';
  }

  if (!supplierName || supplierName.length < 3 || supplierName.length > 150) {
    errors.supplier_name = 'Nama supplier harus 3 sampai 150 karakter.';
  }

  if (!originRegion || originRegion.length < 3 || originRegion.length > 120) {
    errors.origin_region = 'Daerah asal biji kopi harus 3 sampai 120 karakter.';
  }

  if (!VALID_ROAST_LEVELS.includes(roastLevel)) {
    errors.roast_level = 'Level sangrai tidak valid.';
  }

  if (!roastDate || !isValidDateStr(roastDate)) {
    errors.roast_date = 'Tanggal sangrai wajib berformat YYYY-MM-DD yang valid.';
  }

  if (Number.isNaN(greenKg) || greenKg < 0.5 || greenKg > 500) {
    errors.green_bean_kg = 'Berat green bean harus antara 0.5 sampai 500 kg.';
  }

  if (Number.isNaN(yieldKg) || yieldKg < 0.1 || yieldKg > 500) {
    errors.roasted_yield_kg = 'Hasil sangrai (yield) harus antara 0.1 sampai 500 kg.';
  } else if (!Number.isNaN(greenKg) && yieldKg > greenKg) {
    errors.roasted_yield_kg = 'Hasil sangrai tidak boleh lebih besar dari berat green bean awal.';
  }

  if (Number.isNaN(qualityScore) || qualityScore < 60 || qualityScore > 100) {
    errors.quality_score = 'Skor cupping/kualitas harus antara 60 sampai 100.';
  }

  return errors;
}

export function validateVoucherPayload(body: Record<string, unknown>): ValidationErrors {
  const errors: ValidationErrors = {};
  const code = typeof body.code === 'string' ? body.code.trim().toUpperCase() : '';
  const description = typeof body.description === 'string' ? body.description.trim() : '';
  const discount = Number(body.discount_percent);
  const minOrder = Number(body.min_order_amount);
  const maxDiscount = Number(body.max_discount_amount);
  const quota = Number(body.quota);
  const validUntil = typeof body.valid_until === 'string' ? body.valid_until.trim() : '';

  if (!code) {
    errors.code = 'Kode voucher wajib diisi.';
  } else if (!/^[A-Z0-9_-]{4,24}$/.test(code)) {
    errors.code = 'Kode voucher harus 4–24 karakter huruf kapital/angka tanpa spasi (contoh: KOETIRTA25).';
  }

  if (!description) {
    errors.description = 'Deskripsi voucher wajib diisi.';
  } else if (description.length < 10 || description.length > 200) {
    errors.description = 'Deskripsi voucher harus 10 sampai 200 karakter.';
  }

  if (!Number.isInteger(discount) || discount < 1 || discount > 90) {
    errors.discount_percent = 'Persentase diskon harus bilangan bulat 1 sampai 90%.';
  }

  if (Number.isNaN(minOrder) || minOrder < 0 || minOrder > 10000000) {
    errors.min_order_amount = 'Minimal belanja harus antara Rp 0 sampai Rp 10.000.000.';
  }

  if (Number.isNaN(maxDiscount) || maxDiscount < 1000 || maxDiscount > 5000000) {
    errors.max_discount_amount = 'Maksimal potongan harus antara Rp 1.000 sampai Rp 5.000.000.';
  }

  if (!Number.isInteger(quota) || quota < 1 || quota > 10000) {
    errors.quota = 'Kuota pemakaian harus bilangan bulat antara 1 sampai 10.000.';
  }

  if (!validUntil || !isValidDateStr(validUntil)) {
    errors.valid_until = 'Tanggal berlaku sampai wajib berformat YYYY-MM-DD yang valid.';
  }

  return errors;
}
