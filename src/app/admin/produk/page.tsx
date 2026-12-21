'use client';

/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan halaman admin daftar produk dan form tambah produk kopi (A3) terhubung ke /api/products dengan validasi form sederhana dan tombol hapus produk."
 */

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Pencil,
  Layers,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Upload,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { Category, Product } from '@/shared/types/product';
import { formatRupiah } from '@/frontend/lib/format';
import { AdminNav } from '@/frontend/components/layout/AdminNav';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  // Add Product Form State
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<number>(1);
  const [basePrice, setBasePrice] = useState<number>(95000);
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFileName, setImageFileName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/categories'),
      ]);
      const prodJson = await prodRes.json();
      const catJson = await catRes.json();
      if (prodJson.success) setProducts(prodJson.data || []);
      if (catJson.success) {
        const cats: Category[] = catJson.data || [];
        setCategories(cats);
        if (cats.length > 0) setCategoryId(cats[0].id);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([fetch('/api/products'), fetch('/api/categories')])
      .then(async ([prodRes, catRes]) => {
        const prodJson = await prodRes.json();
        const catJson = await catRes.json();
        if (!active) return;
        if (prodJson.success) setProducts(prodJson.data || []);
        if (catJson.success) {
          const cats: Category[] = catJson.data || [];
          setCategories(cats);
          if (cats.length > 0) setCategoryId(cats[0].id);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFeedback({
        type: 'error',
        text: 'File harus berupa gambar (JPG, PNG, WEBP, dll).',
      });
      e.target.value = '';
      return;
    }

    if (file.size > 2.5 * 1024 * 1024) {
      setFeedback({
        type: 'error',
        text: 'Ukuran gambar maksimal 2.5 MB.',
      });
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setImageUrl(reader.result);
        setImageFileName(file.name);
        setFeedback(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleClearImage = () => {
    setImageUrl('');
    setImageFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          category_id: categoryId,
          base_price: basePrice,
          description,
          image_url: imageUrl,
          is_available: true,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setFeedback({ type: 'error', text: json.error || 'Gagal menambah produk.' });
      } else {
        setFeedback({
          type: 'success',
          text: 'Produk baru beserta varian default berhasil ditambahkan!',
        });
        setName('');
        setDescription('');
        handleClearImage();
        setShowAddForm(false);
        loadData();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Terjadi kesalahan jaringan.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (id: number) => {
    setFeedback(null);
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!json.success) {
        setFeedback({ type: 'error', text: json.error || 'Gagal menghapus produk.' });
      } else {
        setFeedback({ type: 'success', text: 'Produk berhasil dihapus.' });
        loadData();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Terjadi kesalahan jaringan.' });
    }
  };

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Manajemen Katalog Produk (Halaman A3)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
              Daftar Produk Biji Kopi ({products.length})
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm(!showAddForm)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            <span>{showAddForm ? 'Tutup Form' : 'Tambah Produk Baru'}</span>
          </button>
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

        {/* Form Tambah Produk */}
        {showAddForm && (
          <form
            onSubmit={handleCreateProduct}
            className="bg-white rounded-3xl border border-amber-200 p-6 sm:p-8 shadow-sm space-y-4"
          >
            <h2 className="font-bold text-lg text-stone-900">
              Tambah Produk Biji Kopi Baru
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Nama Produk *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Flores Bajawa Natural (Filter)"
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
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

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
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                Deskripsi Singkat
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Penjelasan origin, proses pascapanen, roast profile, dan tasting notes..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase text-stone-600">
                Gambar Produk
              </label>

              <div className="p-4 rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 hover:border-amber-500 transition">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                      <Upload className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-stone-800">
                        {imageFileName
                          ? imageFileName
                          : 'Pilih file gambar produk dari perangkat Anda'}
                      </p>
                      <p className="text-xs text-stone-500">
                        Format JPG, PNG, atau WEBP (Maks. 2.5 MB)
                      </p>
                    </div>
                  </div>
                  <label className="cursor-pointer px-4 py-2 rounded-xl bg-stone-900 hover:bg-amber-700 text-white text-xs font-semibold transition shrink-0">
                    {imageUrl ? 'Ganti Gambar' : 'Pilih Gambar'}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {imageUrl && (
                <div className="p-3 rounded-xl bg-white border border-stone-200 inline-block">
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-600">
                      <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
                      Pratinjau Gambar Produk
                    </div>
                    <button
                      type="button"
                      onClick={handleClearImage}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition"
                    >
                      <X className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  </div>
                  <img
                    src={imageUrl}
                    alt="Pratinjau produk"
                    className="h-36 w-36 rounded-lg object-cover border border-stone-100"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  handleClearImage();
                  setShowAddForm(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-stone-100 text-stone-700 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold disabled:opacity-50"
              >
                {submitting ? 'Menyimpan...' : 'Simpan Produk Baru'}
              </button>
            </div>
          </form>
        )}

        {/* Tabel Produk */}
        <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-2xs">
          {loading ? (
            <div className="p-12 text-center text-sm text-stone-500">
              Memuat daftar produk...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 text-stone-600 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3.5">Produk</th>
                    <th className="px-6 py-3.5">Kategori</th>
                    <th className="px-6 py-3.5">Harga Dasar</th>
                    <th className="px-6 py-3.5">Varian & Total Stok</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Kelola</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {products.map((prod) => (
                    <tr key={prod.id} className="hover:bg-stone-50/70">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          {prod.image_url && (
                            <img
                              src={prod.image_url}
                              alt={prod.name}
                              className="w-12 h-12 rounded-xl object-cover border border-stone-200 shrink-0"
                            />
                          )}
                          <div>
                            <div className="font-bold text-stone-900">
                              {prod.name}
                            </div>
                            <div className="text-xs font-mono text-stone-400">
                              /{prod.slug}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs font-semibold text-stone-700">
                        {prod.category_name}
                      </td>
                      <td className="px-6 py-4 font-bold text-amber-900">
                        {formatRupiah(prod.base_price)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-stone-900">
                          {prod.variant_count || 0} Varian
                        </div>
                        <div className="text-xs text-stone-500">
                          Total Stok: {prod.total_stock ?? 0} pack
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            prod.is_available
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {prod.is_available ? 'Tersedia' : 'Nonaktif'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right space-x-1.5 whitespace-nowrap">
                        <Link
                          href={`/admin/produk/${prod.id}/varian`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold"
                        >
                          <Layers className="w-3.5 h-3.5" />
                          Varian & Stok (A5)
                        </Link>
                        <Link
                          href={`/admin/produk/${prod.id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit (A4)
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prod.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
  );
}
