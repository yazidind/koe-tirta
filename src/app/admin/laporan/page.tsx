'use client';

/**
 * Modul Integrasi: Halaman Laporan Penjualan & Ekspor CSV (Kelompok 2)
 * AI Prompt: "Buatkan halaman /admin/laporan yang menampilkan laporan agregat penjualan (SUM, COUNT, GROUP BY) dengan filter periode tanggal dan status pesanan, tombol ekspor CSV, serta tabel rincian transaksi untuk verifikasi pencocokan manual."
 */

import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Download,
  Filter,
  ShoppingBag,
  TrendingUp,
  Package,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { AdminNav } from '@/frontend/components/layout/AdminNav';
import { OrderStatusBadge } from '@/frontend/components/ui/StatusBadge';
import { formatRupiah } from '@/frontend/lib/format';
import { OrderStatus } from '@/shared/types/order';
import type { SalesReportData } from '@/backend/services/report.service';

export default function AdminSalesReportPage() {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [status, setStatus] = useState('all');
  const [report, setReport] = useState<SalesReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const buildQuery = (format = 'json') => {
    const params = new URLSearchParams();
    if (startDate) params.set('start_date', startDate);
    if (endDate) params.set('end_date', endDate);
    if (status && status !== 'all') params.set('status', status);
    params.set('format', format);
    return `/api/reports/sales?${params.toString()}`;
  };

  const loadReport = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(buildQuery('json'));
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || 'Gagal memuat laporan penjualan.');
        return;
      }
      setReport(json.data);
    } catch {
      setError('Terjadi kesalahan jaringan saat mengambil laporan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleApplyFilter = (e: React.FormEvent) => {
    e.preventDefault();
    loadReport();
  };

  const handleReset = () => {
    setStartDate('');
    setEndDate('');
    setStatus('all');
    setTimeout(() => {
      fetch('/api/reports/sales?format=json')
        .then((r) => r.json())
        .then((j) => {
          if (j.success) setReport(j.data);
        });
    }, 0);
  };

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Integrasi Laporan &amp; Ekspor Data (Halaman C1)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1 flex items-center gap-2.5">
              <BarChart3 className="w-7 h-7 text-amber-700" />
              Laporan Penjualan KoeTirta
            </h1>
          </div>

          <a
            href={buildQuery('csv')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-sm shadow-sm transition"
          >
            <Download className="w-4 h-4" />
            Ekspor Laporan CSV
          </a>
        </div>

        {/* Filter Periode & Status */}
        <form
          onSubmit={handleApplyFilter}
          className="bg-white rounded-2xl border border-stone-200 p-5 flex flex-wrap items-end gap-4 shadow-xs"
        >
          <div>
            <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
              Dari Tanggal
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
              Sampai Tanggal
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-stone-600 uppercase mb-1">
              Status Pesanan
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="px-3.5 py-2 rounded-xl border border-stone-300 text-sm bg-white"
            >
              <option value="all">Semua Status</option>
              <option value="pending_payment">Menunggu Pembayaran</option>
              <option value="waiting_verification">Menunggu Verifikasi</option>
              <option value="processing">Diproses</option>
              <option value="ready_for_pickup">Siap Diambil</option>
              <option value="completed">Selesai</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm transition cursor-pointer"
            >
              <Filter className="w-4 h-4" />
              Terapkan Filter
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50 font-semibold text-sm transition cursor-pointer"
            >
              Reset
            </button>
          </div>
        </form>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading || !report ? (
          <div className="bg-white rounded-2xl border border-stone-200 p-10 text-center text-sm text-stone-500">
            Menghitung agregasi laporan dari PostgreSQL...
          </div>
        ) : (
          <>
            {/* Kartu Ringkasan Agregat (SUM / COUNT) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-bold uppercase text-stone-500">
                  <span>Total Pesanan (COUNT)</span>
                  <ShoppingBag className="w-4 h-4 text-amber-700" />
                </div>
                <div className="text-2xl font-extrabold text-stone-900 mt-2">
                  {report.summary.total_orders}
                </div>
                <div className="text-xs text-stone-400 mt-1">
                  Dibatalkan: {report.summary.cancelled_orders} pesanan
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-bold uppercase text-stone-500">
                  <span>Omzet Aktif (SUM)</span>
                  <TrendingUp className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="text-2xl font-extrabold text-emerald-700 mt-2">
                  {formatRupiah(report.summary.active_revenue)}
                </div>
                <div className="text-xs text-stone-400 mt-1">
                  Tidak termasuk pesanan batal
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-bold uppercase text-stone-500">
                  <span>Omzet Kotor Total (SUM)</span>
                  <TrendingUp className="w-4 h-4 text-amber-700" />
                </div>
                <div className="text-2xl font-extrabold text-stone-900 mt-2">
                  {formatRupiah(report.summary.gross_revenue)}
                </div>
                <div className="text-xs text-stone-400 mt-1">Seluruh status pada filter</div>
              </div>

              <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs">
                <div className="flex items-center justify-between text-xs font-bold uppercase text-stone-500">
                  <span>Total Pack Terjual (SUM)</span>
                  <Package className="w-4 h-4 text-amber-700" />
                </div>
                <div className="text-2xl font-extrabold text-stone-900 mt-2">
                  {report.summary.total_items_sold} pack
                </div>
                <div className="text-xs text-stone-400 mt-1">Dari tabel order_items</div>
              </div>
            </div>

            {/* Agregasi GROUP BY Produk & Status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
                <div className="p-5 border-b border-stone-100">
                  <h2 className="font-extrabold text-stone-900">
                    Agregasi Penjualan per Produk (GROUP BY product_id)
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-100">
                      <tr>
                        <th className="px-4 py-3">Produk Biji Kopi</th>
                        <th className="px-4 py-3 text-right">Jml Transaksi</th>
                        <th className="px-4 py-3 text-right">Total Pack</th>
                        <th className="px-4 py-3 text-right">Total Omzet (SUM)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {report.by_product.map((p) => (
                        <tr key={p.product_id} className="hover:bg-stone-50/60">
                          <td className="px-4 py-3 font-semibold text-stone-900">
                            {p.product_name}
                          </td>
                          <td className="px-4 py-3 text-right">{p.order_count}</td>
                          <td className="px-4 py-3 text-right font-bold">{p.total_quantity}</td>
                          <td className="px-4 py-3 text-right font-extrabold text-amber-800">
                            {formatRupiah(p.total_revenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
                <div className="p-5 border-b border-stone-100">
                  <h2 className="font-extrabold text-stone-900">
                    Ringkasan per Status (GROUP BY status)
                  </h2>
                </div>
                <div className="divide-y divide-stone-100">
                  {report.by_status.map((s) => (
                    <div
                      key={s.status}
                      className="p-4 flex items-center justify-between gap-2"
                    >
                      <div>
                        <OrderStatusBadge status={s.status as OrderStatus} />
                        <div className="text-xs text-stone-500 mt-1">
                          {s.order_count} pesanan
                        </div>
                      </div>
                      <div className="font-extrabold text-stone-900 text-sm">
                        {formatRupiah(s.total_amount)}
                      </div>
                    </div>
                  ))}
                  {report.by_status.length === 0 && (
                    <div className="p-6 text-center text-xs text-stone-400 flex flex-col items-center gap-1">
                      <XCircle className="w-5 h-5" />
                      Tidak ada transaksi pada periode ini.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Rincian Transaksi untuk Pencocokan Manual */}
            <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-stone-100">
                <h2 className="font-extrabold text-stone-900">
                  Rincian Transaksi Pesanan ({report.orders.length} Baris)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-100">
                    <tr>
                      <th className="px-4 py-3">ID</th>
                      <th className="px-4 py-3">Nomor Pesanan</th>
                      <th className="px-4 py-3">Tanggal</th>
                      <th className="px-4 py-3">Pelanggan</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="px-4 py-3 text-right">Total (Rp)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {report.orders.map((o) => (
                      <tr key={o.id} className="hover:bg-stone-50/60">
                        <td className="px-4 py-2.5 font-mono text-xs text-stone-500">#{o.id}</td>
                        <td className="px-4 py-2.5 font-mono font-bold text-stone-900">
                          {o.order_number}
                        </td>
                        <td className="px-4 py-2.5 text-stone-600">{o.created_date}</td>
                        <td className="px-4 py-2.5 font-medium text-stone-800">
                          {o.customer_name}
                        </td>
                        <td className="px-4 py-2.5">
                          <OrderStatusBadge status={o.status as OrderStatus} />
                        </td>
                        <td className="px-4 py-2.5 text-right font-bold text-stone-900">
                          {formatRupiah(o.total_amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
