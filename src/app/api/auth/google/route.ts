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
