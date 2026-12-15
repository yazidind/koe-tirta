import React from 'react';
import { RoleName } from '@/shared/types/user';

const ROLE_STYLES: Record<RoleName, string> = {
  superadmin: 'bg-rose-100 text-rose-800 border-rose-200',
  admin: 'bg-amber-100 text-amber-800 border-amber-200',
  customer: 'bg-stone-100 text-stone-700 border-stone-200',
};

export function RoleBadge({ role }: { role: RoleName }) {
  const style = ROLE_STYLES[role] || ROLE_STYLES.customer;
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[11px] font-bold uppercase tracking-wide ${style}`}
    >
      {role}
    </span>
  );
}
