/**
 * Modul: Checkout & Pembayaran (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan halaman dashboard ringkasan admin (A1) yang menampilkan metrik jumlah pesanan, pembayaran menunggu verifikasi, total pendapatan, dan tautan cepat pengelolaan."
 */

import React, { Suspense } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  ShoppingBag,
  CreditCard,
  Coffee,
  AlertTriangle,
  ArrowRight,
  Lock,
} from 'lucide-react';
import { getSessionUser } from '@/backend/lib/auth';
import { getAdminDashboardSummary } from '@/backend/services/order.service';
import { formatDate, formatRupiah } from '@/frontend/lib/format';
import { OrderStatusBadge } from '@/frontend/components/ui/StatusBadge';
import { AdminNav } from '@/frontend/components/layout/AdminNav';

async function AdminDashboardContent() {
  const user = await getSessionUser();

  if (!user || (user.role_name !== 'admin' && user.role_name !== 'superadmin')) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-stone-200 p-10 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <Lock className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Akses Khusus Admin & Superadmin
          </h1>
          <p className="text-sm text-stone-600">
            Silakan masuk menggunakan akun ber-role <strong>admin</strong> atau{' '}
            <strong>superadmin</strong> untuk mengakses Panel Operasional KoeTirta.
          </p>
          <Link
            href="/login?redirect=/admin"
            className="inline-block px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition"
          >
            Login sebagai Admin
          </Link>
        </div>
      </div>
    );
  }

  const summary = await getAdminDashboardSummary();

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Ringkasan Operasional Toko (Halaman A1)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
              Dashboard Admin KoeTirta
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/admin/pembayaran"
              className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition"
            >
              Verifikasi Pembayaran ({summary.pendingPayments})
            </Link>
            <Link
              href="/admin/pesanan"
              className="px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition"
            >
              Kelola Pesanan
            </Link>
          </div>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="hover-card-lift bg-white rounded-2xl border border-stone-200 hover:border-emerald-300 p-5 shadow-2xs">
            <div className="flex items-center justify-between text-stone-500 text-xs font-bold uppercase">
              <span>Pendapatan Terverifikasi</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-stone-900">
              {formatRupiah(summary.totalRevenue)}
            </p>
          </div>

          <div className="hover-card-lift bg-white rounded-2xl border border-stone-200 hover:border-amber-300 p-5 shadow-2xs">
            <div className="flex items-center justify-between text-stone-500 text-xs font-bold uppercase">
              <span>Total Pesanan</span>
              <ShoppingBag className="w-4 h-4 text-amber-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-stone-900">
              {summary.totalOrders} Transaksi
            </p>
          </div>

          <div className="hover-card-lift bg-white rounded-2xl border border-stone-200 hover:border-blue-300 p-5 shadow-2xs">
            <div className="flex items-center justify-between text-stone-500 text-xs font-bold uppercase">
              <span>Menunggu Verifikasi Bayar</span>
              <CreditCard className="w-4 h-4 text-blue-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-blue-700">
              {summary.pendingPayments} Bukti
            </p>
          </div>

          <div className="hover-card-lift bg-white rounded-2xl border border-stone-200 hover:border-amber-300 p-5 shadow-2xs">
            <div className="flex items-center justify-between text-stone-500 text-xs font-bold uppercase">
              <span>Menu Produk Aktif</span>
              <Coffee className="w-4 h-4 text-amber-700" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-stone-900">
              {summary.activeProducts} Produk
            </p>
          </div>

          <div className="hover-card-lift bg-white rounded-2xl border border-stone-200 hover:border-rose-300 p-5 shadow-2xs">
            <div className="flex items-center justify-between text-stone-500 text-xs font-bold uppercase">
              <span>Stok Varian Menipis (≤5)</span>
              <AlertTriangle className="w-4 h-4 text-rose-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-rose-700">
              {summary.lowStockVariants} Varian
            </p>
          </div>
        </div>

        {/* Recent Orders Table */}
        <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-2xs">
          <div className="p-6 border-b border-stone-100 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-lg text-stone-900">
                Pesanan Terbaru Masuk
              </h2>
              <p className="text-xs text-stone-500">
                Daftar 6 transaksi terakhir dari pelanggan KoeTirta
              </p>
            </div>
            <Link
              href="/admin/pesanan"
              className="inline-flex items-center gap-1 text-xs font-bold text-amber-800 hover:underline"
            >
              <span>Semua Pesanan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            {summary.recentOrders.length === 0 ? (
              <div className="p-12 text-center text-sm text-stone-500">
                Belum ada pesanan yang masuk.
              </div>
            ) : (
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 text-stone-600 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3.5">No. Pesanan</th>
                    <th className="px-6 py-3.5">Pelanggan</th>
                    <th className="px-6 py-3.5">Pickup</th>
                    <th className="px-6 py-3.5">Total</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">Waktu</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {summary.recentOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-stone-50/80">
                      <td className="px-6 py-4 font-mono font-bold text-stone-900">
                        #{ord.order_number}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-stone-900">
                          {ord.customer_name}
                        </div>
                        <div className="text-xs text-stone-500">
                          {ord.customer_phone}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold text-stone-700">
                        {ord.pickup_time || 'Segera'}
                      </td>
                      <td className="px-6 py-4 font-bold text-amber-900">
                        {formatRupiah(ord.total_amount)}
                      </td>
                      <td className="px-6 py-4">
                        <OrderStatusBadge status={ord.status} />
                      </td>
                      <td className="px-6 py-4 text-xs text-stone-500">
                        {formatDate(ord.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-stone-500 text-sm">
          Memuat Dashboard Admin...
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}
