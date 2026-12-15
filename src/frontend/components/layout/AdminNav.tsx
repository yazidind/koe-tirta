'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  FolderKanban,
  Coffee,
  CreditCard,
  ClipboardCheck,
  Users,
  History,
  Store,
} from 'lucide-react';

export function AdminNav() {
  const pathname = usePathname();

  const adminLinks = [
    { href: '/admin', label: 'Dashboard (A1)', icon: LayoutDashboard, exact: true },
    { href: '/admin/kategori', label: 'Kategori (A2)', icon: FolderKanban },
    { href: '/admin/produk', label: 'Produk & Varian (A3-A5)', icon: Coffee },
    { href: '/admin/pembayaran', label: 'Verifikasi Bayar (A6)', icon: CreditCard },
    { href: '/admin/pesanan', label: 'Kelola Pesanan (A7)', icon: ClipboardCheck },
  ];

  const superadminLinks = [
    { href: '/superadmin/users', label: 'Manajemen User (S1)', icon: Users },
    { href: '/superadmin/riwayat-role', label: 'Riwayat Role (S2)', icon: History },
  ];

  const isLinkActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <div className="bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-xs sticky top-16 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {adminLinks.map((item) => {
              const Icon = item.icon;
              const active = isLinkActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                    active
                      ? 'bg-amber-700 text-white shadow-md shadow-amber-700/25'
                      : 'text-stone-700 hover:bg-amber-50 hover:text-amber-900'
                  }`}
                >
                  <Icon className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  <span>{item.label}</span>
                </Link>
              );
            })}

            <span className="h-5 w-px bg-stone-300 mx-1 hidden sm:inline-block" />

            {superadminLinks.map((item) => {
              const Icon = item.icon;
              const active = isLinkActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
                    active
                      ? 'bg-rose-700 text-white shadow-md shadow-rose-700/25'
                      : 'text-rose-800 bg-rose-50 hover:bg-rose-100'
                  }`}
                >
                  <Icon className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <Link
            href="/katalog"
            className="group inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-stone-600 hover:text-amber-800 hover:bg-amber-50 border border-stone-200 hover:border-amber-300 transition-all duration-200 hover:-translate-y-0.5"
          >
            <Store className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
            Lihat Katalog Pelanggan
          </Link>
        </div>
      </div>
    </div>
  );
}
