'use client';

/**
 * Modul: Autentikasi & Manajemen Role (Muhammad Arya S)
 * AI Prompt: "Buatkan halaman superadmin riwayat perubahan role (S2) yang mengambil audit log dari GET /api/role-logs dan menampilkannya dalam tabel terstruktur."
 */

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, History, ShieldCheck } from 'lucide-react';
import { RoleChangeLog } from '@/shared/types/user';
import { formatDate } from '@/frontend/lib/format';
import { RoleBadge } from '@/frontend/components/ui/StatusBadge';
import { AdminNav } from '@/frontend/components/layout/AdminNav';

export default function SuperadminRoleLogsPage() {
  const [logs, setLogs] = useState<RoleChangeLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  useEffect(() => {
    fetch('/api/role-logs')
      .then(async (res) => {
        if (res.status === 403) {
          setAccessDenied(true);
          return;
        }
        const json = await res.json();
        if (json.success) {
          setLogs(json.data || []);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (accessDenied) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-stone-200 p-10 text-center space-y-4">
          <ShieldCheck className="w-12 h-12 text-rose-600 mx-auto" />
          <h1 className="text-2xl font-extrabold text-stone-900">
            Area Khusus Superadmin
          </h1>
          <p className="text-sm text-stone-600">
            Silakan masuk sebagai <strong>superadmin</strong> untuk melihat
            audit log perubahan role pengguna.
          </p>
          <Link
            href="/login?redirect=/superadmin/riwayat-role"
            className="inline-block px-6 py-3 rounded-xl bg-rose-600 text-white font-bold text-sm"
          >
            Login sebagai Superadmin
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <AdminNav />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-700">
              Audit Log Keamanan (Halaman S2)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1 flex items-center gap-2.5">
              <History className="w-7 h-7 text-rose-700" />
              <span>Riwayat Perubahan Role Pengguna</span>
            </h1>
          </div>

          <Link
            href="/superadmin/users"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-bold transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Manajemen User (S1)</span>
          </Link>
        </div>

        <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-2xs">
          {loading ? (
            <div className="p-12 text-center text-sm text-stone-500">
              Memuat riwayat perubahan role...
            </div>
          ) : logs.length === 0 ? (
            <div className="p-12 text-center text-sm text-stone-500">
              Belum ada riwayat perubahan role.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 text-stone-600 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3.5">Waktu Perubahan</th>
                    <th className="px-6 py-3.5">Pengguna Target</th>
                    <th className="px-6 py-3.5">Perubahan Role</th>
                    <th className="px-6 py-3.5">Diubah Oleh</th>
                    <th className="px-6 py-3.5">Alasan / Keterangan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-stone-50/70">
                      <td className="px-6 py-4 text-xs font-mono text-stone-600 whitespace-nowrap">
                        {formatDate(log.created_at)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-stone-900">
                          {log.user_name}
                        </div>
                        <div className="text-xs text-stone-500">
                          {log.user_email}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="inline-flex items-center gap-2">
                          <RoleBadge role={log.old_role_name} />
                          <ArrowRight className="w-3.5 h-3.5 text-stone-400" />
                          <RoleBadge role={log.new_role_name} />
                        </div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-stone-800">
                        {log.changed_by_name || 'Sistem / Superadmin'}
                      </td>
                      <td className="px-6 py-4 text-xs text-stone-600">
                        {log.reason || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
