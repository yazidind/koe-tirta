/**
 * Modul: Fondasi Bersama (Kelompok 2) (Kelompok 2)
 * AI Prompt: "Buatkan fungsi validasi payload API backend untuk memastikan field wajib, angka positif, dan format input terpenuhi."
 */

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateCategoryInput(data: {
  name?: string;
  description?: string;
}): ValidationResult {
  if (!data.name || data.name.trim().length < 2) {
    return { valid: false, error: 'Nama kategori minimal 2 karakter.' };
  }
  return { valid: true };
}

export function validateProductInput(data: {
  name?: string;
  category_id?: number | string;
  base_price?: number | string;
}): ValidationResult {
  if (!data.name || data.name.trim().length < 3) {
    return { valid: false, error: 'Nama produk minimal 3 karakter.' };
  }
  const catId = Number(data.category_id);
  if (!catId || isNaN(catId) || catId <= 0) {
    return { valid: false, error: 'Kategori produk wajib dipilih.' };
  }
  const price = Number(data.base_price);
  if (isNaN(price) || price < 0) {
    return { valid: false, error: 'Harga dasar produk tidak valid.' };
  }
  return { valid: true };
}

export function validateVariantInput(data: {
  name?: string;
  price?: number | string;
  stock?: number | string;
}): ValidationResult {
  if (!data.name || data.name.trim().length < 2) {
    return { valid: false, error: 'Nama varian minimal 2 karakter.' };
  }
  const price = Number(data.price);
  if (isNaN(price) || price < 0) {
    return { valid: false, error: 'Harga varian harus berupa angka positif.' };
  }
  const stock = Number(data.stock);
  if (isNaN(stock) || stock < 0) {
    return { valid: false, error: 'Stok varian tidak boleh negatif.' };
  }
  return { valid: true };
}

export function validateCheckoutInput(data: {
  customer_name?: string;
  customer_phone?: string;
  pickup_time?: string;
  items?: unknown[];
}): ValidationResult {
  if (!data.customer_name || data.customer_name.trim().length < 2) {
    return { valid: false, error: 'Nama pemesan wajib diisi.' };
  }
  if (!data.customer_phone || data.customer_phone.trim().length < 8) {
    return { valid: false, error: 'Nomor WhatsApp / telepon aktif wajib diisi.' };
  }
  if (!data.pickup_time || data.pickup_time.trim().length < 2) {
    return { valid: false, error: 'Waktu pengambilan pesanan wajib dipilih.' };
  }
  if (!Array.isArray(data.items) || data.items.length === 0) {
    return { valid: false, error: 'Keranjang pesanan masih kosong.' };
  }
  return { valid: true };
}

export function validatePaymentInput(data: {
  bank_name?: string;
  sender_name?: string;
  transfer_amount?: number | string;
  proof_image_url?: string;
}): ValidationResult {
  if (!data.bank_name || data.bank_name.trim().length < 2) {
    return { valid: false, error: 'Nama bank pengirim wajib diisi.' };
  }
  if (!data.sender_name || data.sender_name.trim().length < 2) {
    return { valid: false, error: 'Nama pemilik rekening pengirim wajib diisi.' };
  }
  const amount = Number(data.transfer_amount);
  if (isNaN(amount) || amount <= 0) {
    return { valid: false, error: 'Nominal transfer tidak valid.' };
  }
  if (!data.proof_image_url || data.proof_image_url.trim().length < 5) {
    return { valid: false, error: 'Bukti pembayaran (foto/URL struk) wajib diunggah.' };
  }
  return { valid: true };
}
