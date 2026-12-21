'use client';

/**
 * Modul Integrasi: Error Handling Ramah (Kelompok 2)
 * AI Prompt: "Buatkan halaman error boundary Next.js src/app/error.tsx yang menampilkan pesan ramah kepada pengguna tanpa mengekspos stack trace atau detail query SQL, serta mencatat error di log."
 */

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RotateCcw, Home } from 'lucide-react';

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled application error:', error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-stone-200 shadow-lg p-10 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-8 h-8" />
        </div>
        <h1 className="text-2xl font-extrabold text-stone-900">
          Terjadi Kendala Sementara pada Sistem
        </h1>
        <p className="text-sm text-stone-600 leading-relaxed">
          Maaf, permintaan Anda belum dapat diproses saat ini. Detail teknis telah dicatat di
          log server kami untuk penanganan lebih lanjut. Silakan coba muat ulang halaman atau
          kembali ke beranda.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Coba Lagi
          </button>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-bold text-sm transition"
          >
            <Home className="w-4 h-4" />
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
