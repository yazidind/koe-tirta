/**
 * Modul: Varian, Stok & Pesanan (Yazid Indra Sangun)
 * AI Prompt: "Buatkan halaman daftar pesanan saya untuk pelanggan (U6) yang menampilkan riwayat transaksi pengguna dari tabel orders PostgreSQL beserta badge status."
 */

import React, { Suspense } from 'react';
import Link from 'next/link';
import {
  ClipboardList,
  Clock,
  ArrowRight,
  CreditCard,
  Coffee,
  LogIn,
} from 'lucide-react';
import { getSessionUser } from '@/backend/lib/auth';
import { getOrdersByUserId } from '@/backend/services/order.service';
import { formatDate, formatRupiah } from '@/frontend/lib/format';
import { OrderStatusBadge } from '@/frontend/components/ui/StatusBadge';

async function CustomerOrdersContent() {
  const user = await getSessionUser();

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-stone-200 p-10 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <LogIn className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Masuk untuk Melihat Riwayat Pesanan
          </h1>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Silakan masuk menggunakan akun Google Anda untuk memantau status
            racikan kopi dan bukti pembayaran Anda.
          </p>
          <Link
            href="/login?redirect=/pesanan"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition"
          >
            <span>Masuk Sekarang</span>
          </Link>
        </div>
      </div>
    );
  }

  if (user.role_name === 'admin' || user.role_name === 'superadmin') {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-stone-200 p-10 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <ClipboardList className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Halaman Ini Khusus Pelanggan
          </h1>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Anda masuk sebagai <strong className="uppercase">{user.role_name}</strong>.
            Untuk mengelola seluruh pesanan pelanggan, silakan gunakan halaman
            Kelola Pesanan di Panel Admin.
          </p>
          <Link
            href="/admin/pesanan"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition"
          >
            <span>Buka Kelola Pesanan Admin (A7)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const orders = await getOrdersByUserId(user.id);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Daftar Transaksi Pelanggan (Halaman U6)
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Pesanan Saya ({orders.length})
          </h1>
        </div>
        <Link
          href="/katalog"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-amber-700 text-white text-xs font-bold transition"
        >
          <Coffee className="w-4 h-4" />
          <span>+ Pesan Kopi Lagi</span>
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center space-y-3">
          <ClipboardList className="w-12 h-12 text-stone-400 mx-auto" />
          <h3 className="text-lg font-bold text-stone-800">
            Belum Ada Riwayat Pesanan
          </h3>
          <p className="text-sm text-stone-500">
            Anda belum memiliki transaksi pemesanan kopi. Yuk mulai pesan dari
            katalog KoeTirta!
          </p>
          <Link
            href="/katalog"
            className="inline-block px-5 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-bold"
          >
            Jelajahi Katalog
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-2xl border border-stone-200 p-6 shadow-2xs hover:border-amber-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono font-extrabold text-base text-stone-900">
                    #{order.order_number}
                  </span>
                  <OrderStatusBadge status={order.status} />
                </div>
                <div className="text-xs text-stone-500 flex flex-wrap items-center gap-3">
                  <span>Dipesan: {formatDate(order.created_at)}</span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 font-medium text-stone-700">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    Pickup: {order.pickup_time || 'Segera'}
                  </span>
                  <span>•</span>
                  <span>{order.item_count || 1} Jenis Varian</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between sm:justify-end gap-4 pt-3 sm:pt-0 border-t sm:border-t-0 border-stone-100">
                <div className="text-left sm:text-right">
                  <span className="text-[11px] uppercase tracking-wider text-stone-400 block">
                    Total Tagihan
                  </span>
                  <span className="text-lg font-extrabold text-amber-900">
                    {formatRupiah(order.total_amount)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {order.status === 'pending_payment' && (
                    <Link
                      href={`/pesanan/${order.order_number}/pembayaran`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Bayar Sekarang</span>
                    </Link>
                  )}

                  <Link
                    href={`/pesanan/${order.order_number}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition"
                  >
                    <span>Detail</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CustomerOrdersPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto px-4 py-16 text-center text-stone-500 text-sm">
          Memuat daftar pesanan Anda...
        </div>
      }
    >
      <CustomerOrdersContent />
    </Suspense>
  );
}
