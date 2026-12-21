'use client';

/**
 * Modul Tahap 2: Manajemen Voucher & Kode Promo (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan halaman admin CRUD voucher promo (/admin/voucher) dengan pencarian JSON real-time, form tambah/ubah voucher dengan validasi server HTTP 422 spesifik per field (kode, diskon 1-90%, kuota, duplikasi) sambil mempertahankan isian valid, serta tombol hapus."
 */

import React, { useEffect, useState } from 'react';
import {
  TicketPercent,
  Pencil,
  Trash2,
  Search,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { AdminNav } from '@/frontend/components/layout/AdminNav';
import { formatRupiah } from '@/frontend/lib/format';
import { ValidationErrors, Voucher } from '@/shared/types/stage2';

export default function AdminVouchersPage() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountPercent, setDiscountPercent] = useState('15');
  const [minOrderAmount, setMinOrderAmount] = useState('100000');
  const [maxDiscountAmount, setMaxDiscountAmount] = useState('50000');
  const [quota, setQuota] = useState('50');
  const [validUntil, setValidUntil] = useState('2027-03-31');
  const [isActive, setIsActive] = useState(true);

  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const loadVouchers = async (q = '') => {
    setLoading(true);
    try {
      const url = q.trim()
        ? `/api/vouchers?search=${encodeURIComponent(q.trim())}`
        : '/api/vouchers';
      const res = await fetch(url);
      const json = await res.json();
      if (json.success) setVouchers(json.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVouchers();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setCode('');
    setDescription('');
    setDiscountPercent('15');
    setMinOrderAmount('100000');
    setMaxDiscountAmount('50000');
    setQuota('50');
    setValidUntil('2027-03-31');
    setIsActive(true);
    setFieldErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setFieldErrors({});

    const url = editingId ? `/api/vouchers/${editingId}` : '/api/vouchers';
    const method = editingId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        description,
        discount_percent: Number(discountPercent),
        min_order_amount: Number(minOrderAmount),
        max_discount_amount: Number(maxDiscountAmount),
        quota: Number(quota),
        valid_until: validUntil,
        is_active: isActive,
      }),
    });
    const json = await res.json();

    if (!res.ok || !json.success) {
      if (json.errors) setFieldErrors(json.errors);
      setFeedback({ type: 'error', text: json.error || 'Gagal menyimpan voucher.' });
      return;
    }

    setFeedback({ type: 'success', text: json.message || 'Voucher berhasil disimpan.' });
    resetForm();
    loadVouchers(search);
  };

  const handleEdit = (v: Voucher) => {
    setEditingId(v.id);
    setCode(v.code);
    setDescription(v.description);
    setDiscountPercent(String(v.discount_percent));
    setMinOrderAmount(String(v.min_order_amount));
    setMaxDiscountAmount(String(v.max_discount_amount));
    setQuota(String(v.quota));
    setValidUntil(v.valid_until);
    setIsActive(v.is_active);
    setFieldErrors({});
    setFeedback(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus voucher ini?')) return;
    const res = await fetch(`/api/vouchers/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (json.success) {
      setFeedback({ type: 'success', text: 'Voucher berhasil dihapus.' });
      loadVouchers(search);
    } else {
      setFeedback({ type: 'error', text: json.error || 'Gagal menghapus voucher.' });
    }
  };

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Modul Tahap 2 — Alfredo Budi Dwi S (Halaman B4)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
              Manajemen Voucher &amp; Kode Promo
            </h1>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                loadVouchers(e.target.value);
              }}
              placeholder="Cari kode voucher (JSON)..."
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
            className="bg-white rounded-2xl border border-stone-200 p-6 space-y-3.5 shadow-xs h-fit"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-stone-900 flex items-center gap-2">
                <TicketPercent className="w-5 h-5 text-amber-700" />
                {editingId ? 'Ubah Voucher Promo' : 'Tambah Voucher Baru'}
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
                Kode Voucher *
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Contoh: KOETIRTA25"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm font-mono uppercase"
              />
              {fieldErrors.code && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.code}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Deskripsi Promo *
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Minimal 10 karakter..."
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
              {fieldErrors.description && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.description}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Diskon (1–90%) *
                </label>
                <input
                  type="number"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                {fieldErrors.discount_percent && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.discount_percent}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Kuota (1–10000) *
                </label>
                <input
                  type="number"
                  value={quota}
                  onChange={(e) => setQuota(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                {fieldErrors.quota && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.quota}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Min. Belanja (Rp)
                </label>
                <input
                  type="number"
                  value={minOrderAmount}
                  onChange={(e) => setMinOrderAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                {fieldErrors.min_order_amount && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.min_order_amount}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Maks. Potongan (Rp)
                </label>
                <input
                  type="number"
                  value={maxDiscountAmount}
                  onChange={(e) => setMaxDiscountAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                {fieldErrors.max_discount_amount && (
                  <p className="text-xs text-red-600 mt-1">
                    {fieldErrors.max_discount_amount}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Berlaku Sampai *
              </label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
              />
              {fieldErrors.valid_until && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.valid_until}</p>
              )}
            </div>

            <label className="flex items-center gap-2 text-sm text-stone-700">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Voucher aktif
            </label>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition cursor-pointer"
            >
              {editingId ? 'Simpan Perubahan' : 'Simpan Voucher'}
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-stone-100">
              <h2 className="font-extrabold text-stone-900">
                Daftar Voucher Promo ({vouchers.length})
              </h2>
            </div>
            {loading ? (
              <div className="p-8 text-center text-sm text-stone-500">Memuat voucher...</div>
            ) : vouchers.length === 0 ? (
              <div className="p-8 text-center text-sm text-stone-500">Belum ada voucher.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-100">
                    <tr>
                      <th className="px-4 py-3">Kode &amp; Deskripsi</th>
                      <th className="px-4 py-3">Potongan</th>
                      <th className="px-4 py-3">Kuota &amp; Masa Berlaku</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {vouchers.map((v) => (
                      <tr key={v.id} className="hover:bg-stone-50/60">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-extrabold text-amber-800">
                              {v.code}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                v.is_active
                                  ? 'bg-emerald-100 text-emerald-800'
                                  : 'bg-stone-200 text-stone-600'
                              }`}
                            >
                              {v.is_active ? 'Aktif' : 'Nonaktif'}
                            </span>
                          </div>
                          <div className="text-xs text-stone-600 mt-0.5">{v.description}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-extrabold text-stone-900">
                            {v.discount_percent}%
                          </div>
                          <div className="text-xs text-stone-500">
                            Min {formatRupiah(v.min_order_amount)} • Maks{' '}
                            {formatRupiah(v.max_discount_amount)}
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="text-xs font-semibold text-stone-800">
                            Terpakai: {v.used_count} / {v.quota}
                          </div>
                          <div className="text-xs text-stone-500">
                            Berlaku s.d. {v.valid_until}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleEdit(v)}
                              className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:bg-amber-50 hover:text-amber-800"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(v.id)}
                              className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                              title="Hapus"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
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
  );
}
