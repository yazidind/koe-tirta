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
