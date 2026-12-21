/**
 * Modul: Fondasi Bersama (Kelompok 2) (Kelompok 2)
 * AI Prompt: "Buatkan helper apiFetch di sisi klien untuk memanggil REST API backend dan menangani parsing JSON serta pesan error secara seragam."
 */

import { ApiResponse } from '@/shared/types/api';

export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(endpoint, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options?.headers || {}),
      },
    });
    const json = await res.json();
    return json as ApiResponse<T>;
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Terjadi kesalahan jaringan',
    };
  }
}
