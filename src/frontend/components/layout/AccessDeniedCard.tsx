/**
 * Modul: Proteksi Hak Akses Server & Layout RBAC (Yazid Indra Sangun)
 * AI Prompt: "Buatkan komponen tampilan AccessDeniedCard.tsx untuk menampilkan status 403 Akses Ditolak ketika pengguna dengan role yang tidak berhak membuka halaman admin atau superadmin."
 */

import React from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft, LogIn } from 'lucide-react';

interface AccessDeniedCardProps {
  requiredRole: string;
  currentRole?: string;
  targetPath?: string;
}

export function AccessDeniedCard({
  requiredRole,
  currentRole,
  targetPath = '/katalog',
}: AccessDeniedCardProps) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <div className="bg-white rounded-3xl border border-red-200 shadow-lg p-10 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-red-100 text-red-700 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <span className="inline-block px-3 py-1 rounded-full bg-red-100 text-red-800 text-xs font-extrabold tracking-wider uppercase">
            HTTP 403 — Akses Ditolak (Server-Side RBAC)
          </span>
          <h1 className="text-2xl font-extrabold text-stone-900 pt-2">
            Anda Tidak Memiliki Hak Akses ke Halaman Ini
          </h1>
        </div>
        <p className="text-sm text-stone-600 leading-relaxed">
          Halaman ini hanya dapat diakses oleh role{' '}
          <strong className="text-stone-900">{requiredRole}</strong>.
          {currentRole && (
            <>
              {' '}
              Akun Anda saat ini masuk sebagai role{' '}
              <span className="inline-block px-2 py-0.5 rounded-md bg-stone-100 border border-stone-200 font-mono text-xs font-bold text-stone-800">
                {currentRole}
              </span>
              .
            </>
          )}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href={targetPath}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Katalog
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition"
          >
            <LogIn className="w-4 h-4" />
            Ganti Akun
          </Link>
        </div>
      </div>
    </div>
  );
}
