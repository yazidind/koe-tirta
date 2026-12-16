'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShoppingBag,
  Check,
  Minus,
  Plus,
  Flame,
  Scale,
  Sparkles,
  PackageCheck,
  ShieldAlert,
  Layers,
  LogIn,
} from 'lucide-react';
import { CartItem, Product, ProductVariant } from '@/shared/types/product';
import { SessionUser } from '@/shared/types/user';
import { formatRupiah } from '@/frontend/lib/format';

export function VariantSelector({ product }: { product: Product }) {
  const router = useRouter();
  const variants = product.variants || [];

  const firstAvailable =
    variants.find((v) => v.stock > 0 && v.is_active) || variants[0] || null;

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    firstAvailable
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [notes, setNotes] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);
  const [cartNotice, setCartNotice] = useState<string | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loadingUser, setLoadingUser] = useState<boolean>(true);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/session')
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success && json.data?.user) {
          setUser(json.data.user);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingUser(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (variants.length === 0) {
    return (
      <div className="p-5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
        Belum ada varian aktif untuk produk ini.
      </div>
    );
  }

  const isStaff =
    user?.role_name === 'admin' || user?.role_name === 'superadmin';
  const maxStock = selectedVariant?.stock || 0;
  const canOrder =
    Boolean(user) &&
    !isStaff &&
    product.is_available &&
    selectedVariant &&
    selectedVariant.is_active &&
    maxStock > 0;

  const handleSelectVariant = (v: ProductVariant) => {
    setSelectedVariant(v);
    setQuantity(1);
    setCartNotice(null);
  };

  const handleAddToCart = (redirectToCheckout = false) => {
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/produk/${product.slug}`)}`);
      return;
    }
    if (!selectedVariant || !canOrder || isStaff) return;

    // TODO: Hubungkan dengan useCart() setelah CartContext ditambahkan pada modul checkout
    const item: CartItem = {
      product_id: product.id,
      variant_id: selectedVariant.id,
      product_name: product.name,
      product_slug: product.slug,
      image_url: product.image_url,
      variant_name: selectedVariant.name,
      temperature: selectedVariant.temperature,
      size: selectedVariant.size,
      sugar_level: selectedVariant.sugar_level,
      price: selectedVariant.price,
      quantity,
      max_stock: selectedVariant.stock,
      notes: notes.trim() || undefined,
    };

    try {
      const storageKey = 'koetirta_cart';
      const existingRaw = window.localStorage.getItem(storageKey);
      const existing: CartItem[] = existingRaw ? JSON.parse(existingRaw) : [];
      const idx = existing.findIndex(
        (c) => c.variant_id === item.variant_id && (c.notes || '') === (item.notes || '')
      );
      if (idx >= 0) {
        existing[idx].quantity = Math.min(
          item.max_stock,
          existing[idx].quantity + item.quantity
        );
      } else {
        existing.push(item);
      }
      window.localStorage.setItem(storageKey, JSON.stringify(existing));
    } catch {
      // ignore storage errors
    }

    if (redirectToCheckout) {
      setCartNotice(
        `Varian "${selectedVariant.name}" (${quantity} pack) disimpan. Halaman checkout akan tersedia setelah modul checkout digabung.`
      );
    } else {
      setCartNotice(null);
      setAddedFeedback(true);
      setTimeout(() => setAddedFeedback(false), 2200);
    }
  };

  return (
    <div className="space-y-6">
      {/* Harga Aktif */}
      <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 flex items-center justify-between">
        <div>
          <span className="text-xs font-medium text-stone-500 block">
            Harga Varian Terpilih
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-amber-900">
            {formatRupiah(selectedVariant ? selectedVariant.price : product.base_price)}
          </span>
        </div>
        {selectedVariant && (
          <div className="text-right">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white border border-stone-200 text-stone-700">
              <PackageCheck className="w-3.5 h-3.5 text-amber-600" />
              Stok: {selectedVariant.stock} pack
            </span>
          </div>
        )}
      </div>

      {/* Pilihan Varian */}
      <div>
        <label className="block text-sm font-bold text-stone-800 mb-2.5">
          Pilih Varian Beans ({variants.length} Pilihan)
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {variants.map((v) => {
            const isSelected = selectedVariant?.id === v.id;
            const outOfStock = v.stock <= 0 || !v.is_active;
            return (
              <button
                key={v.id}
                type="button"
                disabled={outOfStock}
                onClick={() => handleSelectVariant(v)}
                className={`text-left p-3.5 rounded-xl border transition-all duration-200 ${
                  isSelected
                    ? 'border-amber-600 bg-amber-50/90 ring-2 ring-amber-600/20 -translate-y-0.5 shadow-md shadow-amber-900/5'
                    : outOfStock
                    ? 'border-stone-200 bg-stone-100 opacity-60 cursor-not-allowed'
                    : 'border-stone-200 bg-white hover:border-amber-400 hover:-translate-y-0.5 hover:shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-sm text-stone-900">
                    {v.name}
                  </span>
                  <span className="font-bold text-sm text-amber-800 shrink-0">
                    {formatRupiah(v.price)}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-stone-600">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-100" title="Level Sangrai">
                    <Flame className="w-3 h-3 text-amber-600" />
                    {v.temperature}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-100" title="Berat Kemasan">
                    <Scale className="w-3 h-3 text-amber-600" />
                    {v.size}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-stone-100" title="Tipe Gilingan">
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    {v.sugar_level}
                  </span>
                  <span
                    className={`ml-auto font-semibold ${
                      outOfStock ? 'text-red-600' : 'text-emerald-700'
                    }`}
                  >
                    {outOfStock ? 'Stok Habis' : `Sisa ${v.stock}`}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Jika Belum Login: Hanya Bisa Melihat Produk, Harus Login untuk Memesan */}
      {loadingUser ? (
        <div className="p-5 rounded-2xl bg-stone-50 border border-stone-200 text-stone-500 text-xs text-center">
          Memeriksa status sesi pengguna...
        </div>
      ) : !user ? (
        <div className="p-5 rounded-2xl bg-amber-50/90 border border-amber-200 text-stone-800 space-y-3">
          <div className="flex items-center gap-2.5 text-amber-800 font-bold text-sm">
            <LogIn className="w-5 h-5 shrink-0" />
            <span>Login Diperlukan untuk Melakukan Pemesanan</span>
          </div>
          <p className="text-xs text-stone-600 leading-relaxed">
            Anda saat ini sedang melihat detail produk sebagai pengunjung.
            Silakan masuk terlebih dahulu menggunakan akun Google Anda untuk
            memilih jumlah kemasan, menambahkan biji kopi ke keranjang, dan melakukan
            pemesanan.
          </p>
          <div className="pt-1">
            <Link
              href={`/login?redirect=${encodeURIComponent(`/produk/${product.slug}`)}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs sm:text-sm font-bold shadow-sm hover:shadow-md transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>Masuk untuk Memesan Kopi</span>
            </Link>
          </div>
        </div>
      ) : isStaff ? (
        <div className="p-5 rounded-2xl bg-stone-900 text-stone-100 border border-stone-800 space-y-3">
          <div className="flex items-center gap-2.5 text-amber-400 font-bold text-sm">
            <ShieldAlert className="w-5 h-5 shrink-0" />
            <span>
              Mode Pratinjau Pengelola ({user?.role_name.toUpperCase()})
            </span>
          </div>
          <p className="text-xs text-stone-300 leading-relaxed">
            Akun dengan role <strong>Admin</strong> dan <strong>Superadmin</strong>{' '}
            hanya bertugas mengelola sistem dan tidak dapat melakukan pemesanan
            atau checkout kopi.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href={`/admin/produk/${product.id}/varian`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Kelola Varian & Stok Produk Ini</span>
            </Link>
            <Link
              href={`/admin/produk/${product.id}`}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-semibold transition"
            >
              <span>Edit Informasi Produk</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Jumlah & Catatan Item */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Jumlah Pack
              </label>
              <div className="flex items-center border border-stone-300 rounded-xl bg-white overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={!canOrder || quantity <= 1}
                  className="p-3 text-stone-600 hover:bg-stone-100 disabled:opacity-40"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="flex-1 text-center font-bold text-stone-900">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                  disabled={!canOrder || quantity >= maxStock}
                  className="p-3 text-stone-600 hover:bg-stone-200 disabled:opacity-40"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                Catatan Pesanan (Opsional)
              </label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Giling untuk V60/Espresso, sertakan kartu tasting notes..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
              />
            </div>
          </div>

          {cartNotice && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs leading-relaxed">
              {cartNotice}
            </div>
          )}

          {/* Tombol Aksi Pelanggan */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              disabled={!canOrder}
              onClick={() => handleAddToCart(false)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl border-2 border-stone-900 bg-white hover:bg-stone-900 text-stone-900 hover:text-white font-bold text-sm hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {addedFeedback ? (
                <>
                  <Check className="w-4 h-4 text-emerald-500" />
                  <span className="text-emerald-600">Masuk Keranjang!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" />
                  <span>+ Tambah ke Keranjang</span>
                </>
              )}
            </button>

            <button
              type="button"
              disabled={!canOrder}
              onClick={() => handleAddToCart(true)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow-md hover:shadow-xl hover:shadow-amber-600/25 hover:-translate-y-0.5 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span>Pesan & Checkout Sekarang</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
