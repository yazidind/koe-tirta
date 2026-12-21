'use client';

/**
 * Modul Tahap 2: Manajemen Pengumuman & Banner Promo (Muhammad Arya S)
 * AI Prompt: "Buatkan halaman admin CRUD pengumuman (/admin/pengumuman) yang menampilkan daftar pengumuman dari /api/announcements dengan pencarian JSON real-time, form tambah/ubah dengan validasi server HTTP 422 spesifik per field sambil mempertahankan isian valid, serta tombol hapus."
 */

import React, { useEffect, useState } from 'react';
import {
  Megaphone,
  Pencil,
  Trash2,
  Search,
  AlertCircle,
  CheckCircle2,
  Plus,
} from 'lucide-react';
import { AdminNav } from '@/frontend/components/layout/AdminNav';
import {
  Announcement,
  AnnouncementPriority,
  ValidationErrors,
} from '@/shared/types/stage2';

export default function AdminAnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<AnnouncementPriority>('normal');
  const [startDate, setStartDate] = useState('2026-12-21');
  const [endDate, setEndDate] = useState('2027-01-15');
  const [isActive, setIsActive] = useState(true);

  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const fetchItems = async (q = '') => {
    setLoading(true);
    try {
      const url = q.trim()
        ? `/api/announcements?search=${encodeURIComponent(q.trim())}`
        : '/api/announcements';
      const res = await fetch(url);
      const json = await res.json();
      if (json.success) setItems(json.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setPriority('normal');
    setStartDate('2026-12-21');
    setEndDate('2027-01-15');
    setIsActive(true);
    setFieldErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setFieldErrors({});

    const url = editingId ? `/api/announcements/${editingId}` : '/api/announcements';
    const method = editingId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        content,
        priority,
        start_date: startDate,
        end_date: endDate,
        is_active: isActive,
      }),
    });
    const json = await res.json();

    if (!res.ok || !json.success) {
      if (json.errors) setFieldErrors(json.errors);
      setFeedback({ type: 'error', text: json.error || 'Gagal menyimpan pengumuman.' });
      return;
    }

    setFeedback({ type: 'success', text: json.message || 'Pengumuman berhasil disimpan.' });
    resetForm();
    fetchItems(search);
  };

  const handleEdit = (item: Announcement) => {
    setEditingId(item.id);
    setTitle(item.title);
    setContent(item.content);
    setPriority(item.priority);
    setStartDate(item.start_date);
    setEndDate(item.end_date);
    setIsActive(item.is_active);
    setFieldErrors({});
    setFeedback(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus pengumuman ini?')) return;
    const res = await fetch(`/api/announcements/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (json.success) {
      setFeedback({ type: 'success', text: 'Pengumuman berhasil dihapus.' });
      fetchItems(search);
    } else {
      setFeedback({ type: 'error', text: json.error || 'Gagal menghapus pengumuman.' });
    }
  };

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Modul Tahap 2 — Muhammad Arya S (Halaman B1)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
              Manajemen Pengumuman &amp; Banner Promo
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  fetchItems(e.target.value);
                }}
                placeholder="Cari pengumuman (JSON)..."
                className="pl-9 pr-3 py-2 rounded-xl border border-stone-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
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
                <Megaphone className="w-5 h-5 text-amber-700" />
                {editingId ? 'Ubah Pengumuman' : 'Tambah Pengumuman Baru'}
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
                Judul Pengumuman *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Minimal 5 karakter..."
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
              {fieldErrors.title && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.title}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Isi Pengumuman *
              </label>
              <textarea
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Minimal 15 karakter..."
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
              {fieldErrors.content && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.content}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Prioritas
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as AnnouncementPriority)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white"
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
              {fieldErrors.priority && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.priority}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Mulai *
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                {fieldErrors.start_date && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.start_date}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Selesai *
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                {fieldErrors.end_date && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.end_date}</p>
                )}
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-stone-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="rounded border-stone-300"
              />
              Aktifkan pengumuman
            </label>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              {editingId ? 'Simpan Perubahan' : 'Simpan Pengumuman'}
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-stone-100 flex items-center justify-between">
              <h2 className="font-extrabold text-stone-900">
                Daftar Pengumuman ({items.length})
              </h2>
            </div>
            {loading ? (
              <div className="p-8 text-center text-sm text-stone-500">Memuat data...</div>
            ) : items.length === 0 ? (
              <div className="p-8 text-center text-sm text-stone-500">
                Belum ada pengumuman.
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-stone-50/70"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-stone-900">{item.title}</span>
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold uppercase bg-amber-100 text-amber-800">
                          {item.priority}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            item.is_active
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-stone-200 text-stone-600'
                          }`}
                        >
                          {item.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                      </div>
                      <p className="text-sm text-stone-600">{item.content}</p>
                      <p className="text-xs text-stone-400">
                        Periode: {item.start_date} s.d. {item.end_date}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:bg-amber-50 hover:text-amber-800"
                        title="Edit"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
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
