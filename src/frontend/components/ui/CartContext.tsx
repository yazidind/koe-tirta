'use client';

/**
 * Modul: Checkout & Pembayaran (Alfredo Budi Dwi S)
 * AI Prompt: "Buatkan React Context CartContext.tsx untuk menyimpan, menambah, mengubah jumlah, dan menghapus item keranjang belanja pelanggan dengan persistensi localStorage."
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { CartItem } from '@/shared/types/product';

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  addToCart: (item: CartItem) => void;
  updateQuantity: (variantId: number, quantity: number) => void;
  updateNotes: (variantId: number, notes: string) => void;
  removeFromCart: (variantId: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

const CART_STORAGE_KEY = 'koetirta_cart_v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = localStorage.getItem(CART_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            setItems(parsed);
          }
        }
      } catch {
        // ignore storage errors
      }
      setLoaded(true);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore storage errors
    }
  }, [items, loaded]);

  const addToCart = (newItem: CartItem) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.variant_id === newItem.variant_id
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        const current = updated[existingIndex];
        const nextQty = Math.min(
          current.quantity + newItem.quantity,
          newItem.max_stock
        );
        updated[existingIndex] = {
          ...current,
          price: newItem.price,
          max_stock: newItem.max_stock,
          quantity: nextQty,
          notes: newItem.notes || current.notes,
        };
        return updated;
      }
      const initialQty = Math.min(Math.max(1, newItem.quantity), newItem.max_stock);
      return [...prev, { ...newItem, quantity: initialQty }];
    });
  };

  const updateQuantity = (variantId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(variantId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.variant_id === variantId
          ? { ...item, quantity: Math.min(quantity, item.max_stock) }
          : item
      )
    );
  };

  const updateNotes = (variantId: number, notes: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.variant_id === variantId ? { ...item, notes } : item
      )
    );
  };

  const removeFromCart = (variantId: number) => {
    setItems((prev) => prev.filter((i) => i.variant_id !== variantId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);
  const totalPrice = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalPrice,
        addToCart,
        updateQuantity,
        updateNotes,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
