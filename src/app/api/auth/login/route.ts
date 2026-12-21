/**
 * Modul: Autentikasi Password Hash & Session Timeout (Muhammad Arya S)
 * AI Prompt: "Buatkan endpoint POST /api/auth/login yang memvalidasi email dan password di server, memverifikasi hash bcrypt pada tabel users dengan query berparameter, mengembalikan pesan error generik 'Email atau password salah' jika gagal, serta membuat session ID acak ber-timeout di tabel user_sessions."
 */

import { NextRequest } from 'next/server';
import { apiError, apiSuccess, apiValidationError } from '@/backend/lib/api-response';
import { createDbSession, verifyPassword } from '@/backend/lib/auth';
import { query } from '@/backend/lib/db';
import { SessionUser } from '@/shared/types/user';
import { ValidationErrors } from '@/shared/types/stage2';

interface DbLoginUser extends SessionUser {
  password_hash: string | null;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    const errors: ValidationErrors = {};
    if (!email) {
      errors.email = 'Email wajib diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Format alamat email tidak valid.';
    }
    if (!password) {
      errors.password = 'Password wajib diisi.';
    } else if (password.length < 6) {
      errors.password = 'Password minimal 6 karakter.';
    }

    if (Object.keys(errors).length > 0) {
      return apiValidationError(errors, 'Mohon lengkapi email dan password dengan benar.');
    }

    const res = await query<DbLoginUser>(
      `SELECT u.id, u.name, u.email, u.avatar_url, u.phone, u.role_id,
              r.name AS role_name, u.password_hash
       FROM users u
       JOIN roles r ON r.id = u.role_id
       WHERE LOWER(u.email) = $1 AND u.is_active = TRUE
       LIMIT 1`,
      [email]
    );

    if (res.rows.length === 0 || !res.rows[0].password_hash) {
      return apiError('Email atau password salah', 401);
    }

    const userRow = res.rows[0];
    const hash = userRow.password_hash;
    if (!hash) {
      return apiError('Email atau password salah', 401);
    }
    const isMatch = await verifyPassword(password, hash);
    if (!isMatch) {
      return apiError('Email atau password salah', 401);
    }

    const sessionUser: SessionUser = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      avatar_url: userRow.avatar_url,
      phone: userRow.phone,
      role_id: userRow.role_id,
      role_name: userRow.role_name,
    };

    await createDbSession(sessionUser);

    return apiSuccess(
      {
        user: sessionUser,
        redirect:
          sessionUser.role_name === 'superadmin'
            ? '/superadmin/users'
            : sessionUser.role_name === 'admin'
              ? '/admin'
              : '/katalog',
      },
      'Login berhasil.',
      200
    );
  } catch (err) {
    console.error('Login error:', err);
    return apiError('Terjadi kesalahan pada server saat memproses login.', 500);
  }
}
