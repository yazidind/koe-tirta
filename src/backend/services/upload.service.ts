/**
 * Modul: Fitur Unggah Berkas Aman (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan service upload.service.ts untuk memvalidasi whitelist ekstensi dan MIME type gambar, memeriksa magic bytes, batas ukuran 2 MB, mengganti nama berkas secara acak (UUID), menyimpan ke public/uploads/payments/, serta menyimpan path dan metadata ke tabel uploaded_files PostgreSQL."
 */

import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { query } from '@/backend/lib/db';
import { UploadedFile } from '@/shared/types/stage2';

export const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp'] as const;
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads', 'payments');

function hasValidImageMagicBytes(buf: Buffer, mimeType: string): boolean {
  if (buf.length < 12) return false;
  if (mimeType === 'image/jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mimeType === 'image/png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47
    );
  }
  if (mimeType === 'image/webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

export async function saveSecureUpload(
  file: File,
  uploadedBy: number | null,
  category = 'payment_proof'
): Promise<UploadedFile> {
  const originalName = path.basename(file.name || 'file');
  const ext = path.extname(originalName).toLowerCase();

  if (!ALLOWED_EXTENSIONS.includes(ext as (typeof ALLOWED_EXTENSIONS)[number])) {
    throw new Error(
      `Ekstensi berkas "${ext || '(tanpa ekstensi)'}" tidak diizinkan. Gunakan hanya JPG, JPEG, PNG, atau WEBP.`
    );
  }

  if (!ALLOWED_MIME_TYPES.includes(file.type as (typeof ALLOWED_MIME_TYPES)[number])) {
    throw new Error(
      `Tipe MIME "${file.type || 'tidak diketahui'}" tidak diizinkan. Unggah berkas gambar valid (JPEG/PNG/WEBP).`
    );
  }

  if (file.size <= 0) {
    throw new Error('Berkas kosong tidak dapat diunggah.');
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error('Ukuran berkas melebihi batas maksimum 2 MB.');
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidImageMagicBytes(buffer, file.type)) {
    throw new Error(
      'Isi berkas tidak sesuai dengan format gambar yang diizinkan (gagal verifikasi signature berkas).'
    );
  }

  await fs.mkdir(UPLOAD_DIR, { recursive: true });

  const safeExt = ext === '.jpeg' ? '.jpg' : ext;
  const storedName = `${crypto.randomUUID()}${safeExt}`;
  const absolutePath = path.join(UPLOAD_DIR, storedName);
  const publicPath = `/uploads/payments/${storedName}`;

  await fs.writeFile(absolutePath, buffer);

  const res = await query<UploadedFile>(
    `INSERT INTO uploaded_files (original_name, stored_name, file_path, mime_type, file_size, category, uploaded_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, original_name, stored_name, file_path, mime_type, file_size, category, uploaded_by, created_at`,
    [originalName, storedName, publicPath, file.type, file.size, category, uploadedBy]
  );

  return res.rows[0];
}

export async function getUploadedFiles(limit = 50): Promise<UploadedFile[]> {
  const res = await query<UploadedFile>(
    `SELECT id, original_name, stored_name, file_path, mime_type, file_size, category, uploaded_by, created_at
     FROM uploaded_files
     ORDER BY created_at DESC
     LIMIT $1`,
    [limit]
  );
  return res.rows;
}
