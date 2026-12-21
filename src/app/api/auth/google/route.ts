/**
 * Modul: Autentikasi & Manajemen Role (Muhammad Arya S)
 * AI Prompt: "Buatkan route handler GET /api/auth/google untuk mengarahkan pengguna ke halaman otorisasi Google OAuth 2.0 menggunakan konfigurasi environment."
 */

import { NextRequest, NextResponse } from 'next/server';
import { getGoogleOAuthUrl, isGoogleOAuthConfigured } from '@/backend/lib/auth';

export async function GET(request: NextRequest) {
  const redirectParam = request.nextUrl.searchParams.get('redirect') || '/katalog';
  const redirectAfter =
    redirectParam.startsWith('/') && !redirectParam.startsWith('//')
      ? redirectParam
      : '/katalog';
  const origin = request.nextUrl.origin;

  if (!isGoogleOAuthConfigured()) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('error', 'google_not_configured');
    loginUrl.searchParams.set('redirect', redirectAfter);
    return NextResponse.redirect(loginUrl);
  }

  const googleUrl = getGoogleOAuthUrl(redirectAfter, origin);
  return NextResponse.redirect(googleUrl);
}
