/**
 * Modul: Fondasi Bersama (Kelompok 2) (Kelompok 2)
 * AI Prompt: "Buatkan fungsi format utilitas frontend untuk format mata uang Rupiah, tanggal lokal Indonesia, label status pesanan/pembayaran, dan info rekening bank."
 */

import { OrderStatus, PaymentStatus } from '@/shared/types/order';
import { RoleName } from '@/shared/types/user';

export interface BankAccount {
  bank: string;
  accountNumber: string;
  accountHolder: string;
}

export const BANK_ACCOUNTS: BankAccount[] = [
  {
    bank: 'BCA',
    accountNumber: '8720-1928-31',
    accountHolder: 'KoeTirta Coffee Roastery',
  },
  {
    bank: 'Mandiri',
    accountNumber: '1400-0293-8192-0',
    accountHolder: 'KoeTirta Coffee Roastery',
  },
  {
    bank: 'BRI',
    accountNumber: '0341-0100-4829-301',
    accountHolder: 'KoeTirta Coffee Roastery',
  },
];

export function formatDate(dateInput?: string | Date | null): string {
  if (!dateInput) return '-';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return String(dateInput);

  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatCurrency(amount: number | string): string {
  const num = Number(amount);
  if (Number.isNaN(num)) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatRupiah(amount: number | string): string {
  return formatCurrency(amount);
}

export function getOrderStatusLabel(status: OrderStatus): {
  label: string;
  color: string;
  description: string;
} {
  switch (status) {
    case 'pending_payment':
      return {
        label: 'Menunggu Pembayaran',
        color: 'bg-amber-100 text-amber-800 border-amber-200',
        description:
          'Silakan lakukan transfer bank sesuai total tagihan dan unggah bukti pembayaran agar pesanan dapat segera diproses.',
      };
    case 'waiting_verification':
      return {
        label: 'Menunggu Verifikasi',
        color: 'bg-sky-100 text-sky-800 border-sky-200',
        description:
          'Bukti pembayaran Anda telah diterima dan sedang diverifikasi oleh kasir/admin KoeTirta.',
      };
    case 'processing':
      return {
        label: 'Sedang Diproses',
        color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        description:
          'Pembayaran terverifikasi! Pesanan kopi Anda sedang disiapkan dan dikemas oleh tim roastery kami.',
      };
    case 'ready_for_pickup':
      return {
        label: 'Siap Diambil',
        color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        description:
          'Pesanan Anda sudah siap! Silakan datang ke Pickup Bar KoeTirta untuk mengambil pesanan Anda.',
      };
    case 'completed':
      return {
        label: 'Selesai',
        color: 'bg-stone-100 text-stone-700 border-stone-200',
        description:
          'Pesanan telah selesai diambil. Terima kasih telah berbelanja di KoeTirta Roastery!',
      };
    case 'cancelled':
      return {
        label: 'Dibatalkan',
        color: 'bg-red-100 text-red-700 border-red-200',
        description:
          'Pesanan ini telah dibatalkan dan stok varian produk telah dikembalikan.',
      };
    default:
      return {
        label: status,
        color: 'bg-stone-100 text-stone-700 border-stone-200',
        description: 'Status pesanan sedang diperbarui.',
      };
  }
}

export function getPaymentStatusLabel(status: PaymentStatus): {
  label: string;
  color: string;
} {
  switch (status) {
    case 'pending':
      return {
        label: 'Menunggu Verifikasi',
        color: 'bg-amber-100 text-amber-800 border-amber-200',
      };
    case 'verified':
      return {
        label: 'Terverifikasi',
        color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      };
    case 'rejected':
      return {
        label: 'Ditolak',
        color: 'bg-red-100 text-red-700 border-red-200',
      };
    default:
      return {
        label: status,
        color: 'bg-stone-100 text-stone-700 border-stone-200',
      };
  }
}

export function getRoleBadgeColor(role: RoleName): string {
  switch (role) {
    case 'superadmin':
      return 'bg-rose-100 text-rose-800 border-rose-200';
    case 'admin':
      return 'bg-amber-100 text-amber-800 border-amber-200';
    case 'customer':
    default:
      return 'bg-stone-100 text-stone-700 border-stone-200';
  }
}
