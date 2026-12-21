'use client';

/**
 * Modul: Varian, Stok & Pesanan (Yazid Indra Sangun)
 * AI Prompt: "Buatkan halaman admin kelola pesanan (A7) yang menampilkan daftar seluruh pesanan dari database, filter status, dan aksi perbarui status pesanan hingga selesai."
 */

import React, { useEffect, useState } from 'react';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { Order, OrderStatus } from '@/shared/types/order';
import { formatDate, formatRupiah } from '@/frontend/lib/format';
import { OrderStatusBadge } from '@/frontend/components/ui/StatusBadge';
import { AdminNav } from '@/frontend/components/layout/AdminNav';

const ORDER_STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'pending_payment', label: 'Menunggu Pembayaran' },
  { value: 'waiting_verification', label: 'Menunggu Verifikasi' },
  { value: 'processing', label: 'Sedang Diracik (Barista)' },
  { value: 'ready_for_pickup', label: 'Siap Diambil di Pickup Bar' },
  { value: 'completed', label: 'Selesai (Sudah Diambil)' },
  { value: 'cancelled', label: 'Batalkan Pesanan (Kembalikan Stok)' },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const reloadOrders = async (filter = statusFilter) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders?scope=admin&status=${filter}`);
      const json = await res.json();
      if (json.success) {
        setOrders(json.data || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch(`/api/orders?scope=admin&status=${statusFilter}`)
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success) {
          setOrders(json.data || []);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statusFilter]);

  const handleFilterChange = (nextFilter: string) => {
    if (nextFilter === statusFilter) return;
    setLoading(true);
    setStatusFilter(nextFilter);
  };

  const handleStatusChange = async (
    orderNumber: string,
    newStatus: OrderStatus
  ) => {
    setFeedback(null);
    setUpdatingOrder(orderNumber);
    try {
      const res = await fetch(`/api/orders/${orderNumber}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      const json = await res.json();
      if (!json.success) {
        setFeedback({
          type: 'error',
          text: json.error || 'Gagal memperbarui status.',
        });
      } else {
        setFeedback({
          type: 'success',
          text: `Status pesanan #${orderNumber} berhasil diperbarui!`,
        });
        reloadOrders(statusFilter);
      }
    } catch {
      setFeedback({ type: 'error', text: 'Terjadi kesalahan jaringan.' });
    } finally {
      setUpdatingOrder(null);
    }
  };

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Antrean Barista & Pickup (Halaman A7)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
              Pengelolaan Status Pesanan Kopi
            </h1>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { key: 'all', label: 'Semua' },
              { key: 'waiting_verification', label: 'Verifikasi' },
              { key: 'processing', label: 'Sedang Diracik' },
              { key: 'ready_for_pickup', label: 'Siap Diambil' },
              { key: 'completed', label: 'Selesai' },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleFilterChange(tab.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  statusFilter === tab.key
                    ? 'bg-amber-600 text-white'
                    : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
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

        <div className="space-y-4">
          {loading ? (
            <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-sm text-stone-500">
              Memuat daftar pesanan...
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center text-sm text-stone-500">
              Tidak ada pesanan pada filter status ini.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-3xl border border-stone-200 p-6 shadow-2xs space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono font-extrabold text-lg text-stone-900">
                        #{order.order_number}
                      </span>
                      <OrderStatusBadge status={order.status} />
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-900 text-xs font-bold">
                        <Clock className="w-3.5 h-3.5 text-amber-600" />
                        Pickup: {order.pickup_time || 'Segera'}
                      </span>
                    </div>
                    <div className="text-xs text-stone-500 mt-1">
                      Pelanggan: <strong>{order.customer_name}</strong> (
                      {order.customer_phone}) • Dibuat:{' '}
                      {formatDate(order.created_at)}
                    </div>
                  </div>

                  {/* Ubah Status Dropdown */}
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-stone-500 uppercase">
                      Ubah Status:
                    </label>
                    <select
                      disabled={updatingOrder === order.order_number}
                      value={order.status}
                      onChange={(e) =>
                        handleStatusChange(
                          order.order_number,
                          e.target.value as OrderStatus
                        )
                      }
                      className="px-3.5 py-2 rounded-xl border border-stone-300 bg-stone-50 text-xs font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
                    >
                      {ORDER_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Items List */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  <div className="md:col-span-8 space-y-1.5">
                    {(order.items || []).map((item) => (
                      <div
                        key={item.id}
                        className="text-xs sm:text-sm flex items-center justify-between bg-stone-50 px-3.5 py-2 rounded-xl"
                      >
                        <div>
                          <span className="font-bold text-stone-900">
                            {item.quantity}x {item.product_name}
                          </span>{' '}
                          <span className="text-amber-800 font-medium">
                            ({item.variant_name})
                          </span>
                          {item.notes && (
                            <span className="text-stone-500 italic ml-2">
                              — &ldquo;{item.notes}&rdquo;
                            </span>
                          )}
                        </div>
                        <span className="font-bold text-stone-800">
                          {formatRupiah(item.subtotal)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="md:col-span-4 md:text-right space-y-1">
                    <span className="text-xs text-stone-400 uppercase block">
                      Total Transaksi
                    </span>
                    <span className="text-xl font-extrabold text-amber-900 block">
                      {formatRupiah(order.total_amount)}
                    </span>
                    {order.notes && (
                      <p className="text-xs text-stone-500 italic">
                        Catatan Order: &ldquo;{order.notes}&rdquo;
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
