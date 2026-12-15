import { query } from '@/backend/lib/db';
import type { GoogleProfile } from '@/backend/lib/auth';
import type { RoleName, SessionUser } from '@/shared/types/user';

interface UserWithRoleRow {
  id: number;
  google_id: string | null;
  name: string;
  email: string;
  avatar_url: string | null;
  phone: string | null;
  role_id: number;
  role_name: RoleName;
  is_active: boolean;
}

export async function findOrCreateGoogleUser(
  profile: GoogleProfile
): Promise<SessionUser> {
  const normalizedEmail = profile.email.trim().toLowerCase();

  const existingResult = await query<UserWithRoleRow>(
    `SELECT u.id, u.google_id, u.name, u.email, u.avatar_url, u.phone,
            u.role_id, r.name AS role_name, u.is_active
     FROM users u
     JOIN roles r ON r.id = u.role_id
     WHERE u.google_id = $1 OR LOWER(u.email) = $2
     LIMIT 1`,
    [profile.google_id, normalizedEmail]
  );

  if (existingResult.rows.length > 0) {
    const existing = existingResult.rows[0];

    if (!existing.is_active) {
      throw new Error('Akun Anda sedang dinonaktifkan. Silakan hubungi administrator.');
    }

    const updatedName = profile.name || existing.name;
    const updatedAvatar = profile.avatar_url || existing.avatar_url;

    await query(
      `UPDATE users
       SET google_id = $1,
           name = $2,
           avatar_url = $3,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4`,
      [profile.google_id, updatedName, updatedAvatar, existing.id]
    );

    return {
      id: existing.id,
      name: updatedName,
      email: existing.email,
      avatar_url: updatedAvatar,
      phone: existing.phone,
      role_id: existing.role_id,
      role_name: existing.role_name,
    };
  }

  const insertResult = await query<{
    id: number;
    name: string;
    email: string;
    avatar_url: string | null;
    phone: string | null;
    role_id: number;
  }>(
    `INSERT INTO users (google_id, name, email, avatar_url, role_id, is_active)
     VALUES ($1, $2, $3, $4, 1, TRUE)
     RETURNING id, name, email, avatar_url, phone, role_id`,
    [profile.google_id, profile.name, normalizedEmail, profile.avatar_url]
  );

  const created = insertResult.rows[0];

  const roleResult = await query<{ name: RoleName }>(
    `SELECT name FROM roles WHERE id = $1 LIMIT 1`,
    [created.role_id]
  );

  return {
    id: created.id,
    name: created.name,
    email: created.email,
    avatar_url: created.avatar_url,
    phone: created.phone,
    role_id: created.role_id,
    role_name: roleResult.rows[0]?.name || 'customer',
  };
}
