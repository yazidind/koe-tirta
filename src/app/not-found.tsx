/**
 * Modul Integrasi: Error Handling Ramah (Kelompok 2)
 * AI Prompt: "Buatkan halaman not-found.tsx Next.js dengan pesan 404 yang ramah dan navigasi kembali ke katalog atau beranda KoeTirta."
 */

import React from 'react';
import Link from 'next/link';
import { Coffee, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-stone-200 shadow-lg p-10 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-stone-100 text-amber-700 flex items-center justify-center mx-auto">
          <Coffee className="w-8 h-8" />
        </div>
        <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold uppercase tracking-wider">
          404 — Halaman Tidak Ditemukan
        </span>
        <h1 className="text-2xl font-extrabold text-stone-900">
          Halaman yang Anda Cari Tidak Tersedia
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed">
          Tautan mungkin sudah berubah atau halaman telah dipindahkan. Silakan kembali ke
          katalog kopi KoeTirta.
        </p>
        <div className="pt-2">
          <Link
            href="/katalog"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Katalog Kopi
          </Link>
        </div>
      </div>
    </div>
  );
}
