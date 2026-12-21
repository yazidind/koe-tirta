/**
 * Modul: Autentikasi & Manajemen Role (Muhammad Arya S)
 * AI Prompt: "Buatkan definisi tipe TypeScript Role, User, SessionUser, dan RoleChangeLog sesuai skema database Tugas 6."
 */

export type RoleName = 'customer' | 'admin' | 'superadmin';

export interface Role {
  id: number;
  name: RoleName;
  description: string | null;
  created_at: string;
}

export interface User {
  id: number;
  google_id: string | null;
  name: string;
  email: string;
  avatar_url: string | null;
  phone: string | null;
  role_id: number;
  role_name: RoleName;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface RoleChangeLog {
  id: number;
  user_id: number;
  user_name: string;
  user_email: string;
  changed_by: number | null;
  changed_by_name: string | null;
  old_role_id: number;
  old_role_name: RoleName;
  new_role_id: number;
  new_role_name: RoleName;
  reason: string | null;
  created_at: string;
}

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  avatar_url: string | null;
  phone: string | null;
  role_id: number;
  role_name: RoleName;
}
