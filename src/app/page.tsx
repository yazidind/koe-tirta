import React, { Suspense } from 'react';
import Link from 'next/link';
import {
  Coffee,
  Sparkles,
  CreditCard,
  MapPin,
  ArrowRight,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { query } from '@/backend/lib/db';
import { formatCurrency } from '@/frontend/lib/format';

interface FeaturedCategory {
  id: number;
  name: string;
  slug: string;
}

interface FeaturedProduct {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  base_price: string | number;
  image_url: string | null;
  category_name: string;
  min_price: string | number;
  total_stock: string | number;
  variant_count: string | number;
}

// TODO: Ganti dengan getAllCategories/getAllProducts dari '@/backend/services/catalog.service'
// dan komponen ProductCard dari '@/frontend/components/catalog/ProductCard' setelah modul katalog digabung.
async function getFeaturedCatalog(): Promise<{
  categories: FeaturedCategory[];
  products: FeaturedProduct[];
}> {
  try {
    const [categoriesRes, productsRes] = await Promise.all([
      query<FeaturedCategory>(
        `SELECT id, name, slug
         FROM categories
         WHERE is_active = TRUE
         ORDER BY id ASC`
      ),
      query<FeaturedProduct>(
        `SELECT
           p.id,
           p.name,
           p.slug,
           p.description,
           p.base_price,
           p.image_url,
           c.name AS category_name,
           COALESCE(MIN(pv.price), p.base_price) AS min_price,
           COALESCE(SUM(pv.stock), 0) AS total_stock,
           COUNT(pv.id) AS variant_count
         FROM products p
         JOIN categories c ON c.id = p.category_id
         LEFT JOIN product_variants pv
           ON pv.product_id = p.id AND pv.is_active = TRUE
         WHERE p.is_available = TRUE
         GROUP BY p.id, c.name
         ORDER BY p.id ASC`
      ),
    ]);

    return {
      categories: categoriesRes.rows,
      products: productsRes.rows,
    };
  } catch (err) {
    console.error('Gagal memuat katalog unggulan beranda:', err);
    return { categories: [], products: [] };
  }
}

function FeaturedProductCard({ product }: { product: FeaturedProduct }) {
  const price = Number(product.min_price || product.base_price || 0);
  const stock = Number(product.total_stock || 0);
  const variantCount = Number(product.variant_count || 0);

  return (
    <Link
      href={`/produk/${product.slug}`}
      className="group hover-card-lift bg-white rounded-3xl border border-stone-200 hover:border-amber-400 overflow-hidden flex flex-col shadow-2xs"
    >
      <div className="relative h-48 bg-stone-100 overflow-hidden">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-stone-400">
            <Coffee className="w-10 h-10" />
          </div>
        )}
        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-stone-950/80 backdrop-blur-xs text-[11px] font-semibold text-amber-300">
          {product.category_name}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          <h3 className="font-bold text-base text-stone-900 group-hover:text-amber-800 transition-colors line-clamp-2">
            {product.name}
          </h3>
          {product.description && (
            <p className="text-xs text-stone-600 leading-relaxed line-clamp-2">
              {product.description}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-stone-100 flex items-end justify-between gap-2">
          <div>
            <span className="block text-[11px] text-stone-400">Mulai dari</span>
            <span className="text-base font-extrabold text-amber-800">
              {formatCurrency(price)}
            </span>
          </div>
          <span
            className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
              stock > 0
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-stone-100 text-stone-500'
            }`}
          >
            {variantCount > 0 ? `${variantCount} Varian` : 'Tersedia'}
          </span>
        </div>
      </div>
    </Link>
  );
}

async function FeaturedCatalogSection() {
  const { categories, products } = await getFeaturedCatalog();
  const featured = products.slice(0, 4);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-700">
            <Sparkles className="w-3.5 h-3.5" />
            Biji Kopi Pilihan Roaster
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-stone-900">
            Koleksi Coffee Beans KoeTirta
          </h2>
        </div>
        <Link
          href="/katalog"
          className="group inline-flex items-center gap-2 text-sm font-bold text-amber-800 hover:text-amber-600"
        >
          <span>Lihat Seluruh Katalog ({products.length} Beans)</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
        </Link>
      </div>

      {/* Category Pills */}
      {categories.length > 0 && (
        <div className="flex flex-wrap gap-2.5 mb-8">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/katalog?category=${cat.slug}`}
              className="px-4 py-2 rounded-full bg-white border border-stone-200 hover:border-amber-500 hover:bg-amber-50/60 text-xs font-semibold text-stone-700 hover:text-amber-900 hover:-translate-y-1 hover:shadow-md transition-all duration-200"
            >
              {cat.name}
            </Link>
          ))}
        </div>
      )}

      {featured.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((product) => (
            <FeaturedProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
          Katalog kopi sedang disiapkan. Silakan kunjungi halaman katalog untuk
          melihat pembaruan terbaru.
        </div>
      )}
    </section>
  );
}

