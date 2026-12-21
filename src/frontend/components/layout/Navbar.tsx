'use client';

/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan komponen navigasi utama Navbar.tsx responsif dengan tautan menu publik, badge keranjang belanja, status sesi login, dan menu admin/superadmin sesuai role."
 */

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Coffee,
  ShoppingBag,
  User as UserIcon,
  LogOut,
  ShieldCheck,
  LayoutDashboard,
  ClipboardList,
  Menu,
  X,
} from 'lucide-react';
import { SessionUser } from '@/shared/types/user';
import { RoleBadge } from '@/frontend/components/ui/StatusBadge';
import { useCart } from '@/frontend/components/ui/CartContext';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { totalItems } = useCart();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session')
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success) {
          setUser(json.data?.user || null);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingUser(false);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  const handleLogout = async () => {
    await fetch('/api/auth/session', { method: 'DELETE' });
    setUser(null);
    setMobileMenuOpen(false);
    router.push('/login');
    router.refresh();
  };

  const isActive = (path: string) =>
    path === '/' ? pathname === '/' : pathname.startsWith(path);

  const isStaff =
    user?.role_name === 'admin' || user?.role_name === 'superadmin';

  return (
    <header className="sticky top-0 z-40 bg-stone-950/90 backdrop-blur-lg text-stone-100 border-b border-stone-800/80 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl bg-amber-600 flex items-center justify-center text-white shadow-md group-hover:bg-amber-500 group-hover:scale-110 group-hover:rotate-6 group-hover:shadow-amber-500/30 transition-all duration-300">
            <Coffee className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-white block leading-none group-hover:text-amber-200 transition-colors">
              Koe<span className="text-amber-400">Tirta</span>
            </span>
            <span className="text-[11px] text-stone-400 tracking-wider uppercase">
              Artisan Coffee & Roastery
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1.5">
          <Link
            href="/"
            className={`relative px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 ${
              isActive('/')
                ? 'bg-amber-600/20 text-amber-400 shadow-inner ring-1 ring-amber-500/30'
                : 'text-stone-300 hover:text-white hover:bg-stone-800/70'
            }`}
          >
            Beranda
          </Link>
          <Link
            href="/katalog"
            className={`relative px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 ${
              isActive('/katalog') || isActive('/produk')
                ? 'bg-amber-600/20 text-amber-400 shadow-inner ring-1 ring-amber-500/30'
                : 'text-stone-300 hover:text-white hover:bg-stone-800/70'
            }`}
          >
            Katalog Kopi
          </Link>

          {user && !isStaff && (
            <Link
              href="/pesanan"
              className={`relative px-3.5 py-2 rounded-xl text-sm font-medium flex items-center gap-1.5 transition-all duration-200 hover:-translate-y-0.5 ${
                isActive('/pesanan')
                  ? 'bg-amber-600/20 text-amber-400 shadow-inner ring-1 ring-amber-500/30'
                  : 'text-stone-300 hover:text-white hover:bg-stone-800/70'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              Pesanan Saya
            </Link>
          )}

          {(user?.role_name === 'admin' || user?.role_name === 'superadmin') && (
            <Link
              href="/admin"
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all duration-200 hover:-translate-y-0.5 ${
                isActive('/admin')
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30'
                  : 'text-amber-300 hover:bg-stone-800 hover:text-amber-200'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Panel Admin
            </Link>
          )}

          {user?.role_name === 'superadmin' && (
            <Link
              href="/superadmin/users"
              className={`px-3.5 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 transition-all duration-200 hover:-translate-y-0.5 ${
                isActive('/superadmin')
                  ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
                  : 'text-rose-300 hover:bg-stone-800 hover:text-rose-200'
              }`}
            >
              <ShieldCheck className="w-4 h-4" />
              Superadmin
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Cart Button — hanya ditampilkan jika sudah login sebagai pelanggan */}
          {user && !isStaff && (
            <Link
              href="/checkout"
              className="group relative inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-stone-800/90 hover:bg-stone-700 text-stone-100 text-sm font-medium transition-all duration-200 border border-stone-700 hover:border-amber-500/50 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-500/10"
            >
              <ShoppingBag className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
              <span className="hidden sm:inline">Checkout</span>
              {totalItems > 0 && (
                <span className="px-2 py-0.5 text-xs font-extrabold rounded-full bg-amber-500 text-stone-950 animate-pulse-soft">
                  {totalItems}
                </span>
              )}
            </Link>
          )}

          {/* User Profile / Login */}
          {user ? (
            <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-stone-800">
              <div className="text-right">
                <div className="text-xs font-semibold text-white leading-tight truncate max-w-[140px]">
                  {user.name}
                </div>
                <div className="mt-0.5">
                  <RoleBadge role={user.role_name} />
                </div>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Keluar"
                className="p-2 rounded-xl bg-stone-800 hover:bg-red-900/70 text-stone-300 hover:text-red-200 hover:-translate-y-0.5 transition-all"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-600/30"
            >
              <UserIcon className="w-4 h-4" />
              <span>Masuk</span>
            </Link>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg text-stone-300 hover:bg-stone-800"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-stone-900 border-b border-stone-800 px-4 pt-2 pb-4 space-y-1.5 animate-page-enter">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-stone-200 hover:bg-stone-800"
          >
            Beranda
          </Link>
          <Link
            href="/katalog"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-stone-200 hover:bg-stone-800"
          >
            Katalog Kopi
          </Link>
          {user && !isStaff && (
            <Link
              href="/pesanan"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-stone-200 hover:bg-stone-800"
            >
              Pesanan Saya
            </Link>
          )}
          {(user?.role_name === 'admin' || user?.role_name === 'superadmin') && (
            <Link
              href="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-amber-400 hover:bg-stone-800"
            >
              Panel Admin
            </Link>
          )}
          {user?.role_name === 'superadmin' && (
            <Link
              href="/superadmin/users"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-rose-400 hover:bg-stone-800"
            >
              Panel Superadmin
            </Link>
          )}
          {user && (
            <div className="pt-2 mt-2 border-t border-stone-800 flex items-center justify-between px-3">
              <div>
                <p className="text-sm font-semibold text-white">{user.name}</p>
                <p className="text-xs text-stone-400">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-red-900/50 text-red-200 text-xs font-semibold"
              >
                Keluar
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
