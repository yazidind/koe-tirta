/**
 * Modul Tahap 2: Manajemen Pengumuman & Banner Promo (Muhammad Arya S)
 * AI Prompt: "Buatkan service layer announcement.service.ts untuk operasi CRUD tabel announcements di PostgreSQL menggunakan parameterized query dan pengecekan duplikasi slug."
 */

import { query } from '@/backend/lib/db';
import { slugify } from '@/backend/lib/helpers';
import { Announcement, AnnouncementPriority } from '@/shared/types/stage2';

export async function listAnnouncements(search?: string): Promise<Announcement[]> {
  if (search && search.trim()) {
    const pattern = `%${search.trim()}%`;
    const res = await query<Announcement>(
      `SELECT a.id, a.title, a.slug, a.content, a.priority,
              TO_CHAR(a.start_date, 'YYYY-MM-DD') AS start_date,
              TO_CHAR(a.end_date, 'YYYY-MM-DD') AS end_date,
              a.is_active, a.created_by, u.name AS created_by_name,
              a.created_at, a.updated_at
       FROM announcements a
       LEFT JOIN users u ON u.id = a.created_by
       WHERE a.title ILIKE $1 OR a.content ILIKE $1
       ORDER BY a.created_at DESC`,
      [pattern]
    );
    return res.rows;
  }

  const res = await query<Announcement>(
    `SELECT a.id, a.title, a.slug, a.content, a.priority,
            TO_CHAR(a.start_date, 'YYYY-MM-DD') AS start_date,
            TO_CHAR(a.end_date, 'YYYY-MM-DD') AS end_date,
            a.is_active, a.created_by, u.name AS created_by_name,
            a.created_at, a.updated_at
     FROM announcements a
     LEFT JOIN users u ON u.id = a.created_by
     ORDER BY a.created_at DESC`
  );
  return res.rows;
}

export async function createAnnouncement(input: {
  title: string;
  content: string;
  priority: AnnouncementPriority;
  start_date: string;
  end_date: string;
  is_active: boolean;
  created_by: number;
}): Promise<Announcement> {
  const slug = slugify(input.title);
  const dup = await query<{ id: number }>(
    `SELECT id FROM announcements WHERE slug = $1 LIMIT 1`,
    [slug]
  );
  if (dup.rows.length > 0) {
    throw new Error('DUPLICATE:Judul pengumuman yang sama sudah terdaftar.');
  }

  const res = await query<Announcement>(
    `INSERT INTO announcements (title, slug, content, priority, start_date, end_date, is_active, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, title, slug, content, priority,
               TO_CHAR(start_date, 'YYYY-MM-DD') AS start_date,
               TO_CHAR(end_date, 'YYYY-MM-DD') AS end_date,
               is_active, created_by, created_at, updated_at`,
    [
      input.title.trim(),
      slug,
      input.content.trim(),
      input.priority,
      input.start_date,
      input.end_date,
      input.is_active,
      input.created_by,
    ]
  );
  return res.rows[0];
}

export async function updateAnnouncement(
  id: number,
  input: {
    title: string;
    content: string;
    priority: AnnouncementPriority;
    start_date: string;
    end_date: string;
    is_active: boolean;
  }
): Promise<Announcement | null> {
  const slug = slugify(input.title);
  const dup = await query<{ id: number }>(
    `SELECT id FROM announcements WHERE slug = $1 AND id <> $2 LIMIT 1`,
    [slug, id]
  );
  if (dup.rows.length > 0) {
    throw new Error('DUPLICATE:Judul pengumuman tersebut sudah digunakan oleh pengumuman lain.');
  }

  const res = await query<Announcement>(
    `UPDATE announcements
     SET title = $1, slug = $2, content = $3, priority = $4,
         start_date = $5, end_date = $6, is_active = $7, updated_at = CURRENT_TIMESTAMP
     WHERE id = $8
     RETURNING id, title, slug, content, priority,
               TO_CHAR(start_date, 'YYYY-MM-DD') AS start_date,
               TO_CHAR(end_date, 'YYYY-MM-DD') AS end_date,
               is_active, created_by, created_at, updated_at`,
    [
      input.title.trim(),
      slug,
      input.content.trim(),
      input.priority,
      input.start_date,
      input.end_date,
      input.is_active,
      id,
    ]
  );
  return res.rows[0] || null;
}

export async function deleteAnnouncement(id: number): Promise<boolean> {
  const res = await query(`DELETE FROM announcements WHERE id = $1 RETURNING id`, [id]);
  return res.rows.length > 0;
}