export default function HomePage() {
  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-stone-950 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-25 bg-[radial-gradient(circle_at_top_right,#d97706,transparent_55%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-semibold hover:bg-amber-500/25 transition">
              <Coffee className="w-3.5 h-3.5" />
              <span>Pesan Online • Bayar Transfer • Ambil Tanpa Antre</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight">
              Biji Kopi Sangrai Segar dari{' '}
              <span className="text-amber-400">KoeTirta</span>
            </h1>

            <p className="text-base sm:text-lg text-stone-300 max-w-2xl leading-relaxed">
              Pilih biji kopi untuk filter, espresso, single origin Nusantara,
              hingga microlot spesial. Tentukan berat kemasan dan tingkat
              gilingan sesuai alat seduh Anda.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/katalog"
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shadow-lg hover:shadow-amber-500/30 hover:-translate-y-1 transition-all duration-200"
              >
                <span>Jelajahi Katalog Kopi</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/pesanan"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-100 font-semibold text-sm border border-stone-700 hover:border-stone-500 hover:-translate-y-1 transition-all duration-200"
              >
                <span>Lacak Pesanan Saya</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="group relative rounded-3xl overflow-hidden border border-stone-800 hover:border-amber-500/50 shadow-2xl bg-stone-900 p-6 space-y-5 animate-float-slow transition-colors duration-300">
              <div className="overflow-hidden rounded-2xl">
                <img
                  src="https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=80"
                  alt="Ethiopia Yirgacheffe Kochere (Filter)"
                  className="w-full h-64 object-cover rounded-2xl group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs uppercase tracking-wider text-amber-400 font-bold">
                    Filter Beans Favorit
                  </span>
                  <h3 className="text-xl font-bold text-white">
                    Ethiopia Yirgacheffe Kochere
                  </h3>
                </div>
                <Link
                  href="/produk/ethiopia-yirgacheffe-kochere"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shrink-0 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-amber-500/30 transition-all"
                >
                  Lihat Beans • Rp 115.000
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Alur Pemesanan */}
      <section className="bg-white border-b border-stone-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="group hover-card-lift p-5 rounded-2xl bg-stone-50 hover:bg-white border border-stone-200/80 hover:border-amber-300 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-100 group-hover:bg-amber-600 text-amber-800 group-hover:text-white flex items-center justify-center shrink-0 font-bold group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                <Coffee className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-stone-900 group-hover:text-amber-800 transition-colors">
                  1. Pilih Katalog & Varian
                </h3>
                <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                  Tentukan kategori filter atau espresso, berat kemasan, serta
                  pilihan whole bean atau giling.
                </p>
              </div>
            </div>

            <div className="group hover-card-lift p-5 rounded-2xl bg-stone-50 hover:bg-white border border-stone-200/80 hover:border-amber-300 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-100 group-hover:bg-amber-600 text-amber-800 group-hover:text-white flex items-center justify-center shrink-0 font-bold group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-stone-900 group-hover:text-amber-800 transition-colors">
                  2. Tentukan Jam Pickup
                </h3>
                <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                  Checkout pesanan Anda dan pilih estimasi waktu pengambilan di
                  gerai KoeTirta.
                </p>
              </div>
            </div>

            <div className="group hover-card-lift p-5 rounded-2xl bg-stone-50 hover:bg-white border border-stone-200/80 hover:border-amber-300 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-100 group-hover:bg-amber-600 text-amber-800 group-hover:text-white flex items-center justify-center shrink-0 font-bold group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-stone-900 group-hover:text-amber-800 transition-colors">
                  3. Transfer & Upload Bukti
                </h3>
                <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                  Bayar melalui transfer bank BCA/Mandiri/BRI dan unggah foto
                  bukti transfer.
                </p>
              </div>
            </div>

            <div className="group hover-card-lift p-5 rounded-2xl bg-stone-50 hover:bg-white border border-stone-200/80 hover:border-amber-300 flex items-start gap-4">
              <div className="w-11 h-11 rounded-xl bg-amber-100 group-hover:bg-amber-600 text-amber-800 group-hover:text-white flex items-center justify-center shrink-0 font-bold group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-stone-900 group-hover:text-amber-800 transition-colors">
                  4. Ambil di Lokasi KoeTirta
                </h3>
                <p className="mt-1 text-xs text-stone-600 leading-relaxed">
                  Setelah status &ldquo;Siap Diambil&rdquo;, tunjukkan nomor
                  pesanan di Pickup Bar kami.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Catalog */}
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 py-16 text-center text-stone-500 text-sm">
            Memuat katalog menu kopi KoeTirta...
          </div>
        }
      >
        <FeaturedCatalogSection />
      </Suspense>

      {/* Banner Info Role & Keamanan */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="hover-card-lift rounded-3xl bg-stone-900 text-white p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 border border-stone-800 hover:border-amber-500/40">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400">
              <ShieldCheck className="w-4 h-4" />
              Terintegrasi Google OAuth 2.0 & Neon PostgreSQL
            </div>
            <h3 className="text-xl sm:text-2xl font-bold">
              Sudah Siap Memesan Kopi Hari Ini?
            </h3>
            <p className="text-sm text-stone-300 max-w-xl">
              Masuk dengan akun Google Anda untuk menyimpan riwayat pesanan,
              memantau status racikan barista secara real-time, atau mengelola
              toko sesuai role Anda.
            </p>
          </div>
          <Link
            href="/login"
            className="px-6 py-3.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold text-sm shrink-0 hover:-translate-y-1 hover:shadow-lg hover:shadow-amber-500/30 transition-all"
          >
            Masuk dengan Google
          </Link>
        </div>
      </section>
    </div>
  );
}
