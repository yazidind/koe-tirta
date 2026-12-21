/**
 * Modul: Autentikasi & Manajemen Role (Muhammad Arya S)
 * AI Prompt: "Buatkan route handler callback Google OAuth 2.0 untuk menukar kode otorisasi menjadi profil user, registrasi/login otomatis ke tabel users PostgreSQL, dan menyimpan session cookie terenkripsi."
 */

import { NextRequest, NextResponse } from 'next/server';
import {
  encodeSession,
  exchangeGoogleCodeForUser,
  SESSION_COOKIE_NAME,
} from '@/backend/lib/auth';
import { findOrCreateGoogleUser } from '@/backend/services/auth.service';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const rawState = request.nextUrl.searchParams.get('state') || '/katalog';
  const state =
    rawState.startsWith('/') && !rawState.startsWith('//') ? rawState : '/katalog';
  const error = request.nextUrl.searchParams.get('error');
  const origin = request.nextUrl.origin;

  if (error || !code) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('error', error || 'oauth_cancelled');
    return NextResponse.redirect(loginUrl);
  }

  try {
    const googleProfile = await exchangeGoogleCodeForUser(code, origin);
    const sessionUser = await findOrCreateGoogleUser(googleProfile);
    const token = encodeSession(sessionUser);

    let targetPath = state;
    if (state === '/' || state === '/login' || state === '/katalog') {
      if (sessionUser.role_name === 'superadmin') {
        targetPath = '/superadmin/users';
      } else if (sessionUser.role_name === 'admin') {
        targetPath = '/admin';
      } else {
        targetPath = '/katalog';
      }
    }

    const response = NextResponse.redirect(new URL(targetPath, request.url));
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 7, // 7 hari
    });

    return response;
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('error', 'oauth_failed');
    if (err instanceof Error) {
      loginUrl.searchParams.set('detail', err.message);
    }
    return NextResponse.redirect(loginUrl);
  }
}
