import crypto from 'crypto';
import { cookies } from 'next/headers';
import type { SessionUser } from '@/shared/types/user';

export const SESSION_COOKIE_NAME = 'koetirta_session';

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 7; // 7 hari

export interface GoogleProfile {
  google_id: string;
  email: string;
  name: string;
  avatar_url: string | null;
}

interface SessionPayload {
  user: SessionUser;
  exp: number;
}

function getAuthSecret(): string {
  return process.env.AUTH_SECRET?.trim() || 'koetirta-dev-session-secret-change-in-prod';
}

export function isGoogleOAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
}

export function getGoogleRedirectUri(origin?: string): string {
  const configuredRedirect = process.env.GOOGLE_REDIRECT_URI?.trim();
  if (configuredRedirect) {
    return configuredRedirect;
  }

  const baseUrl = (
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    origin ||
    'http://localhost:3000'
  ).replace(/\/$/, '');

  return `${baseUrl}/api/auth/google/callback`;
}

export function getGoogleOAuthUrl(state = '/katalog', origin?: string): string {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim() || '';
  const redirectUri = getGoogleRedirectUri(origin);

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account',
    state,
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleCodeForUser(
  code: string,
  origin?: string
): Promise<GoogleProfile> {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

  if (!clientId || !clientSecret) {
    throw new Error('Kredensial Google OAuth belum dikonfigurasi.');
  }

  const redirectUri = getGoogleRedirectUri(origin);

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }).toString(),
  });

  const tokenData = (await tokenRes.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };

  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(
      tokenData.error_description ||
        tokenData.error ||
        'Gagal menukar authorization code dengan token Google.'
    );
  }

  const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
    },
  });

  const userInfo = (await userInfoRes.json()) as {
    id?: string;
    email?: string;
    name?: string;
    picture?: string;
    error?: { message?: string };
  };

  if (!userInfoRes.ok || !userInfo.id || !userInfo.email) {
    throw new Error(
      userInfo.error?.message || 'Gagal mengambil profil pengguna dari Google.'
    );
  }

  return {
    google_id: userInfo.id,
    email: userInfo.email,
    name: userInfo.name || userInfo.email.split('@')[0],
    avatar_url: userInfo.picture || null,
  };
}

export function encodeSession(user: SessionUser): string {
  const payload: SessionPayload = {
    user,
    exp: Date.now() + SESSION_DURATION_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', getAuthSecret())
    .update(encodedPayload)
    .digest('base64url');

  return `${encodedPayload}.${signature}`;
}

export function decodeSession(token: string): SessionUser | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;

    const [encodedPayload, providedSignature] = parts;
    const expectedSignature = crypto
      .createHmac('sha256', getAuthSecret())
      .update(encodedPayload)
      .digest('base64url');

    const providedBuf = Buffer.from(providedSignature);
    const expectedBuf = Buffer.from(expectedSignature);

    if (
      providedBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(providedBuf, expectedBuf)
    ) {
      return null;
    }

    const decoded = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf-8')
    ) as SessionPayload;

    if (!decoded?.user || typeof decoded.exp !== 'number' || decoded.exp <= Date.now()) {
      return null;
    }

    return decoded.user;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return decodeSession(token);
}
