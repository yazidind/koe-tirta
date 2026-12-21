'use client';

/**
 * Modul: Varian, Stok & Pesanan (Yazid Indra Sangun)
 * AI Prompt: "Buatkan halaman admin CRUD varian dan stok produk (A5) untuk menampilkan daftar varian (suhu, ukuran, gula, harga, stok), form tambah/ubah varian dengan validasi, serta hapus varian."
 */

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Package,
} from 'lucide-react';
import { Product, ProductVariant } from '@/shared/types/product';
import { formatRupiah } from '@/frontend/lib/format';
import { AdminNav } from '@/frontend/components/layout/AdminNav';

export default function AdminProductVariantsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [loading, setLoading] = useState(true);

  // Add Variant Form
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [temperature, setTemperature] = useState('Medium Roast');
  const [size, setSize] = useState('200g');
  const [sugarLevel, setSugarLevel] = useState('Whole Bean');
  const [price, setPrice] = useState<number>(95000);
  const [stock, setStock] = useState<number>(25);

  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const reloadData = async () => {
    try {
      const res = await fetch(`/api/products/${id}`);
      const json = await res.json();
      if (json.success && json.data) {
        setProduct(json.data);
        setVariants(json.data.variants || []);
        setPrice(json.data.base_price || 95000);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch(`/api/products/${id}`)
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (json.success && json.data) {
          setProduct(json.data);
          setVariants(json.data.variants || []);
          setPrice(json.data.base_price || 95000);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleAddVariant = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const res = await fetch(`/api/products/${id}/variants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:
            name.trim() ||
            `${size} - ${sugarLevel} (${temperature})`,
          sku,
          temperature,
          size,
          sugar_level: sugarLevel,
          price,
          stock,
          is_active: true,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setFeedback({ type: 'error', text: json.error || 'Gagal menambah varian.' });
      } else {
        setFeedback({
          type: 'success',
          text: 'Varian baru berhasil ditambahkan!',
        });
        setName('');
        setSku('');
        reloadData();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Terjadi kesalahan koneksi.' });
    }
  };

  const handleUpdateStockOrPrice = async (
    variant: ProductVariant,
    newStock: number,
    newPrice?: number
  ) => {
    setFeedback(null);
    try {
      const res = await fetch(`/api/products/${id}/variants`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          variant_id: variant.id,
          name: variant.name,
          sku: variant.sku,
          temperature: variant.temperature,
          size: variant.size,
          sugar_level: variant.sugar_level,
          price: newPrice !== undefined ? newPrice : variant.price,
          stock: Math.max(0, newStock),
          is_active: variant.is_active,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setFeedback({ type: 'error', text: json.error || 'Gagal update stok.' });
      } else {
        reloadData();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Terjadi kesalahan koneksi.' });
    }
  };

  const handleDeleteVariant = async (variantId: number) => {
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/products/${id}/variants?variantId=${variantId}`,
        { method: 'DELETE' }
      );
      const json = await res.json();
      if (!json.success) {
        setFeedback({ type: 'error', text: json.error || 'Gagal menghapus varian.' });
      } else {
        setFeedback({ type: 'success', text: 'Varian berhasil dihapus.' });
        reloadData();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Terjadi kesalahan koneksi.' });
    }
  };

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/admin/produk"
            className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-amber-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Produk</span>
          </Link>
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Manajemen Varian & Stok (Halaman A5)
          </span>
        </div>

        {product && (
          <div className="bg-stone-900 text-white rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs text-amber-400 font-bold uppercase">
                {product.category_name}
              </span>
              <h1 className="text-2xl font-extrabold">{product.name}</h1>
              <p className="text-xs text-stone-300 mt-0.5">
                Harga Dasar: {formatRupiah(product.base_price)} • Total Varian:{' '}
                {variants.length}
              </p>
            </div>
            <Link
              href={`/produk/${product.slug}`}
              className="px-4 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-amber-300 text-xs font-bold self-start sm:self-auto"
            >
              Lihat Halaman Produk Publik →
            </Link>
          </div>
        )}

        {feedback && (
          <div
            className={`p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form Tambah Varian */}
          <div className="lg:col-span-4">
            <form
              onSubmit={handleAddVariant}
              className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 shadow-2xs"
            >
              <h2 className="font-bold text-lg text-stone-900 flex items-center gap-2">
                <Package className="w-5 h-5 text-amber-600" />
                <span>Tambah Varian Baru</span>
              </h2>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Nama Varian *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: 200g - Whole Bean (Biji Utuh)"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">
                    Roast Level
                  </label>
                  <select
                    value={temperature}
                    onChange={(e) => setTemperature(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                  >
                    <option value="Light Roast">Light Roast</option>
                    <option value="Light-Medium">Light-Medium</option>
                    <option value="Medium Roast">Medium Roast</option>
                    <option value="Medium-Dark">Medium-Dark</option>
                    <option value="Omni Roast">Omni Roast</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">
                    Berat
                  </label>
                  <select
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                  >
                    <option value="200g">200g</option>
                    <option value="250g">250g</option>
                    <option value="500g">500g</option>
                    <option value="1 Kg">1 Kg</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase text-stone-600 mb-1">
                    Gilingan
                  </label>
                  <select
                    value={sugarLevel}
                    onChange={(e) => setSugarLevel(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-stone-300 bg-white text-xs"
                  >
                    <option value="Whole Bean">Whole Bean</option>
                    <option value="Giling Halus">Giling Halus</option>
                    <option value="Giling Medium">Giling Medium</option>
                    <option value="Giling Kasar">Giling Kasar</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Harga Varian (Rp) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                    Stok Awal (Pack) *
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Kode SKU (Opsional)
                </label>
                <input
                  type="text"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  placeholder="Otomatis jika dikosongkan"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition"
              >
                + Tambah Varian
              </button>
            </form>
          </div>

          {/* Daftar Varian & Kontrol Stok Cepat */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-2xs">
              <div className="p-6 border-b border-stone-100">
                <h2 className="font-bold text-lg text-stone-900">
                  Daftar Varian & Manajemen Stok Real-time
                </h2>
              </div>

              {loading ? (
                <div className="p-10 text-center text-sm text-stone-500">
                  Memuat varian...
                </div>
              ) : variants.length === 0 ? (
                <div className="p-10 text-center text-sm text-stone-500">
                  Belum ada varian untuk produk ini. Tambahkan varian baru di samping.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-stone-50 text-stone-600 text-xs uppercase">
                      <tr>
                        <th className="px-6 py-3.5">Nama Varian & SKU</th>
                        <th className="px-6 py-3.5">Spesifikasi</th>
                        <th className="px-6 py-3.5">Harga</th>
                        <th className="px-6 py-3.5">Kontrol Stok</th>
                        <th className="px-6 py-3.5 text-right">Hapus</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {variants.map((v) => (
                        <tr key={v.id} className="hover:bg-stone-50/70">
                          <td className="px-6 py-4">
                            <div className="font-bold text-stone-900">
                              {v.name}
                            </div>
                            <div className="text-xs font-mono text-stone-400">
                              SKU: {v.sku || '-'}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs text-stone-600">
                            {v.temperature} • {v.size} • {v.sugar_level}
                          </td>
                          <td className="px-6 py-4 font-bold text-amber-900">
                            {formatRupiah(v.price)}
                          </td>
                          <td className="px-6 py-4">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateStockOrPrice(v, v.stock - 5)
                                }
                                className="px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-bold"
                                title="Kurangi 5"
                              >
                                -5
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateStockOrPrice(v, v.stock - 1)
                                }
                                className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span
                                className={`min-w-[48px] text-center font-extrabold ${
                                  v.stock <= 5
                                    ? 'text-red-600'
                                    : 'text-emerald-700'
                                }`}
                              >
                                {v.stock}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateStockOrPrice(v, v.stock + 1)
                                }
                                className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  handleUpdateStockOrPrice(v, v.stock + 10)
                                }
                                className="px-2 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold"
                                title="Tambah 10"
                              >
                                +10
                              </button>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteVariant(v.id)}
                              className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
