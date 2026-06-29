'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import ProductCard from '../../components/ProductCard';
import { Search, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react';

interface Product {
  _id: string;
  name: string;
  slug: string;
  price: number;
  category: string;
  images: string[];
  avgRating: number;
  model3dUrl?: string;
  arEnabled?: boolean;
}

interface ProductsResponse {
  products: Product[];
  total: number;
  pages: number;
  currentPage: number;
}

const CATEGORIES = ['All', 'Furniture', 'Electronics', 'Footwear', 'Decor'];
const SORT_OPTIONS = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Top Rated', value: 'rating_desc' },
];

export default function ProductsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  // Filter state synced with URL
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [debouncedSearch, setDebouncedSearch] = useState(search);
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchProducts = useCallback(async (page: number = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedSearch) params.set('search', debouncedSearch);
      if (category && category !== 'All') params.set('category', category);
      if (minPrice) params.set('minPrice', minPrice);
      if (maxPrice) params.set('maxPrice', maxPrice);
      if (sort) params.set('sort', sort);
      params.set('page', page.toString());
      params.set('limit', '12');

      // Update URL
      router.replace(`/products?${params.toString()}`, { scroll: false });

      const apiUrl = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5050/api'}/products?${params.toString()}`;
      const res = await fetch(apiUrl);
      const data: ProductsResponse = await res.json();

      setProducts(data.products || []);
      setTotalPages(data.pages || 1);
      setCurrentPage(data.currentPage || 1);
      setTotal(data.total || 0);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, category, minPrice, maxPrice, sort, router]);

  useEffect(() => {
    fetchProducts(1);
  }, [debouncedSearch, category, minPrice, maxPrice, sort]);

  const clearFilters = () => {
    setSearch('');
    setDebouncedSearch('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setSort('newest');
  };

  const hasActiveFilters = search || category !== 'All' || minPrice || maxPrice || sort !== 'newest';

  return (
    <div className="min-h-screen bg-[#0A0E1A] text-white px-6 py-12">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-10 flex flex-col gap-2">
          <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">Explore</span>
          <h1 className="text-4xl font-extrabold tracking-tight">3D Product Catalog</h1>
          <p className="text-gray-400 text-sm">
            {loading ? 'Loading...' : `Showing ${products.length} of ${total} products`}
          </p>
        </div>

        {/* Search + Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-3.5 w-4 h-4 text-gray-500" />
            <input
              type="text"
              id="products-search-input"
              placeholder="Search products, tags, categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl glassmorphism-input text-sm"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3.5 top-3.5 text-gray-500 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex gap-3">
            <select
              id="products-sort-select"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-4 py-3 rounded-xl glassmorphism-input text-sm min-w-[160px]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>

            <button
              onClick={() => setShowFilters(!showFilters)}
              id="products-filter-btn"
              className={`px-4 py-3 rounded-xl flex items-center gap-2 text-sm font-semibold transition-all border ${
                showFilters
                  ? 'bg-violet-600/20 border-violet-500/50 text-violet-300'
                  : 'glassmorphism-input border-white/10'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
              )}
            </button>
          </div>
        </div>

        {/* Expanded Filters Panel */}
        {showFilters && (
          <div className="mb-8 p-6 glassmorphism rounded-2xl border border-white/10 flex flex-col gap-6">
            {/* Category Pills */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Category</p>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    id={`category-filter-${cat.toLowerCase()}`}
                    onClick={() => setCategory(cat)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide border transition-all ${
                      category === cat
                        ? 'bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-500/20'
                        : 'bg-white/5 border-white/10 text-gray-300 hover:border-white/30'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-3">Price Range</p>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  id="products-min-price"
                  placeholder="Min $"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  className="w-32 px-3 py-2 rounded-xl glassmorphism-input text-xs"
                  min="0"
                />
                <span className="text-gray-500">—</span>
                <input
                  type="number"
                  id="products-max-price"
                  placeholder="Max $"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  className="w-32 px-3 py-2 rounded-xl glassmorphism-input text-xs"
                  min="0"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 transition-colors self-start"
              >
                <X className="w-3.5 h-3.5" />
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="glassmorphism rounded-2xl overflow-hidden animate-pulse">
                <div className="bg-gray-800 aspect-square" />
                <div className="p-5 flex flex-col gap-3">
                  <div className="h-2.5 bg-gray-800 rounded-full w-16" />
                  <div className="h-4 bg-gray-800 rounded-full w-3/4" />
                  <div className="h-3 bg-gray-800 rounded-full w-1/3" />
                  <div className="h-10 bg-gray-800 rounded-full w-full mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-24 glassmorphism rounded-3xl border border-white/5">
            <Search className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-300 mb-2">No products found</h3>
            <p className="text-gray-500 text-sm">Try adjusting your search query or filters.</p>
            <button onClick={clearFilters} className="mt-6 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 rounded-full text-sm font-semibold transition-all">
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-4 mt-12">
            <button
              onClick={() => fetchProducts(currentPage - 1)}
              disabled={currentPage === 1}
              id="products-prev-page"
              className="p-2.5 rounded-full glassmorphism border border-white/10 hover:border-white/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => fetchProducts(page)}
                  className={`w-9 h-9 rounded-full text-xs font-bold transition-all ${
                    page === currentPage
                      ? 'bg-violet-600 text-white shadow-md shadow-violet-500/20'
                      : 'glassmorphism border border-white/10 hover:border-white/30 text-gray-300'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>

            <button
              onClick={() => fetchProducts(currentPage + 1)}
              disabled={currentPage === totalPages}
              id="products-next-page"
              className="p-2.5 rounded-full glassmorphism border border-white/10 hover:border-white/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
