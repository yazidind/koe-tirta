/**
 * Modul: Fondasi Bersama (Kelompok 2)
 * AI Prompt: "Perbarui helper response JSON REST API apiSuccess, apiError, dan tambahkan apiValidationError (HTTP 422) yang mengembalikan daftar error spesifik per field."
 */

import { ValidationErrors } from '@/shared/types/stage2';

export function apiSuccess<T>(data: T, message = 'Berhasil', status = 200): Response {
  return Response.json(
    {
      success: true,
      message,
      data,
    },
    { status }
  );
}

export function apiError(error: string, status = 400): Response {
  return Response.json(
    {
      success: false,
      error,
    },
    { status }
  );
}

export function apiValidationError(
  errors: ValidationErrors,
  error = 'Validasi gagal. Periksa kembali isian formulir Anda.'
): Response {
  return Response.json(
    {
      success: false,
      error,
      errors,
    },
    { status: 422 }
  );
}
