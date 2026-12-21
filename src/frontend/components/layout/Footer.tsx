/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan komponen Footer.tsx KoeTirta berisi informasi lokasi pengambilan, jam operasional, rekening transfer, dan tautan cepat."
 */

import React from 'react';
import Link from 'next/link';
import { Coffee, MapPin, Clock, Phone, CreditCard } from 'lucide-react';
import { BANK_ACCOUNTS } from '@/frontend/lib/format';

const COPYRIGHT_YEAR = 2026;

export function Footer() {
  return (
    <footer className="bg-stone-950 text-stone-400 border-t border-stone-800 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-amber-600 flex items-center justify-center text-white">
                <Coffee className="w-5 h-5" />
              </div>
              <span className="font-bold text-lg text-white">
                Koe<span className="text-amber-400">Tirta</span>
              </span>
            </div>
            <p className="text-sm text-stone-400 leading-relaxed">
              Sistem pemesanan kopi berbasis web untuk melihat katalog, memilih
              varian kopi, melakukan checkout, membayar melalui transfer bank,
              dan mengambil pesanan langsung di lokasi KoeTirta tanpa antre.
            </p>
          </div>

          {/* Pickup Location */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
              Lokasi Pengambilan (Pickup)
            </h3>
            <div className="flex items-start gap-2 text-sm">
              <MapPin className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
              <span>
                Jl. Tirta Nusantara No. 88, Kawasan Kampus & Kreatif, Surabaya,
                Jawa Timur
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Setiap Hari: 07.30 – 22.00 WIB</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Phone className="w-4 h-4 text-amber-400 shrink-0" />
              <span>+62 812-3456-7890 (Pickup Bar)</span>
            </div>
          </div>

          {/* Rekening Pembayaran */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-1.5">
              <CreditCard className="w-4 h-4 text-amber-400" />
              Rekening Transfer Resmi
            </h3>
            <ul className="space-y-2 text-xs">
              {BANK_ACCOUNTS.map((b) => (
                <li
                  key={b.bank}
                  className="p-2 rounded-lg bg-stone-900 border border-stone-800"
                >
                  <span className="font-bold text-amber-400">{b.bank}</span> —{' '}
                  <span className="font-mono text-stone-200">{b.accountNumber}</span>
                  <div className="text-stone-400">a.n. {b.accountHolder}</div>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigasi & Tim Pengembang */}
          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
              Kelompok 2 — KoeTirta
            </h3>
            <ul className="text-xs space-y-1.5 text-stone-300">
              <li>• Muhammad Arya S (Autentikasi & Role)</li>
              <li>• Daeven Natan S M (Manajemen Katalog)</li>
              <li>• Yazid Indra Sangun (Varian, Stok & Pesanan)</li>
              <li>• Alfredo Budi Dwi S (Checkout & Pembayaran)</li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-3 text-xs">
              <Link href="/katalog" className="text-amber-400 hover:underline">
                Katalog
              </Link>
              <Link href="/checkout" className="text-amber-400 hover:underline">
                Checkout
              </Link>
              <Link href="/pesanan" className="text-amber-400 hover:underline">
                Cek Pesanan
              </Link>
              <Link href="/login" className="text-amber-400 hover:underline">
                Login
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-stone-800/80 text-center text-xs text-stone-500">
          © {COPYRIGHT_YEAR} KoeTirta Coffee Ordering System — Kelompok 2. Powered by Next.js & Neon PostgreSQL.
        </div>
      </div>
    </footer>
  );
}
