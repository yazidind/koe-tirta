'use client';

/**
 * Modul Tahap 2: Manajemen Ulasan & Rating Produk (Daeven Natan S M)
 * AI Prompt: "Buatkan halaman admin CRUD ulasan produk (/admin/ulasan) dengan pencarian JSON real-time, form tambah/ubah ulasan dengan validasi server HTTP 422 spesifik per field sambil mempertahankan isian valid, serta tombol hapus."
 */

import React, { useEffect, useState } from 'react';
import {
  Star,
  Pencil,
  Trash2,
  Search,
  AlertCircle,
  CheckCircle2,
  MessageSquarePlus,
} from 'lucide-react';
import { AdminNav } from '@/frontend/components/layout/AdminNav';
import { Product } from '@/shared/types/product';
import { ProductReview, ValidationErrors } from '@/shared/types/stage2';

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [productId, setProductId] = useState<number>(1);
  const [rating, setRating] = useState<number>(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [isPublished, setIsPublished] = useState(true);

  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const loadReviews = async (q = '') => {
    setLoading(true);
    try {
      const url = q.trim()
        ? `/api/reviews?search=${encodeURIComponent(q.trim())}`
        : '/api/reviews';
      const res = await fetch(url);
      const json = await res.json();
      if (json.success) setReviews(json.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
    fetch('/api/products')
      .then((r) => r.json())
      .then((j) => {
        if (j.success && Array.isArray(j.data)) {
          setProducts(j.data);
          if (j.data.length > 0) setProductId(j.data[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setRating(5);
    setTitle('');
    setComment('');
    setIsPublished(true);
    setFieldErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setFieldErrors({});

    const url = editingId ? `/api/reviews/${editingId}` : '/api/reviews';
    const method = editingId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_id: Number(productId),
        rating: Number(rating),
        title,
        comment,
        is_published: isPublished,
      }),
    });
    const json = await res.json();

    if (!res.ok || !json.success) {
      if (json.errors) setFieldErrors(json.errors);
      setFeedback({ type: 'error', text: json.error || 'Gagal menyimpan ulasan.' });
      return;
    }

    setFeedback({ type: 'success', text: json.message || 'Ulasan berhasil disimpan.' });
    resetForm();
    loadReviews(search);
  };

  const handleEdit = (rev: ProductReview) => {
    setEditingId(rev.id);
    setProductId(rev.product_id);
    setRating(rev.rating);
    setTitle(rev.title);
    setComment(rev.comment);
    setIsPublished(rev.is_published);
    setFieldErrors({});
    setFeedback(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus ulasan ini?')) return;
    const res = await fetch(`/api/reviews/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (json.success) {
      setFeedback({ type: 'success', text: 'Ulasan berhasil dihapus.' });
      loadReviews(search);
    } else {
      setFeedback({ type: 'error', text: json.error || 'Gagal menghapus ulasan.' });
    }
  };

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Modul Tahap 2 — Daeven Natan S M (Halaman B2)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
              Manajemen Ulasan &amp; Rating Produk
            </h1>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                loadReviews(e.target.value);
              }}
              placeholder="Cari ulasan / produk (JSON)..."
              className="pl-9 pr-3 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>

        {feedback && (
          <div
            className={`p-4 rounded-xl border text-sm font-semibold flex items-center gap-2 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="bg-white rounded-2xl border border-stone-200 p-6 space-y-4 shadow-xs h-fit"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-stone-900 flex items-center gap-2">
                <MessageSquarePlus className="w-5 h-5 text-amber-700" />
                {editingId ? 'Ubah Ulasan Produk' : 'Tambah Ulasan Baru'}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-stone-500 hover:text-stone-800"
                >
                  Batal
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Produk Kopi *
              </label>
              <select
                value={productId}
                disabled={Boolean(editingId)}
                onChange={(e) => setProductId(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white disabled:bg-stone-100"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              {fieldErrors.product_id && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.product_id}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Rating (1–5) *
              </label>
              <input
                type="number"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
              {fieldErrors.rating && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.rating}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Judul Ulasan *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="4–120 karakter..."
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
              {fieldErrors.title && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.title}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Komentar Ulasan *
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Minimal 10 karakter..."
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
              {fieldErrors.comment && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.comment}</p>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm text-stone-700">
              <input
                type="checkbox"
                checked={isPublished}
                onChange={(e) => setIsPublished(e.target.checked)}
              />
              Tampilkan di katalog publik
            </label>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition cursor-pointer"
            >
              {editingId ? 'Simpan Perubahan' : 'Simpan Ulasan'}
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-stone-100">
              <h2 className="font-extrabold text-stone-900">
                Daftar Ulasan Produk ({reviews.length})
              </h2>
            </div>
            {loading ? (
              <div className="p-8 text-center text-sm text-stone-500">Memuat ulasan...</div>
            ) : reviews.length === 0 ? (
              <div className="p-8 text-center text-sm text-stone-500">Belum ada ulasan.</div>
            ) : (
              <div className="divide-y divide-stone-100">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-stone-50/70"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-stone-900">{rev.title}</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          {rev.rating}/5
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            rev.is_published
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-stone-200 text-stone-600'
                          }`}
                        >
                          {rev.is_published ? 'Dipublikasi' : 'Disembunyikan'}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-amber-800">
                        Produk: {rev.product_name} • Oleh: {rev.user_name}
                      </p>
                      <p className="text-sm text-stone-600">{rev.comment}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleEdit(rev)}
                        className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:bg-amber-50 hover:text-amber-800"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(rev.id)}
                        className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                        title="Hapus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
