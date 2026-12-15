import { cookies } from 'next/headers';
import crypto from 'crypto';
import { SessionUser, User } from '@/shared/types/user';
import { query } from '@/backend/lib/db';

export const SESSION_COOKIE_NAME = 'koetirta_session';
const SECRET = process.env.AUTH_SECRET || 'koetirta-super-secret-session-key-2026';

function cleanEnv(val?: string): string {
  if (!val) return '';
  return val.trim().replace(/^["']|["']$/g, '');
}

function getGoogleCredentials(origin?: string) {
  const clientId = cleanEnv(process.env.GOOGLE_CLIENT_ID);
  let clientSecret = cleanEnv(process.env.GOOGLE_CLIENT_SECRET);

  // Antisipasi typo saat mengganti placeholder "ISI_..." yang menyisakan huruf "I" di depan "GOCSPX-"
  if (clientSecret.startsWith('IGOCSPX-')) {
    clientSecret = clientSecret.replace(/^IGOCSPX-/, 'GOCSPX-');
  }

  const baseOrigin =
    origin || cleanEnv(process.env.NEXT_PUBLIC_APP_URL) || 'http://localhost:3000';
  const redirectUri =
    cleanEnv(process.env.GOOGLE_REDIRECT_URI) ||
    `${baseOrigin}/api/auth/google/callback`;

  return { clientId, clientSecret, redirectUri };
}

function signPayload(payloadBase64: string): string {
  return crypto
    .createHmac('sha256', SECRET)
    .update(payloadBase64)
    .digest('base64url');
}

export function encodeSession(user: SessionUser): string {
  const payloadBase64 = Buffer.from(JSON.stringify(user), 'utf-8').toString('base64url');
  const signature = signPayload(payloadBase64);
  return `${payloadBase64}.${signature}`;
}

export function decodeSession(token: string): SessionUser | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 2) return null;
    const [payloadBase64, signature] = parts;
    const expectedSig = signPayload(payloadBase64);
    const sigBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return null;
    }
    const json = Buffer.from(payloadBase64, 'base64url').toString('utf-8');
    return JSON.parse(json) as SessionUser;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!token) return null;
    const decoded = decodeSession(token);
    if (!decoded) return null;

    // Sinkronkan role & data terbaru langsung dari database Neon
    try {
      const res = await query<User>(
        `SELECT u.id, u.name, u.email, u.avatar_url, u.phone, u.role_id, r.name AS role_name
         FROM users u
         JOIN roles r ON r.id = u.role_id
         WHERE (u.id = $1 OR LOWER(u.email) = LOWER($2)) AND u.is_active = TRUE
         LIMIT 1`,
        [decoded.id, decoded.email]
      );
      if (res.rows.length > 0) {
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
    } catch {
      // Fallback ke data sesi cookie jika query terkendala sementara
    }

    return decoded;
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SessionUser): Promise<string> {
  const token = encodeSession(user);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  return token;
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export function isGoogleOAuthConfigured(): boolean {
  const { clientId, clientSecret } = getGoogleCredentials();
  return (
    Boolean(clientId) &&
    Boolean(clientSecret) &&
    !clientId.includes('ISI_GOOGLE_CLIENT_ID') &&
    !clientSecret.includes('ISI_GOOGLE_CLIENT_SECRET')
  );
}

export function getGoogleOAuthUrl(state = '/katalog', origin?: string): string {
  const { clientId, redirectUri } = getGoogleCredentials(origin);

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'online',
    prompt: 'select_account',
    state,
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeGoogleCodeForUser(
  code: string,
  origin?: string
): Promise<{
  google_id: string;
  email: string;
  name: string;
  avatar_url: string | null;
}> {
  const { clientId, clientSecret, redirectUri } = getGoogleCredentials(origin);

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
    cache: 'no-store',
  });

  const tokenData = await tokenRes.json();

  if (!tokenRes.ok) {
    const errDesc =
      tokenData.error_description || tokenData.error || JSON.stringify(tokenData);
    throw new Error(`Google Token Error (${tokenData.error}): ${errDesc}`);
  }

  const userRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: {
      Authorization: `Bearer ${tokenData.access_token}`,
    },
    cache: 'no-store',
  });

  if (!userRes.ok) {
    throw new Error('Gagal mengambil profil pengguna dari Google API.');
  }

  const profile = await userRes.json();
  return {
    google_id: String(profile.sub),
    email: String(profile.email).toLowerCase(),
    name: profile.name || String(profile.email).split('@')[0],
    avatar_url: profile.picture || null,
  };
}
