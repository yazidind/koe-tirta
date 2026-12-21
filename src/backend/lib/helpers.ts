/**
 * Modul: Fondasi Bersama (Kelompok 2) (Kelompok 2)
 * AI Prompt: "Buatkan fungsi utilitas backend slugify untuk slug kategori/produk dan generateOrderNumber untuk nomor pesanan unik KoeTirta."
 */

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const random = Math.floor(1000 + Math.random() * 9000);
  return `KT-${y}${m}${d}-${random}`;
}
