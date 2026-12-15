import React, { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  Coffee,
  MapPin,
  ShieldCheck,
  Package,
  Flame,
  Scale,
  Sparkles,
} from 'lucide-react';
import { getProductBySlug } from '@/backend/services/catalog.service';
import { formatRupiah } from '@/frontend/lib/format';
import { Product } from '@/shared/types/product';

// TODO: Ganti dengan <VariantSelector product={product} /> dari
// '@/frontend/components/catalog/VariantSelector' setelah modul varian & keranjang digabung.
function ProductVariantsPreview({ product }: { product: Product }) {
  const variants = product.variants || [];
  const lowestPrice =
    variants.length > 0
      ? Math.min(...variants.map((v) => v.price))
      : product.base_price;

  return (
    <div className="space-y-4">
      <div className="flex items-baseline justify-between gap-4 pb-3 border-b border-stone-100">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-stone-400 block">
            Harga Mulai Dari
          </span>
          <span className="text-2xl sm:text-3xl font-extrabold text-amber-800">
            {formatRupiah(lowestPrice)}
          </span>
        </div>
        <span
          className={`px-3 py-1 rounded-full text-xs font-bold ${
            product.is_available
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {product.is_available ? 'Tersedia' : 'Tidak Tersedia'}
        </span>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-600">
            Pilihan Varian Tersedia ({variants.length})
          </h2>
        </div>

        {variants.length === 0 ? (
          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-500">
            Belum ada varian aktif untuk produk ini.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5">
            {variants.map((variant) => {
              const inStock = variant.stock > 0;
              return (
                <div
                  key={variant.id}
                  className="p-4 rounded-2xl border border-stone-200 bg-stone-50/70 hover:border-amber-400 hover:bg-amber-50/30 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm text-stone-900">
                        {variant.name}
                      </span>
                      {variant.sku && (
                        <span className="text-[11px] font-mono text-stone-400">
                          {variant.sku}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[11px] text-stone-600">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-stone-200">
                        <Flame className="w-3 h-3 text-amber-600" />
                        {variant.temperature}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-stone-200">
                        <Scale className="w-3 h-3 text-amber-600" />
                        {variant.size}
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-stone-200">
                        <Sparkles className="w-3 h-3 text-amber-600" />
                        {variant.sugar_level}
                      </span>
                    </div>
                  </div>

                  <div className="sm:text-right shrink-0 flex sm:flex-col items-center sm:items-end justify-between gap-1">
                    <span className="font-extrabold text-base text-amber-800">
                      {formatRupiah(variant.price)}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        inStock
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      <Package className="w-3 h-3" />
                      {inStock ? `Stok: ${variant.stock}` : 'Habis'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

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

          <ProductVariantsPreview product={product} />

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
