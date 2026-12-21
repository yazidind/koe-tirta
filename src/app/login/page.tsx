'use client';

/**
 * Modul: Autentikasi & Manajemen Role (Muhammad Arya S)
 * AI Prompt: "Perbarui halaman login Next.js App Router (U1) dengan form login email dan password (bcrypt + session timeout) beserta penanganan pesan error generik 'Email atau password salah', pesan redirect auth_required, dan tombol Masuk dengan Google OAuth 2.0."
 */

import React, { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Coffee,
  AlertCircle,
  KeyRound,
  ShieldCheck,
  Mail,
  Lock,
  LogIn,
} from 'lucide-react';

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get('error');
  const detailParam = searchParams.get('detail');
  const redirectParam = searchParams.get('redirect') || '/katalog';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        if (json.errors) setFieldErrors(json.errors);
        setFormError(json.error || 'Email atau password salah');
        return;
      }

      const target =
        searchParams.get('redirect') || json.data?.redirect || '/katalog';
      router.push(target);
      router.refresh();
    } catch {
      setFormError('Terjadi kesalahan jaringan saat menghubungi server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-stone-950 text-white p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-amber-600 flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Coffee className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold">
            Masuk ke Koe<span className="text-amber-400">Tirta</span>
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-stone-400">
            Sistem Pemesanan Biji Kopi &amp; Manajemen Roastery
          </p>
        </div>

        <div className="p-8 space-y-5">
          {errorParam === 'auth_required' && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                <strong>Login Diperlukan:</strong> Silakan masuk terlebih dahulu untuk
                mengakses halaman yang dilindungi.
              </span>
            </div>
          )}

          {errorParam === 'google_not_configured' && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-sm">
                <KeyRound className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Kredensial Google OAuth Belum Dikonfigurasi</span>
              </div>
              <p className="leading-relaxed">
                Silakan isi <code className="font-mono font-bold">GOOGLE_CLIENT_ID</code> dan{' '}
                <code className="font-mono font-bold">GOOGLE_CLIENT_SECRET</code> pada file{' '}
                <code className="font-mono font-bold">.env</code>.
              </p>
            </div>
          )}

          {errorParam &&
            errorParam !== 'google_not_configured' &&
            errorParam !== 'auth_required' && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs space-y-1">
                <div className="flex items-center gap-2 font-bold">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Autentikasi Google Gagal ({errorParam})</span>
                </div>
                {detailParam && (
                  <p className="text-red-700 font-mono text-[11px] break-all pl-6">
                    {detailParam}
                  </p>
                )}
              </div>
            )}

          {formError && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Form Login Email & Password (Bcrypt + DB Session Timeout) */}
          <form onSubmit={handlePasswordLogin} className="space-y-4" noValidate>
            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              {fieldErrors.email && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password Anda"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              {fieldErrors.password && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 rounded-xl bg-amber-600 hover:bg-amber-500 disabled:bg-stone-300 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              {submitting ? 'Memverifikasi...' : 'Masuk dengan Email & Password'}
            </button>
          </form>

          <div className="relative flex items-center py-1">
            <div className="flex-grow border-t border-stone-200" />
            <span className="shrink mx-3 text-xs text-stone-400 font-medium">
              atau lanjutkan dengan
            </span>
            <div className="flex-grow border-t border-stone-200" />
          </div>

          {/* Tombol Login Google OAuth 2.0 */}
          <div>
            <a
              href={`/api/auth/google?redirect=${encodeURIComponent(redirectParam)}`}
              className="w-full py-3 px-5 rounded-xl bg-white hover:bg-stone-50 text-stone-900 font-bold text-sm border-2 border-stone-300 hover:border-amber-500 shadow-xs flex items-center justify-center gap-3 transition"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.615 24 12.255 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.64 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              <span>Masuk dengan Google</span>
            </a>
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-stone-400 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Password di-hash bcrypt &amp; sesi dilindungi timeout 2 jam</span>
          </div>

          <div className="pt-3 border-t border-stone-100 text-center">
            <Link
              href="/katalog"
              className="text-xs font-semibold text-amber-800 hover:underline"
            >
              ← Kembali lihat katalog tanpa login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[80vh] flex items-center justify-center text-stone-500 text-sm">
          Memuat halaman login...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
