import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <div className="max-w-xl space-y-6 rounded-2xl border border-stone-200 bg-white p-10 shadow-sm">
        <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold tracking-wide text-amber-900">
          KoeTirta Foundation
        </span>
        <h1 className="text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">
          KoeTirta — Sistem Pemesanan Kopi
        </h1>
        <p className="text-base leading-relaxed text-stone-600">
          Fondasi proyek telah siap: skema database PostgreSQL (9 tabel), utilitas
          backend, tipe data bersama, dan konfigurasi Next.js App Router pada
          direktori <code className="rounded bg-stone-100 px-1.5 py-0.5 font-mono text-sm">src/</code>.
        </p>
        <div className="pt-2">
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-amber-700"
          >
            Masuk dengan Google
          </Link>
        </div>
      </div>
    </div>
  );
}
