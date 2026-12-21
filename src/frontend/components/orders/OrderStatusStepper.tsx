/**
 * Modul: Varian, Stok & Pesanan (Yazid Indra Sangun)
 * AI Prompt: "Buatkan komponen OrderStatusStepper.tsx untuk memvisualisasikan progres tahapan status pesanan kopi dari menunggu pembayaran hingga selesai diambil."
 */

import React from 'react';
import {
  CreditCard,
  Clock,
  Coffee,
  PackageCheck,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { OrderStatus } from '@/shared/types/order';

const STEPS: {
  key: OrderStatus;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'pending_payment', label: 'Menunggu Bayar', icon: CreditCard },
  { key: 'waiting_verification', label: 'Verifikasi Kasir', icon: Clock },
  { key: 'processing', label: 'Sedang Diracik', icon: Coffee },
  { key: 'ready_for_pickup', label: 'Siap Diambil', icon: PackageCheck },
  { key: 'completed', label: 'Selesai', icon: CheckCircle2 },
];

export function OrderStatusStepper({ status }: { status: OrderStatus }) {
  if (status === 'cancelled') {
    return (
      <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-3 text-red-800">
        <XCircle className="w-6 h-6 text-red-600 shrink-0" />
        <div>
          <p className="font-bold text-sm">Pesanan Dibatalkan</p>
          <p className="text-xs text-red-700">
            Pesanan ini telah dibatalkan dan stok produk telah dikembalikan.
          </p>
        </div>
      </div>
    );
  }

  const activeIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="w-full py-3">
      <div className="grid grid-cols-5 gap-2">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isDone = index <= activeIdx;
          const isCurrent = index === activeIdx;

          return (
            <div key={step.key} className="flex flex-col items-center text-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition ${
                  isCurrent
                    ? 'bg-amber-600 border-amber-600 text-white ring-4 ring-amber-500/20'
                    : isDone
                    ? 'bg-emerald-600 border-emerald-600 text-white'
                    : 'bg-stone-100 border-stone-300 text-stone-400'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <span
                className={`mt-2 text-[11px] sm:text-xs font-semibold leading-tight ${
                  isCurrent
                    ? 'text-amber-800 font-bold'
                    : isDone
                    ? 'text-emerald-800'
                    : 'text-stone-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
