'use client';

/**
 * Modul Tahap 2: Manajemen Batch Sangrai / Roast Batch (Yazid Indra Sangun)
 * AI Prompt: "Buatkan halaman admin CRUD batch sangrai (/admin/roast-batch) dengan pencarian JSON, form tambah/ubah batch sangrai yang memvalidasi data di server (HTTP 422) dengan pesan error spesifik per field sambil mempertahankan input valid, serta aksi hapus."
 */

import React, { useEffect, useState } from 'react';
import {
  Flame,
  Pencil,
  Trash2,
  Search,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { AdminNav } from '@/frontend/components/layout/AdminNav';
import { Product } from '@/shared/types/product';
import { RoastBatch, RoastLevelOption, ValidationErrors } from '@/shared/types/stage2';

const ROAST_LEVELS: RoastLevelOption[] = [
  'Light Roast',
  'Light-Medium',
  'Medium Roast',
  'Medium-Dark',
  'Dark Roast',
  'Omni Roast',
];

export default function AdminRoastBatchPage() {
  const [batches, setBatches] = useState<RoastBatch[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [batchCode, setBatchCode] = useState('');
  const [productId, setProductId] = useState<number>(1);
  const [supplierName, setSupplierName] = useState('');
  const [originRegion, setOriginRegion] = useState('');
  const [roastLevel, setRoastLevel] = useState<RoastLevelOption>('Medium Roast');
  const [roastDate, setRoastDate] = useState('2026-12-21');
  const [greenBeanKg, setGreenBeanKg] = useState('15');
  const [roastedYieldKg, setRoastedYieldKg] = useState('12.5');
  const [qualityScore, setQualityScore] = useState('86.5');
  const [notes, setNotes] = useState('');

  const [fieldErrors, setFieldErrors] = useState<ValidationErrors>({});
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const loadBatches = async (q = '') => {
    setLoading(true);
    try {
      const url = q.trim()
        ? `/api/roast-batches?search=${encodeURIComponent(q.trim())}`
        : '/api/roast-batches';
      const res = await fetch(url);
      const json = await res.json();
      if (json.success) setBatches(json.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBatches();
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
    setBatchCode('');
    setSupplierName('');
    setOriginRegion('');
    setRoastLevel('Medium Roast');
    setRoastDate('2026-12-21');
    setGreenBeanKg('15');
    setRoastedYieldKg('12.5');
    setQualityScore('86.5');
    setNotes('');
    setFieldErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setFieldErrors({});

    const url = editingId ? `/api/roast-batches/${editingId}` : '/api/roast-batches';
    const method = editingId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        batch_code: batchCode,
        product_id: Number(productId),
        supplier_name: supplierName,
        origin_region: originRegion,
        roast_level: roastLevel,
        roast_date: roastDate,
        green_bean_kg: Number(greenBeanKg),
        roasted_yield_kg: Number(roastedYieldKg),
        quality_score: Number(qualityScore),
        notes,
      }),
    });
    const json = await res.json();

    if (!res.ok || !json.success) {
      if (json.errors) setFieldErrors(json.errors);
      setFeedback({ type: 'error', text: json.error || 'Gagal menyimpan batch sangrai.' });
      return;
    }

    setFeedback({ type: 'success', text: json.message || 'Batch sangrai berhasil disimpan.' });
    resetForm();
    loadBatches(search);
  };

  const handleEdit = (b: RoastBatch) => {
    setEditingId(b.id);
    setBatchCode(b.batch_code);
    setProductId(b.product_id);
    setSupplierName(b.supplier_name);
    setOriginRegion(b.origin_region);
    setRoastLevel(b.roast_level);
    setRoastDate(b.roast_date);
    setGreenBeanKg(String(b.green_bean_kg));
    setRoastedYieldKg(String(b.roasted_yield_kg));
    setQualityScore(String(b.quality_score));
    setNotes(b.notes || '');
    setFieldErrors({});
    setFeedback(null);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Hapus data batch sangrai ini?')) return;
    const res = await fetch(`/api/roast-batches/${id}`, { method: 'DELETE' });
    const json = await res.json();
    if (json.success) {
      setFeedback({ type: 'success', text: 'Batch sangrai berhasil dihapus.' });
      loadBatches(search);
    } else {
      setFeedback({ type: 'error', text: json.error || 'Gagal menghapus batch sangrai.' });
    }
  };

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Modul Tahap 2 — Yazid Indra Sangun (Halaman B3)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
              Manajemen Batch Sangrai (Roast Batch)
            </h1>
          </div>
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                loadBatches(e.target.value);
              }}
              placeholder="Cari kode batch / supplier..."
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
                <Flame className="w-5 h-5 text-amber-700" />
                {editingId ? 'Ubah Batch Sangrai' : 'Catat Batch Sangrai Baru'}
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
                Kode Batch *
              </label>
              <input
                type="text"
                value={batchCode}
                onChange={(e) => setBatchCode(e.target.value)}
                placeholder="Contoh: RB-202612-004"
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm font-mono uppercase"
              />
              {fieldErrors.batch_code && (
                <p className="text-xs text-red-600 mt-1">{fieldErrors.batch_code}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Produk Biji Kopi *
              </label>
              <select
                value={productId}
                onChange={(e) => setProductId(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white"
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

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Supplier *
                </label>
                <input
                  type="text"
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  placeholder="Nama supplier"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                {fieldErrors.supplier_name && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.supplier_name}</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Daerah Asal *
                </label>
                <input
                  type="text"
                  value={originRegion}
                  onChange={(e) => setOriginRegion(e.target.value)}
                  placeholder="Gayo / Kintamani"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                {fieldErrors.origin_region && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.origin_region}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Level Sangrai
                </label>
                <select
                  value={roastLevel}
                  onChange={(e) => setRoastLevel(e.target.value as RoastLevelOption)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm bg-white"
                >
                  {ROAST_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                  Tgl Sangrai *
                </label>
                <input
                  type="date"
                  value={roastDate}
                  onChange={(e) => setRoastDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
                />
                {fieldErrors.roast_date && (
                  <p className="text-xs text-red-600 mt-1">{fieldErrors.roast_date}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-stone-700 uppercase mb-1">
                  Green (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={greenBeanKg}
                  onChange={(e) => setGreenBeanKg(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
                {fieldErrors.green_bean_kg && (
                  <p className="text-[11px] text-red-600 mt-1">{fieldErrors.green_bean_kg}</p>
                )}
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-700 uppercase mb-1">
                  Yield (kg) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={roastedYieldKg}
                  onChange={(e) => setRoastedYieldKg(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
                {fieldErrors.roasted_yield_kg && (
                  <p className="text-[11px] text-red-600 mt-1">
                    {fieldErrors.roasted_yield_kg}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-[11px] font-bold text-stone-700 uppercase mb-1">
                  Skor (60–100)
                </label>
                <input
                  type="number"
                  step="0.5"
                  value={qualityScore}
                  onChange={(e) => setQualityScore(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-stone-300 text-sm"
                />
                {fieldErrors.quality_score && (
                  <p className="text-[11px] text-red-600 mt-1">{fieldErrors.quality_score}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 uppercase mb-1">
                Catatan Roaster
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="First crack, suhu drop, catatan profil..."
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition cursor-pointer"
            >
              {editingId ? 'Simpan Perubahan' : 'Simpan Batch Sangrai'}
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="p-5 border-b border-stone-100">
              <h2 className="font-extrabold text-stone-900">
                Riwayat Batch Sangrai ({batches.length})
              </h2>
            </div>
            {loading ? (
              <div className="p-8 text-center text-sm text-stone-500">Memuat data...</div>
            ) : batches.length === 0 ? (
              <div className="p-8 text-center text-sm text-stone-500">
                Belum ada batch sangrai.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-100">
                    <tr>
                      <th className="px-4 py-3">Kode &amp; Produk</th>
                      <th className="px-4 py-3">Supplier &amp; Asal</th>
                      <th className="px-4 py-3">Profil &amp; Hasil</th>
                      <th className="px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {batches.map((b) => (
                      <tr key={b.id} className="hover:bg-stone-50/60">
                        <td className="px-4 py-3">
                          <div className="font-mono font-bold text-amber-800">{b.batch_code}</div>
                          <div className="font-semibold text-stone-900">{b.product_name}</div>
                          <div className="text-xs text-stone-400">Tgl: {b.roast_date}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-stone-800">{b.supplier_name}</div>
                          <div className="text-xs text-stone-500">{b.origin_region}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold mb-1">
                            {b.roast_level}
                          </span>
                          <div className="text-xs text-stone-600">
                            {b.green_bean_kg} kg → <strong>{b.roasted_yield_kg} kg</strong>
                          </div>
                          <div className="text-xs font-semibold text-emerald-700">
                            Skor Cupping: {b.quality_score}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              onClick={() => handleEdit(b)}
                              className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:bg-amber-50 hover:text-amber-800"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(b.id)}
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
