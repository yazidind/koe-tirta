/**
 * Modul: Varian, Stok & Pesanan (Yazid Indra Sangun)
 * AI Prompt: "Buatkan halaman detail pesanan pelanggan (U7) berisi stepper status pesanan, rincian item varian, jadwal pengambilan, dan fitur pembatalan pesanan sebelum dibayar."
 */

import React, { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  CreditCard,
  MapPin,
  Clock,
  Phone,
  User,
  CheckCircle2,
} from 'lucide-react';
import { getOrderByOrderNumber } from '@/backend/services/order.service';
import {
  formatDate,
  formatRupiah,
  getOrderStatusLabel,
} from '@/frontend/lib/format';
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from '@/frontend/components/ui/StatusBadge';
import { OrderStatusStepper } from '@/frontend/components/orders/OrderStatusStepper';

async function OrderDetailContent({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const order = await getOrderByOrderNumber(orderNumber);

  if (!order) {
    notFound();
  }

  const statusInfo = getOrderStatusLabel(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/pesanan"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-amber-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Pesanan</span>
        </Link>
        <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
          Detail Pesanan (Halaman U7)
        </span>
      </div>

      {/* Main Status Card */}
      <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-100 pb-5">
          <div>
            <span className="text-xs text-stone-500 block">Nomor Pesanan</span>
            <h1 className="text-2xl font-mono font-extrabold text-stone-900">
              #{order.order_number}
            </h1>
            <span className="text-xs text-stone-500">
              Dibuat pada {formatDate(order.created_at)}
            </span>
          </div>
          <div className="flex flex-col sm:items-end gap-2">
            <OrderStatusBadge status={order.status} />
            {order.status === 'pending_payment' && (
              <Link
                href={`/pesanan/${order.order_number}/pembayaran`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-xs transition"
              >
                <CreditCard className="w-3.5 h-3.5" />
                <span>Unggah Bukti Pembayaran</span>
              </Link>
            )}
          </div>
        </div>

        {/* Stepper */}
        <OrderStatusStepper status={order.status} />

        <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 text-xs sm:text-sm text-stone-700 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-amber-600 shrink-0" />
          <span>{statusInfo.description}</span>
        </div>

        {/* Info Pelanggan & Pickup */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-100">
            <div className="flex items-center gap-1.5 text-xs font-bold text-stone-500 uppercase">
              <User className="w-3.5 h-3.5 text-amber-600" />
              Pemesan
            </div>
            <p className="mt-1 font-bold text-sm text-stone-900">
              {order.customer_name}
            </p>
            <p className="text-xs text-stone-500 flex items-center gap-1 mt-0.5">
              <Phone className="w-3 h-3" /> {order.customer_phone}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-100">
            <div className="flex items-center gap-1.5 text-xs font-bold text-stone-500 uppercase">
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              Waktu Pengambilan
            </div>
            <p className="mt-1 font-bold text-sm text-stone-900">
              {order.pickup_time || 'Segera'}
            </p>
            <p className="text-xs text-stone-500 mt-0.5">Pickup di Kasir Utama</p>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-100">
            <div className="flex items-center gap-1.5 text-xs font-bold text-stone-500 uppercase">
              <MapPin className="w-3.5 h-3.5 text-amber-600" />
              Lokasi Gerai
            </div>
            <p className="mt-1 font-bold text-sm text-stone-900">
              KoeTirta Roastery
            </p>
            <p className="text-xs text-stone-500 mt-0.5">
              Jl. Tirta Nusantara No. 88
            </p>
          </div>
        </div>
      </div>

      {/* Daftar Item Kopi */}
      <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-4">
        <h2 className="font-bold text-lg text-stone-900 border-b border-stone-100 pb-3">
          Rincian Item Pesanan
        </h2>
        <div className="divide-y divide-stone-100">
          {(order.items || []).map((item) => (
            <div
              key={item.id}
              className="py-3.5 flex items-center justify-between gap-4"
            >
              <div>
                <p className="font-bold text-sm sm:text-base text-stone-900">
                  {item.product_name}
                </p>
                <p className="text-xs font-semibold text-amber-800">
                  Varian: {item.variant_name}
                </p>
                {item.notes && (
                  <p className="text-xs text-stone-500 italic">
                    Catatan: &ldquo;{item.notes}&rdquo;
                  </p>
                )}
                <p className="text-xs text-stone-500 mt-0.5">
                  {item.quantity} pack × {formatRupiah(item.price)}
                </p>
              </div>
              <div className="font-extrabold text-sm sm:text-base text-stone-900">
                {formatRupiah(item.subtotal)}
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-stone-200 flex items-center justify-between">
          <span className="font-bold text-stone-700">Total Pembayaran</span>
          <span className="text-xl font-extrabold text-amber-900">
            {formatRupiah(order.total_amount)}
          </span>
        </div>
      </div>

      {/* Informasi Pembayaran Transfer */}
      <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <h2 className="font-bold text-lg text-stone-900">
            Status & Bukti Pembayaran Transfer
          </h2>
          {order.payment && <PaymentStatusBadge status={order.payment.status} />}
        </div>

        {order.payment ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between py-1.5 border-b border-stone-100">
                <span className="text-stone-500">Bank Pengirim</span>
                <span className="font-bold text-stone-900">
                  {order.payment.bank_name}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-stone-100">
                <span className="text-stone-500">Nama Pengirim</span>
                <span className="font-bold text-stone-900">
                  {order.payment.sender_name}
                </span>
              </div>
              {order.payment.sender_account_number && (
                <div className="flex justify-between py-1.5 border-b border-stone-100">
                  <span className="text-stone-500">No. Rekening</span>
                  <span className="font-mono font-semibold text-stone-800">
                    {order.payment.sender_account_number}
                  </span>
                </div>
              )}
              <div className="flex justify-between py-1.5 border-b border-stone-100">
                <span className="text-stone-500">Nominal Ditransfer</span>
                <span className="font-bold text-amber-900">
                  {formatRupiah(order.payment.transfer_amount)}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-stone-100">
                <span className="text-stone-500">Waktu Upload</span>
                <span className="text-stone-700">
                  {formatDate(order.payment.transfer_date)}
                </span>
              </div>
              {order.payment.admin_notes && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 mt-2">
                  <span className="font-bold block">Catatan Kasir/Admin:</span>
                  {order.payment.admin_notes}
                </div>
              )}
              {order.payment.status === 'rejected' && (
                <div className="pt-2">
                  <Link
                    href={`/pesanan/${order.order_number}/pembayaran`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold"
                  >
                    Unggah Ulang Bukti Pembayaran
                  </Link>
                </div>
              )}
            </div>

            <div>
              <span className="text-xs font-bold text-stone-500 uppercase block mb-2">
                Foto Bukti Transfer:
              </span>
              <img
                src={order.payment.proof_image_url}
                alt="Bukti Pembayaran"
                className="max-h-64 rounded-2xl border border-stone-200 object-contain"
              />
            </div>
          </div>
        ) : (
          <div className="p-6 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="text-sm text-amber-950">
              <p className="font-bold">Belum Ada Bukti Pembayaran</p>
              <p className="text-xs mt-0.5">
                Silakan lakukan transfer bank sesuai total tagihan dan unggah
                bukti pembayaran Anda.
              </p>
            </div>
            <Link
              href={`/pesanan/${order.order_number}/pembayaran`}
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shrink-0"
            >
              Bayar & Upload Bukti Sekarang
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function OrderDetailPage(props: {
  params: Promise<{ orderNumber: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-16 text-center text-stone-500 text-sm">
          Memuat rincian pesanan...
        </div>
      }
    >
      <OrderDetailContent params={props.params} />
    </Suspense>
  );
}
