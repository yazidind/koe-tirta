/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan komponen kartu produk ProductCard.tsx untuk menampilkan gambar, kategori, harga dasar, status stok, dan tautan ke halaman detail produk."
 */

import React from 'react';
import Link from 'next/link';
import { Coffee, ArrowRight, CheckCircle2, XCircle } from 'lucide-react';
import { Product } from '@/shared/types/product';
import { formatRupiah } from '@/frontend/lib/format';

export function ProductCard({ product }: { product: Product }) {
  const hasStock = (product.total_stock ?? 1) > 0 && product.is_available;

  return (
    <div className="group bg-white rounded-2xl border border-stone-200/90 overflow-hidden shadow-xs hover:shadow-2xl hover:shadow-amber-900/12 hover:-translate-y-2 hover:border-amber-400 transition-all duration-300 flex flex-col">
      {/* Image Container */}
      <div className="relative h-52 bg-stone-100 overflow-hidden">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-stone-400">
            <Coffee className="w-12 h-12" />
          </div>
        )}

        {/* Gradient Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Category Pill */}
        {product.category_name && (
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full text-xs font-semibold bg-stone-950/80 text-amber-300 backdrop-blur-xs shadow-sm">
            {product.category_name}
          </span>
        )}

        {/* Availability Pill */}
        <span
          className={`absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 backdrop-blur-xs shadow-sm ${
            hasStock
              ? 'bg-emerald-950/85 text-emerald-300'
              : 'bg-red-950/85 text-red-300'
          }`}
        >
          {hasStock ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" />
              Tersedia
            </>
          ) : (
            <>
              <XCircle className="w-3.5 h-3.5" />
              Habis
            </>
          )}
        </span>
      </div>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-lg text-stone-900 group-hover:text-amber-700 transition-colors duration-200 line-clamp-1">
            {product.name}
          </h3>
          <p className="mt-1.5 text-sm text-stone-600 line-clamp-2 leading-relaxed">
            {product.description || 'Biji kopi sangrai pilihan khas KoeTirta Roastery.'}
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between">
          <div>
            <span className="text-[11px] uppercase tracking-wider text-stone-400 block">
              Mulai dari
            </span>
            <span className="text-lg font-extrabold text-amber-800 group-hover:text-amber-600 transition-colors">
              {formatRupiah(product.base_price)}
            </span>
          </div>

          <Link
            href={`/produk/${product.slug}`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-900 group-hover:bg-amber-600 text-white text-xs font-semibold shadow-xs group-hover:shadow-md group-hover:shadow-amber-600/25 transition-all duration-300"
          >
            <span>Lihat Detail</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform duration-300" />
          </Link>
        </div>
      </div>
    </div>
  );
}
