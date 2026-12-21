/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan halaman detail produk berdasarkan slug (U3) yang menampilkan informasi lengkap produk kopi, gambar, deskripsi, dan komponen pemilih varian."
 */

import React, { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Coffee,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { getProductBySlug } from '@/backend/services/catalog.service';
import { VariantSelector } from '@/frontend/components/catalog/VariantSelector';
import { Product } from '@/shared/types/product';

async function ProductDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let product: Product | null = null;
  try {
    product = await getProductBySlug(slug);
  } catch (err) {
    console.error('Gagal memuat detail produk:', err);
  }

  if (!product) {
    notFound();
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-6">
        <Link
          href="/katalog"
          className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-amber-700 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Katalog Kopi</span>
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-stone-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Gambar Produk */}
        <div className="lg:col-span-5 bg-stone-100 relative min-h-[340px]">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-stone-400">
              <Coffee className="w-16 h-16" />
            </div>
          )}
          {product.category_name && (
            <span className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full text-xs font-bold bg-stone-950/85 text-amber-300">
              {product.category_name}
            </span>
          )}
        </div>

        {/* Informasi & Pemilihan Varian */}
        <div className="lg:col-span-7 p-6 sm:p-10 space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              Detail Produk & Varian (Halaman U3)
            </span>
            <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-stone-900">
              {product.name}
            </h1>
            <p className="mt-3 text-sm sm:text-base text-stone-600 leading-relaxed">
              {product.description ||
                'Biji kopi sangrai segar pilihan terbaik dari KoeTirta Roastery.'}
            </p>
          </div>

          <VariantSelector product={product} />

          <div className="pt-4 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-stone-600">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Ambil langsung di Pickup Bar KoeTirta</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Biji kopi segar & stok terjamin real-time</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl mx-auto px-4 py-16 text-center text-stone-500 text-sm">
          Memuat detail produk dan varian...
        </div>
      }
    >
      <ProductDetailContent params={props.params} />
    </Suspense>
  );
}
