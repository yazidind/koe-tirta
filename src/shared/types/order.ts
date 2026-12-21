/**
 * Modul: Varian, Stok & Pesanan (Yazid Indra Sangun)
 * AI Prompt: "Buatkan definisi tipe TypeScript Order, OrderItem, Payment, OrderStatus, dan PaymentStatus sesuai skema database Tugas 6."
 */

export type OrderStatus =
  | 'pending_payment'
  | 'waiting_verification'
  | 'processing'
  | 'ready_for_pickup'
  | 'completed'
  | 'cancelled';

export type PaymentStatus = 'pending' | 'verified' | 'rejected';

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number;
  variant_id: number;
  product_name: string;
  variant_name: string;
  price: number;
  quantity: number;
  subtotal: number;
  notes: string | null;
  image_url?: string | null;
  created_at: string;
}

export interface Payment {
  id: number;
  order_id: number;
  order_number?: string;
  customer_name?: string;
  order_total?: number;
  order_status?: OrderStatus;
  bank_name: string;
  sender_name: string;
  sender_account_number: string | null;
  transfer_amount: number;
  proof_image_url: string;
  status: PaymentStatus;
  admin_notes: string | null;
  verified_by: number | null;
  verified_by_name?: string | null;
  verified_at: string | null;
  transfer_date: string;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number;
  user_email?: string;
  customer_name: string;
  customer_phone: string;
  pickup_time: string | null;
  notes: string | null;
  total_amount: number;
  status: OrderStatus;
  items?: OrderItem[];
  payment?: Payment | null;
  item_count?: number;
  created_at: string;
  updated_at: string;
}

export interface CreateOrderPayload {
  customer_name: string;
  customer_phone: string;
  pickup_time: string;
  notes?: string;
  items: {
    product_id: number;
    variant_id: number;
    quantity: number;
    notes?: string;
  }[];
}

export interface SubmitPaymentPayload {
  bank_name: string;
  sender_name: string;
  sender_account_number?: string;
  transfer_amount: number;
  proof_image_url: string;
}
