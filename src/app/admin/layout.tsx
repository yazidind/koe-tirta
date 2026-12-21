/**
 * Modul: Proteksi Hak Akses Server & Layout RBAC (Yazid Indra Sangun)
 * AI Prompt: "Buatkan server layout proteksi src/app/admin/layout.tsx yang memeriksa sesi dan role pengguna di sisi server pada setiap request halaman /admin/*; arahkan ke /login jika belum login dan tampilkan 403 Akses Ditolak jika role bukan admin atau superadmin."
 */

import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/backend/lib/auth';
import { AccessDeniedCard } from '@/frontend/components/layout/AccessDeniedCard';

async function AdminAuthGuard({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();

  if (!user) {
    redirect('/login?error=auth_required&redirect=/admin');
  }

  if (user.role_name !== 'admin' && user.role_name !== 'superadmin') {
    return (
      <AccessDeniedCard
        requiredRole="admin atau superadmin"
        currentRole={user.role_name}
        targetPath="/katalog"
      />
    );
  }

  return <>{children}</>;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-stone-500">
          Memverifikasi hak akses panel admin...
        </div>
      }
    >
      <AdminAuthGuard>{children}</AdminAuthGuard>
    </Suspense>
  );
}
