'use client';

/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan halaman admin edit produk kopi berdasarkan ID (A4) untuk memperbarui nama, kategori, deskripsi, harga dasar, gambar, dan status ketersediaan produk."
 */

import React, { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Save, Layers, CheckCircle2, AlertCircle } from 'lucide-react';
import { Category, Product } from '@/shared/types/product';
import { AdminNav } from '@/frontend/components/layout/AdminNav';

export default function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [product, setProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<number>(1);
  const [basePrice, setBasePrice] = useState<number>(0);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetch(`/api/products/${id}`), fetch('/api/categories')])
      .then(async ([prodRes, catRes]) => {
        const prodJson = await prodRes.json();
        const catJson = await catRes.json();
        if (!active) return;
        if (catJson.success) setCategories(catJson.data || []);
        if (prodJson.success && prodJson.data) {
          const p: Product = prodJson.data;
          setProduct(p);
          setName(p.name);
          setCategoryId(p.category_id);
          setBasePrice(p.base_price);
          setDescription(p.description || '');
          setImageUrl(p.image_url || '');
          setIsAvailable(p.is_available);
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

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          category_id: categoryId,
          base_price: basePrice,
          description,
          image_url: imageUrl,
          is_available: isAvailable,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setFeedback({ type: 'error', text: json.error || 'Gagal menyimpan.' });
      } else {
        if (json.data) {
          setProduct(json.data);
        }
        setFeedback({
          type: 'success',
          text: 'Perubahan produk berhasil disimpan!',
        });
        router.refresh();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Terjadi kesalahan jaringan.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <AdminNav />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/admin/produk"
            className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-amber-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Produk</span>
          </Link>
          <Link
            href={`/admin/produk/${id}/varian`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold"
          >
            <Layers className="w-4 h-4" />
            <span>Kelola Varian & Stok Produk Ini (A5)</span>
          </Link>
        </div>

        {loading ? (
          <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-sm text-stone-500">
            Memuat data produk...
          </div>
        ) : !product ? (
          <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-sm text-red-600">
            Produk tidak ditemukan.
          </div>
        ) : (
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl border border-stone-200 p-6 sm:p-8 shadow-2xs space-y-5"
          >
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
                Edit Detail Produk (Halaman A4)
              </span>
              <h1 className="text-2xl font-extrabold text-stone-900 mt-1">
                Edit Produk: {product.name}
              </h1>
            </div>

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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Nama Produk *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Kategori *
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Harga Dasar (Rp) *
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={basePrice}
                  onChange={(e) => setBasePrice(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  URL Gambar Produk
                </label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                Deskripsi Produk
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold text-stone-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isAvailable}
                onChange={(e) => setIsAvailable(e.target.checked)}
                className="w-4 h-4 accent-amber-600 rounded"
              />
              <span>Produk aktif & tersedia untuk dipesan pelanggan</span>
            </label>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow-sm transition disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Menyimpan...' : 'Simpan Perubahan Produk'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
