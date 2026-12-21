/**
 * Modul: Fondasi Bersama (Kelompok 2) (Kelompok 2)
 * AI Prompt: "Buatkan root layout Next.js App Router dengan font Geist, CartProvider, Navbar, Footer, dan metadata aplikasi KoeTirta."
 */

import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Navbar } from '@/frontend/components/layout/Navbar';
import { Footer } from '@/frontend/components/layout/Footer';
import { PageTransition } from '@/frontend/components/layout/PageTransition';
import { CartProvider } from '@/frontend/components/ui/CartContext';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'KoeTirta — Sistem Pemesanan Kopi Berbasis Web',
  description:
    'Sistem pemesanan kopi berbasis web untuk melihat katalog, memilih varian kopi, melakukan checkout, membayar melalui transfer bank, dan mengambil pesanan di lokasi KoeTirta.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#faf8f5] text-stone-900">
        <CartProvider>
          <Suspense
            fallback={
              <div className="sticky top-0 z-40 h-16 bg-stone-950/90 border-b border-stone-800/80" />
            }
          >
            <Navbar />
          </Suspense>
          <Suspense fallback={<div className="flex-1 flex flex-col" />}>
            <PageTransition>
              <main className="flex-1 flex flex-col">{children}</main>
            </PageTransition>
          </Suspense>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
