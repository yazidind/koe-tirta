/**
 * Modul: Fondasi Bersama (Kelompok 2) (Kelompok 2)
 * AI Prompt: "Buatkan komponen StatusBadge.tsx untuk menampilkan label warna status pesanan, status pembayaran, dan role pengguna secara konsisten."
 */

import React from 'react';
import {
  getOrderStatusLabel,
  getPaymentStatusLabel,
  getRoleBadgeColor,
} from '@/frontend/lib/format';
import { OrderStatus, PaymentStatus } from '@/shared/types/order';
import { RoleName } from '@/shared/types/user';

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const info = getOrderStatusLabel(status);
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${info.color}`}
    >
      {info.label}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const info = getPaymentStatusLabel(status);
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${info.color}`}
    >
      {info.label}
    </span>
  );
}

export function RoleBadge({ role }: { role: RoleName }) {
  const color = getRoleBadgeColor(role);
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider border ${color}`}
    >
      {role}
    </span>
  );
}
