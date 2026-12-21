'use client';

/**
 * Modul: Checkout & Pembayaran (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan halaman admin verifikasi pembayaran (A6) untuk melihat daftar bukti transfer dari tabel payments, pratinjau bukti bayar, serta menyetujui atau menolak pembayaran dengan catatan."
 */

import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ExternalLink,
  AlertCircle,
  X,
} from 'lucide-react';
import { Payment } from '@/shared/types/order';
import { apiFetch } from '@/frontend/lib/api-client';
import { formatDate, formatRupiah } from '@/frontend/lib/format';
import { PaymentStatusBadge } from '@/frontend/components/ui/StatusBadge';
import { AdminNav } from '@/frontend/components/layout/AdminNav';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [previewPayment, setPreviewPayment] = useState<Payment | null>(null);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const reloadPayments = async (filter = statusFilter) => {
    setLoading(true);
    try {
      const json = await apiFetch<Payment[]>(`/api/payments?status=${filter}`);
      if (json.success) {
        setPayments(json.data || []);
      } else if (json.error) {
        setFeedback({ type: 'error', text: json.error });
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    apiFetch<Payment[]>(`/api/payments?status=${statusFilter}`)
      .then((json) => {
        if (!active) return;
        if (json.success) {
          setPayments(json.data || []);
        } else if (json.error) {
          setFeedback({ type: 'error', text: json.error });
        }
      })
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

  const handleVerifyDecision = async (
    paymentId: number,
    decision: 'verified' | 'rejected'
  ) => {
    setFeedback(null);
    setProcessingId(paymentId);
    try {
      const json = await apiFetch<Payment>('/api/payments', {
        method: 'PATCH',
        body: JSON.stringify({
          payment_id: paymentId,
          decision,
          admin_notes:
            decision === 'verified'
              ? 'Transfer bank telah diterima & diverifikasi oleh Admin.'
              : 'Bukti transfer kurang jelas atau nominal tidak sesuai.',
        }),
      });
      if (!json.success) {
        setFeedback({ type: 'error', text: json.error || 'Gagal memproses.' });
      } else {
        setFeedback({
          type: 'success',
          text: json.message || 'Status pembayaran berhasil diperbarui!',
        });
        reloadPayments(statusFilter);
      }
    } catch {
      setFeedback({ type: 'error', text: 'Terjadi kesalahan jaringan.' });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Keuangan & Verifikasi Transfer (Halaman A6)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
              Verifikasi Bukti Pembayaran Pelanggan
            </h1>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { key: 'all', label: 'Semua' },
              { key: 'pending', label: 'Menunggu Verifikasi' },
              { key: 'verified', label: 'Terverifikasi' },
              { key: 'rejected', label: 'Ditolak' },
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

        <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-2xs">
          {loading ? (
            <div className="p-12 text-center text-sm text-stone-500">
              Memuat data pembayaran...
            </div>
          ) : payments.length === 0 ? (
            <div className="p-12 text-center text-sm text-stone-500">
              Tidak ada data pembayaran pada filter ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 text-stone-600 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3.5">Pesanan & Pelanggan</th>
                    <th className="px-6 py-3.5">Bank & Pengirim</th>
                    <th className="px-6 py-3.5">Nominal Transfer</th>
                    <th className="px-6 py-3.5">Bukti Struk</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Keputusan Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {payments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-stone-50/70">
                      <td className="px-6 py-4">
                        <div className="font-mono font-bold text-stone-900">
                          #{pay.order_number}
                        </div>
                        <div className="text-xs text-stone-600">
                          {pay.customer_name}
                        </div>
                        <div className="text-[11px] text-stone-400">
                          {formatDate(pay.transfer_date)}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span className="px-2 py-0.5 rounded bg-stone-100 font-bold text-xs text-stone-800">
                          {pay.bank_name}
                        </span>
                        <div className="font-semibold text-stone-900 mt-1">
                          a.n. {pay.sender_name}
                        </div>
                        {pay.sender_account_number && (
                          <div className="text-xs font-mono text-stone-500">
                            Rek: {pay.sender_account_number}
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <div className="font-extrabold text-amber-900">
                          {formatRupiah(pay.transfer_amount)}
                        </div>
                        {pay.order_total !== undefined && (
                          <div className="text-xs text-stone-500">
                            Tagihan: {formatRupiah(pay.order_total)}
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <button
                          type="button"
                          onClick={() => setPreviewPayment(pay)}
                          className="inline-flex items-center gap-1.5 group cursor-pointer"
                          title="Lihat pratinjau bukti struk"
                        >
                          <img
                            src={pay.proof_image_url}
                            alt="Struk"
                            className="w-14 h-14 rounded-xl object-cover border border-stone-200 group-hover:scale-105 transition"
                          />
                          <ExternalLink className="w-3.5 h-3.5 text-amber-700" />
                        </button>
                      </td>

                      <td className="px-6 py-4">
                        <PaymentStatusBadge status={pay.status} />
                        {pay.verified_by_name && (
                          <div className="text-[11px] text-stone-400 mt-1">
                            Oleh: {pay.verified_by_name}
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={
                              processingId === pay.id ||
                              pay.status === 'verified'
                            }
                            onClick={() =>
                              handleVerifyDecision(pay.id, 'verified')
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold disabled:opacity-40 transition"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Terima (Sah)
                          </button>

                          <button
                            type="button"
                            disabled={
                              processingId === pay.id ||
                              pay.status === 'rejected'
                            }
                            onClick={() =>
                              handleVerifyDecision(pay.id, 'rejected')
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-bold disabled:opacity-40 transition"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            Tolak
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

      {/* Modal Pratinjau Bukti Transfer */}
      {previewPayment && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewPayment(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div>
                <h2 className="font-bold text-stone-900">
                  Bukti Transfer #{previewPayment.order_number}
                </h2>
                <p className="text-xs text-stone-500">
                  {previewPayment.bank_name} • a.n. {previewPayment.sender_name}{' '}
                  ({formatRupiah(previewPayment.transfer_amount)})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPayment(null)}
                className="p-2 rounded-xl text-stone-500 hover:bg-stone-100"
                aria-label="Tutup pratinjau"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex justify-center bg-stone-50 rounded-2xl p-3 border border-stone-200">
              <img
                src={previewPayment.proof_image_url}
                alt={`Bukti Transfer #${previewPayment.order_number}`}
                className="max-h-[65vh] rounded-xl object-contain"
              />
            </div>

            {previewPayment.proof_image_url.startsWith('http') && (
              <div className="text-right">
                <a
                  href={previewPayment.proof_image_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:underline"
                >
                  <span>Buka Gambar di Tab Baru</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
