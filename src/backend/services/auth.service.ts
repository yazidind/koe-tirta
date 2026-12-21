/**
 * Modul: Autentikasi & Manajemen Role (Muhammad Arya S)
 * AI Prompt: "Buatkan service layer auth.service.ts untuk query PostgreSQL pada tabel roles, users, dan role_change_logs termasuk upsert user Google OAuth dan transaksi perubahan role."
 */

import { query, withTransaction } from '@/backend/lib/db';
import { Role, RoleChangeLog, SessionUser, User } from '@/shared/types/user';

export async function findOrCreateGoogleUser(profile: {
  google_id: string;
  email: string;
  name: string;
  avatar_url: string | null;
}): Promise<SessionUser> {
  // Check if user exists by google_id or email
  const existing = await query<User>(
    `SELECT u.*, r.name AS role_name
     FROM users u
     JOIN roles r ON r.id = u.role_id
     WHERE u.google_id = $1 OR LOWER(u.email) = LOWER($2)
     LIMIT 1`,
    [profile.google_id, profile.email]
  );

  if (existing.rows.length > 0) {
    const u = existing.rows[0];
    if (!u.is_active) {
      throw new Error('Akun Anda sedang dinonaktifkan. Silakan hubungi administrator.');
    }

    const updated = await query<User>(
      `UPDATE users
       SET google_id = $1,
           name = $2,
           avatar_url = COALESCE($3, avatar_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [profile.google_id, profile.name, profile.avatar_url, u.id]
    );
    const row = updated.rows[0];
    return {
      id: row.id,
      name: row.name,
      email: row.email,
      avatar_url: row.avatar_url,
      phone: row.phone,
      role_id: row.role_id,
      role_name: u.role_name,
    };
  }

  // Default role = customer (id = 1)
  const customerRole = await query<Role>(
    `SELECT id, name FROM roles WHERE name = 'customer' LIMIT 1`
  );
  const roleId = customerRole.rows[0]?.id || 1;

  const inserted = await query<User>(
    `INSERT INTO users (google_id, name, email, avatar_url, role_id, is_active)
     VALUES ($1, $2, $3, $4, $5, TRUE)
     RETURNING *`,
    [profile.google_id, profile.name, profile.email, profile.avatar_url, roleId]
  );

  const newUser = inserted.rows[0];
  return {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    avatar_url: newUser.avatar_url,
    phone: newUser.phone,
    role_id: newUser.role_id,
    role_name: 'customer',
  };
}

export async function getUserByEmailOrId(identifier: {
  id?: number;
  email?: string;
}): Promise<SessionUser | null> {
  const res = identifier.id
    ? await query<User>(
        `SELECT u.*, r.name AS role_name
         FROM users u
         JOIN roles r ON r.id = u.role_id
         WHERE u.id = $1 AND u.is_active = TRUE
         LIMIT 1`,
        [identifier.id]
      )
    : await query<User>(
        `SELECT u.*, r.name AS role_name
         FROM users u
         JOIN roles r ON r.id = u.role_id
         WHERE LOWER(u.email) = LOWER($1) AND u.is_active = TRUE
         LIMIT 1`,
        [identifier.email]
      );

  if (res.rows.length === 0) return null;
  const u = res.rows[0];
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    avatar_url: u.avatar_url,
    phone: u.phone,
    role_id: u.role_id,
    role_name: u.role_name,
  };
}

export async function getAllRoles(): Promise<Role[]> {
  const res = await query<Role>(`SELECT * FROM roles ORDER BY id ASC`);
  return res.rows;
}

export async function getAllUsers(search?: string, roleFilter?: string): Promise<User[]> {
  const params: unknown[] = [];
  const conditions: string[] = [];

  if (search && search.trim()) {
    params.push(`%${search.trim()}%`);
    conditions.push(`(u.name ILIKE $${params.length} OR u.email ILIKE $${params.length})`);
  }

  if (roleFilter && roleFilter !== 'all') {
    params.push(roleFilter);
    conditions.push(`r.name = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const res = await query<User>(
    `SELECT u.*, r.name AS role_name
     FROM users u
     JOIN roles r ON r.id = u.role_id
     ${whereClause}
     ORDER BY u.id ASC`,
    params
  );
  return res.rows;
}

export async function changeUserRole(params: {
  targetUserId: number;
  newRoleId: number;
  changedByUserId: number;
  reason?: string;
}): Promise<User> {
  return withTransaction(async (client) => {
    const userRes = await client.query<User>(
      `SELECT * FROM users WHERE id = $1 FOR UPDATE`,
      [params.targetUserId]
    );
    if (userRes.rows.length === 0) {
      throw new Error('Pengguna tidak ditemukan.');
    }

    const oldUser = userRes.rows[0];
    if (oldUser.role_id === params.newRoleId) {
      throw new Error('Role baru sama dengan role pengguna saat ini.');
    }

    await client.query(
      `UPDATE users
       SET role_id = $1, updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [params.newRoleId, params.targetUserId]
    );

    await client.query(
      `INSERT INTO role_change_logs (user_id, changed_by, old_role_id, new_role_id, reason)
       VALUES ($1, $2, $3, $4, $5)`,
      [
        params.targetUserId,
        params.changedByUserId,
        oldUser.role_id,
        params.newRoleId,
        params.reason || 'Perubahan hak akses oleh Superadmin',
      ]
    );

    const updated = await client.query<User>(
      `SELECT u.*, r.name AS role_name
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE u.id = $1`,
      [params.targetUserId]
    );

    return updated.rows[0];
  });
}

export async function toggleUserActiveStatus(
  targetUserId: number,
  isActive: boolean
): Promise<User> {
  const res = await query<User>(
    `UPDATE users
     SET is_active = $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2
     RETURNING *`,
    [isActive, targetUserId]
  );
  if (res.rows.length === 0) {
    throw new Error('Pengguna tidak ditemukan.');
  }
  return res.rows[0];
}

export async function getRoleChangeLogs(): Promise<RoleChangeLog[]> {
  const res = await query<RoleChangeLog>(
    `SELECT
       rcl.id,
       rcl.user_id,
       u.name AS user_name,
       u.email AS user_email,
       rcl.changed_by,
       admin_u.name AS changed_by_name,
       rcl.old_role_id,
       old_r.name AS old_role_name,
       rcl.new_role_id,
       new_r.name AS new_role_name,
       rcl.reason,
       rcl.created_at
     FROM role_change_logs rcl
     JOIN users u ON u.id = rcl.user_id
     LEFT JOIN users admin_u ON admin_u.id = rcl.changed_by
     JOIN roles old_r ON old_r.id = rcl.old_role_id
     JOIN roles new_r ON new_r.id = rcl.new_role_id
     ORDER BY rcl.created_at DESC`
  );
  return res.rows;
}
