/**
 * Modul: Fondasi Bersama (Kelompok 2) (Kelompok 2)
 * AI Prompt: "Buatkan definisi tipe TypeScript standar ApiResponse yang digunakan bersama oleh frontend dan backend."
 */

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}
