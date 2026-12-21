/**
 * Modul: Checkout & Pembayaran (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan halaman instruksi transfer bank dan unggah bukti pembayaran (U5) berdasarkan nomor pesanan dengan menampilkan total tagihan dan status verifikasi."
 */

import React, { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  CreditCard,
  Building2,
  LogIn,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { getSessionUser } from '@/backend/lib/auth';
import { getOrderByOrderNumber } from '@/backend/services/order.service';
import { BANK_ACCOUNTS, formatRupiah } from '@/frontend/lib/format';
import { PaymentUploadForm } from '@/frontend/components/forms/PaymentUploadForm';

async function PaymentPageContent({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const user = await getSessionUser();

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-stone-200 p-10 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <LogIn className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Login Diperlukan untuk Pembayaran
          </h1>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Silakan masuk menggunakan akun Google Anda terlebih dahulu untuk
            mengunggah bukti transfer pesanan #{orderNumber}.
          </p>
          <Link
            href={`/login?redirect=${encodeURIComponent(`/pesanan/${orderNumber}/pembayaran`)}`}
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
            <AlertCircle className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Halaman Pembayaran Khusus Pelanggan
          </h1>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            Anda masuk sebagai{' '}
            <strong className="uppercase">{user.role_name}</strong>. Akun Admin
            dan Superadmin tidak dapat mengunggah bukti pembayaran pelanggan.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition"
          >
            <span>Buka Panel Admin</span>
          </Link>
        </div>
      </div>
    );
  }

  const order = await getOrderByOrderNumber(orderNumber);

  if (!order || order.user_id !== user.id) {
    notFound();
  }

  const canUploadPayment =
    order.status === 'pending_payment' ||
    order.status === 'waiting_verification';

  if (!canUploadPayment) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-stone-200 p-10 text-center space-y-4 shadow-xs">
          <div
            className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto ${
              order.status === 'cancelled'
                ? 'bg-red-100 text-red-700'
                : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            {order.status === 'cancelled' ? (
              <AlertCircle className="w-7 h-7" />
            ) : (
              <CheckCircle2 className="w-7 h-7" />
            )}
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            {order.status === 'cancelled'
              ? 'Pesanan Telah Dibatalkan'
              : 'Pembayaran Sudah Diverifikasi'}
          </h1>
          <p className="text-sm text-stone-600 max-w-md mx-auto">
            {order.status === 'cancelled'
              ? `Pesanan #${order.order_number} telah dibatalkan sehingga tidak dapat dilakukan pembayaran.`
              : `Pembayaran untuk pesanan #${order.order_number} sudah diverifikasi oleh kasir/admin KoeTirta.`}
          </p>
          <Link
            href={`/pesanan/${order.order_number}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Detail Pesanan</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href={`/pesanan/${order.order_number}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-amber-700"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Detail Pesanan #{order.order_number}</span>
        </Link>
        <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
          Pembayaran Transfer Bank (Halaman U5)
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Instruksi Rekening Bank */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-stone-900 text-white rounded-3xl p-6 space-y-4 border border-stone-800">
            <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
              <CreditCard className="w-4 h-4" />
              <span>Tagihan Pesanan #{order.order_number}</span>
            </div>
            <div>
              <span className="text-xs text-stone-400 block">
                Total Nominal yang Harus Ditransfer
              </span>
              <span className="text-3xl font-extrabold text-amber-400">
                {formatRupiah(order.total_amount)}
              </span>
            </div>
            <p className="text-xs text-stone-300 leading-relaxed">
              Silakan transfer tepat sesuai nominal di atas ke salah satu
              rekening resmi KoeTirta berikut:
            </p>

            <div className="space-y-2.5 pt-1">
              {BANK_ACCOUNTS.map((b) => (
                <div
                  key={b.bank}
                  className="p-3.5 rounded-2xl bg-stone-800/90 border border-stone-700"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm text-amber-400 flex items-center gap-1.5">
                      <Building2 className="w-4 h-4" />
                      Bank {b.bank}
                    </span>
                    <span className="font-mono font-bold text-sm text-white">
                      {b.accountNumber}
                    </span>
                  </div>
                  <div className="text-xs text-stone-400 mt-1">
                    a.n. {b.accountHolder}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Form Konfirmasi & Upload Bukti Transfer */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-xs">
            <h1 className="text-xl font-extrabold text-stone-900 mb-1">
              Konfirmasi & Unggah Bukti Transfer
            </h1>
            <p className="text-xs text-stone-500 mb-6">
              Setelah bukti pembayaran dikirim, admin/kasir KoeTirta akan segera
              memverifikasi dan memproses pesanan kopi Anda.
            </p>

            <PaymentUploadForm order={order} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function OrderPaymentPage(props: {
  params: Promise<{ orderNumber: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto px-4 py-16 text-center text-stone-500 text-sm">
          Memuat halaman pembayaran...
        </div>
      }
    >
      <PaymentPageContent params={props.params} />
    </Suspense>
  );
}
