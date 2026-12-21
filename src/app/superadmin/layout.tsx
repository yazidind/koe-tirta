/**
 * Modul: Proteksi Hak Akses Server & Layout RBAC (Yazid Indra Sangun)
 * AI Prompt: "Buatkan server layout proteksi src/app/superadmin/layout.tsx yang memeriksa sesi dan role superadmin di sisi server pada setiap request halaman /superadmin/*."
 */

import React, { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/backend/lib/auth';
import { AccessDeniedCard } from '@/frontend/components/layout/AccessDeniedCard';

async function SuperadminAuthGuard({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();

  if (!user) {
    redirect('/login?error=auth_required&redirect=/superadmin/users');
  }

  if (user.role_name !== 'superadmin') {
    return (
      <AccessDeniedCard
        requiredRole="superadmin"
        currentRole={user.role_name}
        targetPath={user.role_name === 'admin' ? '/admin' : '/katalog'}
      />
    );
  }

  return <>{children}</>;
}

export default function SuperadminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-stone-500">
          Memverifikasi hak akses superadmin...
        </div>
      }
    >
      <SuperadminAuthGuard>{children}</SuperadminAuthGuard>
    </Suspense>
  );
}
