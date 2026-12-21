'use client';

/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan halaman admin CRUD kategori (A2) untuk menampilkan daftar kategori, form tambah dan ubah kategori dengan validasi sisi tampilan, serta tombol hapus kategori."
 */

import React, { useEffect, useState } from 'react';
import {
  FolderPlus,
  Pencil,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Category } from '@/shared/types/product';
import { AdminNav } from '@/frontend/components/layout/AdminNav';

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/categories');
      const json = await res.json();
      if (json.success) {
        setCategories(json.data || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch('/api/categories')
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success) {
          setCategories(json.data || []);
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

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    try {
      const url = editingId ? `/api/categories/${editingId}` : '/api/categories';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          is_active: isActive,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setFeedback({ type: 'error', text: json.error || 'Gagal menyimpan.' });
      } else {
        setFeedback({
          type: 'success',
          text: json.message || 'Kategori berhasil disimpan.',
        });
        resetForm();
        loadCategories();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Terjadi kesalahan koneksi.' });
    }
  };

  const handleEdit = (cat: Category) => {
    setEditingId(cat.id);
    setName(cat.name);
    setDescription(cat.description || '');
    setIsActive(cat.is_active);
  };

  const handleDelete = async (id: number) => {
    setFeedback(null);
    try {
      const res = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      const json = await res.json();
      if (!json.success) {
        setFeedback({ type: 'error', text: json.error || 'Gagal menghapus.' });
      } else {
        setFeedback({ type: 'success', text: 'Kategori berhasil dihapus.' });
        loadCategories();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Terjadi kesalahan koneksi.' });
    }
  };

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
            Manajemen Katalog (Halaman A2)
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
            Kelola Kategori Biji Kopi
          </h1>
        </div>

        {feedback && (
          <div
            className={`mb-6 p-4 rounded-xl border text-sm flex items-center gap-2.5 ${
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
          {/* Form Kategori */}
          <div className="lg:col-span-4">
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-3xl border border-stone-200 p-6 space-y-4 shadow-2xs"
            >
              <h2 className="font-bold text-lg text-stone-900 flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-amber-600" />
                <span>
                  {editingId ? 'Edit Kategori' : 'Tambah Kategori Baru'}
                </span>
              </h2>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Nama Kategori *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Filter / Manual Brew Beans"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-stone-900"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-stone-600 mb-1">
                  Deskripsi Kategori
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Penjelasan singkat kategori biji kopi (roast profile, metode seduh, origin)..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm text-stone-900"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-stone-800 font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-amber-600 rounded"
                />
                <span>Tampilkan kategori di katalog publik</span>
              </label>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition"
                >
                  {editingId ? 'Simpan Perubahan' : '+ Tambah Kategori'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="py-2.5 px-4 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold text-sm"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Tabel Kategori */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-2xs">
              <div className="p-6 border-b border-stone-100">
                <h2 className="font-bold text-lg text-stone-900">
                  Daftar Kategori ({categories.length})
                </h2>
              </div>

              {loading ? (
                <div className="p-10 text-center text-sm text-stone-500">
                  Memuat data kategori...
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-stone-50 text-stone-600 text-xs uppercase">
                      <tr>
                        <th className="px-6 py-3.5">Nama & Slug</th>
                        <th className="px-6 py-3.5">Deskripsi</th>
                        <th className="px-6 py-3.5">Jumlah Produk</th>
                        <th className="px-6 py-3.5">Status</th>
                        <th className="px-6 py-3.5 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {categories.map((cat) => (
                        <tr key={cat.id} className="hover:bg-stone-50/70">
                          <td className="px-6 py-4">
                            <div className="font-bold text-stone-900">
                              {cat.name}
                            </div>
                            <div className="text-xs font-mono text-stone-400">
                              /{cat.slug}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-xs text-stone-600 max-w-xs">
                            {cat.description || '-'}
                          </td>
                          <td className="px-6 py-4 font-semibold text-stone-800">
                            {cat.product_count ?? 0} Produk
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                cat.is_active
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-stone-200 text-stone-600'
                              }`}
                            >
                              {cat.is_active ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right space-x-1.5">
                            <button
                              type="button"
                              onClick={() => handleEdit(cat)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-900 text-xs font-semibold"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(cat.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus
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
