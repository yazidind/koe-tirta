/**
 * Modul: Manajemen Katalog (Daeven Natan S M)
 * AI Prompt: "Buatkan halaman katalog kopi publik (U2) yang membaca data kategori dan produk dari PostgreSQL dengan fitur pencarian kata kunci dan filter kategori."
 */

import React, { Suspense } from 'react';
import Link from 'next/link';
import { Coffee, Search, SlidersHorizontal } from 'lucide-react';
import { getAllCategories, getAllProducts } from '@/backend/services/catalog.service';
import { ProductCard } from '@/frontend/components/catalog/ProductCard';
import { Category, Product } from '@/shared/types/product';

async function CatalogContent({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; search?: string }>;
}) {
  const params = await searchParams;
  const activeCategory = params.category || 'all';
  const searchQuery = params.search || '';

  let categories: Category[] = [];
  let products: Product[] = [];

  try {
    [categories, products] = await Promise.all([
      getAllCategories(true),
      getAllProducts({
        categorySlug: activeCategory,
        search: searchQuery,
        onlyAvailable: false,
      }),
    ]);
  } catch (err) {
    console.error('Gagal memuat katalog produk:', err);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header Banner */}
      <div className="bg-stone-900 text-white rounded-3xl p-8 sm:p-10 mb-8 border border-stone-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-400">
            <Coffee className="w-3.5 h-3.5" />
            Halaman Katalog Kopi (U2)
          </span>
          <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold">
            Katalog Biji Kopi KoeTirta
          </h1>
          <p className="mt-2 text-sm text-stone-300 max-w-xl">
            Temukan biji kopi sangrai segar untuk seduhan filter, espresso,
            single origin Nusantara, hingga microlot eksotis. Sesuaikan berat
            kemasan dan tipe gilingan sebelum checkout.
          </p>
        </div>

        {/* Search Form */}
        <form action="/katalog" method="GET" className="w-full md:w-80">
          {activeCategory !== 'all' && (
            <input type="hidden" name="category" value={activeCategory} />
          )}
          <div className="relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              name="search"
              defaultValue={searchQuery}
              placeholder="Cari filter, espresso, gayo, ethiopia, robusta..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-stone-800 border border-stone-700 text-sm text-white placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </form>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-stone-500 mr-2 shrink-0">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Kategori:
        </span>
        <Link
          href="/katalog"
          className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 transition ${
            activeCategory === 'all'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'bg-white text-stone-700 border border-stone-200 hover:border-amber-400'
          }`}
        >
          Semua Beans
        </Link>
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/katalog?category=${cat.slug}${
              searchQuery ? `&search=${encodeURIComponent(searchQuery)}` : ''
            }`}
            className={`px-4 py-2 rounded-full text-xs font-bold shrink-0 transition ${
              activeCategory === cat.slug
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-white text-stone-700 border border-stone-200 hover:border-amber-400'
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200 p-12 text-center space-y-3">
          <Coffee className="w-12 h-12 text-stone-400 mx-auto" />
          <h3 className="text-lg font-bold text-stone-800">
            Menu Tidak Ditemukan
          </h3>
          <p className="text-sm text-stone-500 max-w-md mx-auto">
            Tidak ada produk kopi yang cocok dengan filter pencarian Anda.
          </p>
          <Link
            href="/katalog"
            className="inline-block px-5 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-bold"
          >
            Reset Filter Katalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function KatalogPage(props: {
  searchParams: Promise<{ category?: string; search?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-stone-500 text-sm">
          Memuat katalog produk KoeTirta...
        </div>
      }
    >
      <CatalogContent searchParams={props.searchParams} />
    </Suspense>
  );
}
