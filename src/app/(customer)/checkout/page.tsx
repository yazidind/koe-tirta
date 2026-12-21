'use client';

/**
 * Modul: Checkout & Pembayaran (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan halaman keranjang dan checkout pelanggan (U4) untuk mengatur jumlah item, memilih waktu pengambilan, mengisi catatan dengan validasi form, dan mengirim pesanan ke POST /api/orders."
 */

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  Clock,
  MapPin,
  AlertCircle,
  ArrowRight,
  Coffee,
  LogIn,
} from 'lucide-react';
import { useCart } from '@/frontend/components/ui/CartContext';
import { apiFetch } from '@/frontend/lib/api-client';
import { formatRupiah } from '@/frontend/lib/format';
import { Order } from '@/shared/types/order';
import { SessionUser } from '@/shared/types/user';

const PICKUP_SLOTS = [
  'Segera (15 - 20 Menit)',
  '09:00 WIB',
  '10:30 WIB',
  '12:00 WIB',
  '13:30 WIB',
  '15:00 WIB',
  '16:30 WIB',
  '18:00 WIB',
  '19:30 WIB',
  '20:30 WIB',
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalPrice, updateQuantity, removeFromCart, clearCart } =
    useCart();

  const [user, setUser] = useState<SessionUser | null>(null);
  const [loadingUser, setLoadingUser] = useState(true);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [pickupTime, setPickupTime] = useState(PICKUP_SLOTS[0]);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ user: SessionUser | null }>('/api/auth/session')
      .then((json) => {
        if (active && json.success && json.data?.user) {
          const u = json.data.user;
          setUser(u);
          setCustomerName(u.name || '');
          setCustomerPhone(u.phone || '');
        }
      })
      .finally(() => {
        if (active) setLoadingUser(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      router.push('/login?redirect=/checkout');
      return;
    }

    if (items.length === 0) {
      setError('Keranjang pesanan Anda masih kosong.');
      return;
    }

    setSubmitting(true);
    try {
      const json = await apiFetch<Order>('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          pickup_time: pickupTime,
          notes,
          items: items.map((item) => ({
            product_id: item.product_id,
            variant_id: item.variant_id,
            quantity: item.quantity,
            notes: item.notes,
          })),
        }),
      });

      if (!json.success || !json.data) {
        setError(json.error || 'Gagal membuat pesanan.');
      } else {
        const orderNumber = json.data.order_number;
        clearCart();
        router.push(`/pesanan/${orderNumber}/pembayaran`);
      }
    } catch {
      setError('Terjadi kesalahan jaringan saat memproses checkout.');
    } finally {
      setSubmitting(false);
    }
  };

  const isStaff =
    user?.role_name === 'admin' || user?.role_name === 'superadmin';

  if (loadingUser) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center text-stone-500 text-sm">
        Memeriksa sesi pengguna...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-stone-200 p-10 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <LogIn className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Login Diperlukan untuk Melakukan Pemesanan
          </h1>
          <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
            Pengunjung yang belum masuk hanya dapat melihat katalog produk.
            Silakan masuk dengan akun Google Anda terlebih dahulu untuk
            melakukan pemesanan dan checkout kopi.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/login?redirect=/checkout"
              className="px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs sm:text-sm font-bold transition"
            >
              Masuk Sekarang
            </Link>
            <Link
              href="/katalog"
              className="px-6 py-3 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs sm:text-sm font-bold transition"
            >
              Lihat Katalog Produk
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (isStaff) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-stone-200 p-10 text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Checkout Khusus untuk Akun Pelanggan
          </h1>
          <p className="text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
            Anda saat ini masuk sebagai{' '}
            <strong className="uppercase">{user.role_name}</strong>. Akun Admin
            dan Superadmin tidak dapat melakukan pemesanan atau checkout.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/admin"
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition"
            >
              Buka Panel Admin
            </Link>
            <Link
              href="/katalog"
              className="px-5 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition"
            >
              Kembali ke Katalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
          Transaksi & Pengambilan Pesanan (Halaman U4)
        </span>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
          Checkout Pesanan Kopi
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-stone-900">
            Keranjang Kopi Anda Masih Kosong
          </h2>
          <p className="text-sm text-stone-500 max-w-md mx-auto">
            Silakan pilih biji kopi dan varian kemasan favorit Anda terlebih dahulu di
            halaman katalog KoeTirta.
          </p>
          <Link
            href="/katalog"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition"
          >
            <Coffee className="w-4 h-4" />
            <span>Lihat Katalog Kopi</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Daftar Item Keranjang */}
          <div className="lg:col-span-7 space-y-4">
            <div className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between border-b border-stone-100 pb-4">
                <h2 className="font-bold text-lg text-stone-900">
                  Rincian Biji Kopi ({items.length} Varian)
                </h2>
                <button
                  type="button"
                  onClick={clearCart}
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Kosongkan Keranjang
                </button>
              </div>

              <div className="divide-y divide-stone-100">
                {items.map((item) => (
                  <div
                    key={item.variant_id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.product_name}
                          className="w-16 h-16 rounded-xl object-cover border border-stone-200 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-stone-100 flex items-center justify-center text-stone-400 shrink-0">
                          <Coffee className="w-6 h-6" />
                        </div>
                      )}
                      <div>
                        <Link
                          href={`/produk/${item.product_slug}`}
                          className="font-bold text-stone-900 hover:text-amber-700 text-sm sm:text-base"
                        >
                          {item.product_name}
                        </Link>
                        <div className="text-xs font-semibold text-amber-800 mt-0.5">
                          Varian: {item.variant_name}
                        </div>
                        {item.notes && (
                          <div className="text-xs text-stone-500 mt-0.5 italic">
                            Catatan: &ldquo;{item.notes}&rdquo;
                          </div>
                        )}
                        <div className="text-sm font-extrabold text-stone-900 mt-1">
                          {formatRupiah(item.price)} / pack
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <div className="flex items-center border border-stone-300 rounded-xl overflow-hidden bg-stone-50">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variant_id, item.quantity - 1)
                          }
                          className="p-2 text-stone-600 hover:bg-stone-200"
                          aria-label="Kurangi jumlah"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-sm font-bold text-stone-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.variant_id, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.max_stock}
                          className="p-2 text-stone-600 hover:bg-stone-200 disabled:opacity-40"
                          aria-label="Tambah jumlah"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right min-w-[90px]">
                        <div className="text-sm font-extrabold text-amber-900">
                          {formatRupiah(item.price * item.quantity)}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.variant_id)}
                        className="p-2 text-stone-400 hover:text-red-600 transition"
                        title="Hapus item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Info Pickup Location */}
            <div className="p-5 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-start gap-3.5">
              <MapPin className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div className="text-xs text-amber-950 space-y-1">
                <p className="font-bold text-sm">
                  Lokasi Pengambilan: Gerai Utama KoeTirta
                </p>
                <p>
                  Jl. Tirta Nusantara No. 88, Surabaya. Pesanan akan langsung
                  disiapkan setelah bukti transfer Anda diverifikasi oleh kasir.
                </p>
              </div>
            </div>
          </div>

          {/* Form Data Pemesan & Pickup */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleCheckout}
              className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-sm space-y-5 sticky top-24"
            >
              <h2 className="font-bold text-lg text-stone-900 border-b border-stone-100 pb-3">
                Informasi Pengambilan & Pembayaran
              </h2>

              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Nama Pengambil Pesanan *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nama lengkap Anda"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-stone-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Nomor WhatsApp Aktif *
                </label>
                <input
                  type="text"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-stone-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    Jadwal Pengambilan di Gerai (Pickup Time) *
                  </span>
                </label>
                <select
                  value={pickupTime}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-stone-900"
                >
                  {PICKUP_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
                  Catatan Tambahan Pesanan (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Tolong siapkan kantong ramah lingkungan..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-stone-900"
                />
              </div>

              <div className="pt-4 border-t border-stone-200 space-y-2">
                <div className="flex justify-between text-sm text-stone-600">
                  <span>Metode Pembayaran</span>
                  <span className="font-semibold text-stone-900">
                    Transfer Bank Manual
                  </span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-stone-900 pt-1">
                  <span>Total Pembayaran</span>
                  <span className="text-xl text-amber-800">
                    {formatRupiah(totalPrice)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                <span>
                  {submitting
                    ? 'Membuat Pesanan...'
                    : 'Buat Pesanan & Lanjut Pembayaran'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
