'use client';

/**
 * Modul: Autentikasi & Manajemen Role (Muhammad Arya S)
 * AI Prompt: "Buatkan halaman superadmin daftar pengguna (S1) yang menampilkan seluruh user dari database, form ubah role pengguna beserta alasan perubahan, dan validasi input wajib diisi di sisi tampilan."
 */

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  History,
  CheckCircle2,
  AlertCircle,
  Search,
} from 'lucide-react';
import { Role, User } from '@/shared/types/user';
import { formatDate } from '@/frontend/lib/format';
import { RoleBadge } from '@/frontend/components/ui/StatusBadge';
import { AdminNav } from '@/frontend/components/layout/AdminNav';

export default function SuperadminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newRoleId, setNewRoleId] = useState<number>(1);
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (roleFilter !== 'all') params.set('role', roleFilter);

      const res = await fetch(`/api/users?${params.toString()}`);
      if (res.status === 403) {
        setAccessDenied(true);
        return;
      }
      const json = await res.json();
      if (json.success && json.data) {
        setUsers(json.data.users || []);
        setRoles(json.data.roles || []);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const handleOpenRoleModal = (u: User) => {
    setSelectedUser(u);
    setNewRoleId(u.role_id);
    setReason('');
    setFeedback(null);
  };

  const handleChangeRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: selectedUser.id,
          new_role_id: newRoleId,
          reason:
            reason.trim() || 'Perubahan hak akses pengguna melalui Panel Superadmin',
        }),
      });
      const json = await res.json();
      if (!json.success) {
        setFeedback({ type: 'error', text: json.error || 'Gagal mengubah role.' });
      } else {
        setFeedback({
          type: 'success',
          text: `Role untuk ${selectedUser.name} berhasil diperbarui dan dicatat pada riwayat!`,
        });
        setSelectedUser(null);
        loadUsers();
      }
    } catch {
      setFeedback({ type: 'error', text: 'Terjadi kesalahan koneksi.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (accessDenied) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="bg-white rounded-3xl border border-stone-200 p-10 text-center space-y-4">
          <ShieldCheck className="w-12 h-12 text-rose-600 mx-auto" />
          <h1 className="text-2xl font-extrabold text-stone-900">
            Area Khusus Superadmin
          </h1>
          <p className="text-sm text-stone-600">
            Hanya pengguna dengan role <strong>superadmin</strong> yang dapat
            mengelola pengguna dan mengubah hak akses role.
          </p>
          <Link
            href="/login?redirect=/superadmin/users"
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
              Otorisasi & Manajemen Pengguna (Halaman S1)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 mt-1">
              Manajemen Pengguna & Hak Akses Role
            </h1>
          </div>

          <Link
            href="/superadmin/riwayat-role"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold shadow-xs transition"
          >
            <History className="w-4 h-4" />
            <span>Lihat Riwayat Perubahan Role (S2)</span>
          </Link>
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

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-2xl border border-stone-200 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadUsers();
            }}
            className="w-full sm:w-80 relative"
          >
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama atau email pengguna..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-300 text-sm"
            />
          </form>

          <div className="flex flex-wrap gap-1.5">
            {['all', 'customer', 'admin', 'superadmin'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase transition ${
                  roleFilter === r
                    ? 'bg-rose-700 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {r === 'all' ? 'Semua Role' : r}
              </button>
            ))}
          </div>
        </div>

        {/* Form Ubah Role jika ada user yang dipilih */}
        {selectedUser && (
          <form
            onSubmit={handleChangeRole}
            className="bg-rose-50/70 rounded-3xl border border-rose-200 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base text-stone-900">
                Ubah Role untuk: <span className="text-rose-800">{selectedUser.name}</span> ({selectedUser.email})
              </h2>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="text-xs font-bold text-stone-500 hover:text-stone-800"
              >
                Tutup ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                  Pilih Role Baru *
                </label>
                <select
                  value={newRoleId}
                  onChange={(e) => setNewRoleId(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm font-bold"
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name.toUpperCase()} — {r.description}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase text-stone-700 mb-1">
                  Alasan Perubahan Role (Dicatat ke Tabel role_change_logs) *
                </label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Contoh: Penugasan sebagai admin kasir shift sore..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 bg-white text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 rounded-xl bg-white border border-stone-300 text-xs font-bold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-white text-xs font-bold"
              >
                {submitting ? 'Menyimpan...' : 'Simpan & Catat Log Perubahan Role'}
              </button>
            </div>
          </form>
        )}

        {/* Tabel Users */}
        <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-2xs">
          {loading ? (
            <div className="p-12 text-center text-sm text-stone-500">
              Memuat daftar pengguna...
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-stone-50 text-stone-600 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3.5">Pengguna</th>
                    <th className="px-6 py-3.5">Email & Google ID</th>
                    <th className="px-6 py-3.5">Role Saat Ini</th>
                    <th className="px-6 py-3.5">Terdaftar</th>
                    <th className="px-6 py-3.5 text-right">Aksi Otorisasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-stone-50/70">
                      <td className="px-6 py-4">
                        <div className="font-bold text-stone-900">{u.name}</div>
                        <div className="text-xs text-stone-500">
                          {u.phone || 'Belum ada nomor telepon'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-stone-800 font-medium">{u.email}</div>
                        <div className="text-[11px] font-mono text-stone-400">
                          {u.google_id || 'OAuth Account'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <RoleBadge role={u.role_name} />
                      </td>
                      <td className="px-6 py-4 text-xs text-stone-500">
                        {formatDate(u.created_at)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleOpenRoleModal(u)}
                          className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-bold transition"
                        >
                          Ubah Role
                        </button>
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
