'use client';

/**
 * Modul: Checkout & Pembayaran (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan komponen form PaymentUploadForm.tsx untuk mengisi nama pengirim, bank asal, nominal, dan unggah bukti transfer dengan validasi input di sisi klien."
 */

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, CheckCircle2, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { Order, Payment } from '@/shared/types/order';
import { apiFetch } from '@/frontend/lib/api-client';
import { formatRupiah } from '@/frontend/lib/format';

export function PaymentUploadForm({ order }: { order: Order }) {
  const router = useRouter();
  const [bankName, setBankName] = useState(order.payment?.bank_name || 'BCA');
  const [senderName, setSenderName] = useState(
    order.payment?.sender_name || order.customer_name || ''
  );
  const [senderAccountNumber, setSenderAccountNumber] = useState(
    order.payment?.sender_account_number || ''
  );
  const [transferAmount, setTransferAmount] = useState<number>(
    order.payment?.transfer_amount || order.total_amount
  );
  const [proofImageUrl, setProofImageUrl] = useState(
    order.payment?.proof_image_url || ''
  );
  const [uploadingFile, setUploadingFile] = useState(false);
  const [uploadedMeta, setUploadedMeta] = useState<{
    stored_name: string;
    mime_type: string;
    file_size: number;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (file.size > 2 * 1024 * 1024) {
      setError('Ukuran gambar maksimal 2 MB.');
      return;
    }

    setUploadingFile(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', 'payment_proof');

      const res = await fetch('/api/uploads', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || 'Gagal mengunggah berkas ke server.');
        return;
      }
      setProofImageUrl(json.data.file_path);
      setUploadedMeta({
        stored_name: json.data.stored_name,
        mime_type: json.data.mime_type,
        file_size: json.data.file_size,
      });
    } catch {
      setError('Terjadi kesalahan jaringan saat mengunggah berkas.');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!proofImageUrl.trim()) {
      setError('Silakan unggah foto struk atau masukkan URL bukti transfer.');
      return;
    }

    setSubmitting(true);

    try {
      const json = await apiFetch<Payment>(
        `/api/orders/${order.order_number}/payment`,
        {
          method: 'POST',
          body: JSON.stringify({
            bank_name: bankName,
            sender_name: senderName,
            sender_account_number: senderAccountNumber,
            transfer_amount: Number(transferAmount),
            proof_image_url: proofImageUrl,
          }),
        }
      );

      if (!json.success) {
        setError(json.error || 'Gagal mengunggah bukti pembayaran.');
      } else {
        setSuccessMsg(
          'Bukti pembayaran berhasil dikirim! Mengalihkan ke halaman detail pesanan...'
        );
        setTimeout(() => {
          router.push(`/pesanan/${order.order_number}`);
          router.refresh();
        }, 1200);
      }
    } catch {
      setError('Terjadi kesalahan jaringan saat mengunggah bukti transfer.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {order.payment?.status === 'rejected' && order.payment.admin_notes && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex items-start gap-2.5">
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Bukti Pembayaran Sebelumnya Ditolak</p>
            <p className="text-xs mt-0.5">{order.payment.admin_notes}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
            Bank / Metode Pengirim *
          </label>
          <select
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
          >
            <option value="BCA">BCA</option>
            <option value="Mandiri">Bank Mandiri</option>
            <option value="BRI">Bank BRI</option>
            <option value="BNI">Bank BNI</option>
            <option value="BSI">Bank Syariah Indonesia (BSI)</option>
            <option value="SeaBank / Jago / Lainnya">SeaBank / Bank Jago / Lainnya</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
            Nomor Rekening Pengirim
          </label>
          <input
            type="text"
            value={senderAccountNumber}
            onChange={(e) => setSenderAccountNumber(e.target.value)}
            placeholder="Contoh: 8720192831"
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
            Nama Pemilik Rekening Pengirim *
          </label>
          <input
            type="text"
            required
            value={senderName}
            onChange={(e) => setSenderName(e.target.value)}
            placeholder="Nama sesuai rekening pengirim"
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1.5">
            Nominal Transfer (Tagihan: {formatRupiah(order.total_amount)}) *
          </label>
          <input
            type="number"
            min={1}
            required
            value={transferAmount}
            onChange={(e) => setTransferAmount(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm font-bold text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-600"
          />
        </div>
      </div>

      {/* Upload File atau URL Bukti Transfer */}
      <div className="space-y-3">
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-700">
          Unggah Foto Struk / Bukti Transfer *
        </label>

        <div className="p-4 rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 hover:border-amber-500 transition">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-stone-800">
                  Pilih file gambar bukti transfer dari perangkat Anda
                </p>
                <p className="text-xs text-stone-500">
                  Format JPG, PNG, atau WEBP (Maks. 2.5 MB)
                </p>
              </div>
            </div>
            <label className="cursor-pointer px-4 py-2 rounded-xl bg-stone-900 hover:bg-amber-700 text-white text-xs font-semibold transition shrink-0">
              Pilih File Foto
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-xs text-stone-500 mb-1">
            Atau tempel URL gambar bukti transfer (atau gunakan contoh struk):
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={proofImageUrl}
              onChange={(e) => setProofImageUrl(e.target.value)}
              placeholder="https://... atau data:image/..."
              className="flex-1 px-3.5 py-2 rounded-xl border border-stone-300 bg-white text-xs text-stone-800"
            />
            <button
              type="button"
              onClick={() =>
                setProofImageUrl(
                  'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=600&q=80'
                )
              }
              className="px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold shrink-0"
            >
              Gunakan Contoh Struk
            </button>
          </div>
        </div>

        {proofImageUrl && (
          <div className="mt-3 p-3 rounded-xl bg-white border border-stone-200 inline-block">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-600 mb-2">
              <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
              Pratinjau Bukti Pembayaran:
            </div>
            <img
              src={proofImageUrl}
              alt="Bukti Transfer"
              className="max-h-56 rounded-lg object-contain border border-stone-100"
            />
          </div>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 px-6 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow-md transition disabled:opacity-50"
      >
        {submitting
          ? 'Mengirim Bukti Pembayaran...'
          : 'Kirim Bukti Pembayaran Sekarang'}
      </button>
    </form>
  );
}
