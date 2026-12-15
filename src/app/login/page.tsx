'use client';

import React, { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Coffee, AlertCircle, KeyRound, ShieldCheck } from 'lucide-react';

function LoginContent() {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get('error');
  const detailParam = searchParams.get('detail');
  const redirectParam = searchParams.get('redirect') || '/katalog';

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
            Sistem Pemesanan Kopi & Pengambilan di Gerai
          </p>
        </div>

        <div className="p-8 space-y-6">
          {/* OAuth Warning / Error Banner */}
          {errorParam === 'google_not_configured' && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-sm">
                <KeyRound className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Kredensial Google OAuth Belum Dikonfigurasi</span>
              </div>
              <p className="leading-relaxed">
                Silakan isi <code className="font-mono font-bold">GOOGLE_CLIENT_ID</code> dan{' '}
                <code className="font-mono font-bold">GOOGLE_CLIENT_SECRET</code> pada file{' '}
                <code className="font-mono font-bold">.env.local</code>, lalu jalankan ulang
                server untuk mengaktifkan login Google.
              </p>
            </div>
          )}

          {errorParam && errorParam !== 'google_not_configured' && (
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

          <div className="text-center space-y-2">
            <p className="text-sm text-stone-600 leading-relaxed">
              Gunakan akun Google anda untuk masuk.
            </p>
          </div>

          {/* Tombol Login Google OAuth 2.0 */}
          <div>
            <a
              href={`/api/auth/google?redirect=${encodeURIComponent(redirectParam)}`}
              className="w-full py-3.5 px-5 rounded-xl bg-white hover:bg-stone-50 text-stone-900 font-bold text-sm border-2 border-stone-300 hover:border-amber-500 shadow-xs flex items-center justify-center gap-3 transition"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                />
              </svg>
              <span>Masuk dengan Google</span>
            </a>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-50 border border-stone-200/80 flex items-center gap-2.5 text-xs text-stone-600">
            <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
            <span>
              Enjoy for you coffee.
            </span>
          </div>

          <div className="text-center pt-2">
            <Link
              href="/katalog"
              className="text-xs font-semibold text-amber-800 hover:underline"
            >
              ← Kembali ke Katalog Kopi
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
        <div className="min-h-[70vh] flex items-center justify-center text-sm text-stone-500">
          Memuat halaman autentikasi...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
