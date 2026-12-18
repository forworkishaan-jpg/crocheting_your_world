import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useProducts, useCategories } from '@/hooks/useProducts';
import { ProductCard } from '@/components/public/ProductCard';
import { GridSkeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Button } from '@/components/ui/Button';
import { usePageTitle, usePageMeta } from '@/hooks/usePageMeta';
import type { Product } from '@/lib/types';

type SortOption = 'newest' | 'oldest' | 'name' | 'price_low' | 'price_high';

const sortLabels: Record<SortOption, string> = {
  newest: 'Newest first',
  oldest: 'Oldest first',
  name: 'Name A–Z',
  price_low: 'Price: low to high',
  price_high: 'Price: high to low',
};

function sortProducts(products: Product[], sort: SortOption): Product[] {
  const sorted = [...products];
  switch (sort) {
    case 'oldest':
      return sorted.reverse();
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'price_low':
      return sorted.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    case 'price_high':
      return sorted.sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
    default:
      return sorted;
  }
}

export function CatalogPage() {
  usePageTitle('Shop All');
  usePageMeta('Browse the full collection of hand-crocheted pieces. Filter by category, search by name, and enquire about anything you love.');
  const [searchParams, setSearchParams] = useSearchParams();
  const { categories } = useCategories();
  const { products, loading, error, hasMore, loadMore } = useProducts({ pageSize: 12 });

  const [searchInput, setSearchInput] = useState(searchParams.get('search') ?? '');
  const [search, setSearch] = useState(searchParams.get('search') ?? '');
  const selectedCategory = searchParams.get('category') ?? '';
  const [sort, setSort] = useState<SortOption>('newest');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearch(searchInput), 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const setCategoryParam = (slug: string) => {
    const next = new URLSearchParams(searchParams);
    if (slug) next.set('category', slug);
    else next.delete('category');
    setSearchParams(next, { replace: true });
  };

  const filtered = useMemo(() => {
    let result = products;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter((p) => p.name.toLowerCase().includes(q));
    }
    if (selectedCategory) {
      result = result.filter((p) => p.categories?.slug === selectedCategory);
    }
    return sortProducts(result, sort);
  }, [products, search, selectedCategory, sort]);

  const activeCategory = categories.find((c) => c.slug === selectedCategory);

  return (
    <>
      <section className="border-b border-stone-100 bg-cream-100/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h1 className="text-balance font-serif text-4xl font-light tracking-tightest text-stone-900 sm:text-5xl">
            {activeCategory ? activeCategory.name : 'The Collection'}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-stone-500">
            {activeCategory?.description ||
              'Every piece is handmade in our studio. Browse the collection, find something you love, and enquire — we reply personally to every message.'}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" aria-hidden />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products by name…"
              aria-label="Search products by name"
              className="w-full rounded-full border border-stone-300 bg-white py-2.5 pl-10 pr-4 text-sm text-stone-900 placeholder:text-stone-400 transition focus:border-pine-700 focus:outline-none focus:ring-2 focus:ring-pine-600/25"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition lg:hidden ${
                showFilters ? 'border-pine-700 bg-pine-50 text-pine-900' : 'border-stone-300 bg-white text-stone-700'
              }`}
              aria-expanded={showFilters}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden />
              Filters
            </button>
            <label htmlFor="sort" className="sr-only">Sort products</label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="rounded-full border border-stone-300 bg-white py-2.5 pl-4 pr-8 text-sm text-stone-700 transition focus:border-pine-700 focus:outline-none focus:ring-2 focus:ring-pine-600/25"
            >
              {Object.entries(sortLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <button
            onClick={() => setCategoryParam('')}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              !selectedCategory
                ? 'bg-pine-800 text-cream-50'
                : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
            }`}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setCategoryParam(category.slug)}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                selectedCategory === category.slug
                  ? 'bg-pine-800 text-cream-50'
                  : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="mt-8">
          {loading ? (
            <GridSkeleton count={8} />
          ) : error ? (
            <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-12 text-center" role="alert">
              <p className="text-sm font-medium text-red-800">{error}</p>
              <Button variant="outline" className="mt-4" onClick={() => window.location.reload()}>
                Try Again
              </Button>
            </div>
          ) : filtered.length === 0 ? (
            search.trim() || selectedCategory ? (
              <EmptyState
                title="No matches found"
                message={
                  search.trim()
                    ? `Nothing matches "${search}"${selectedCategory ? ' in this category' : ''}. Try a different search or browse all products.`
                    : 'There are no products in this category yet. Check back soon.'
                }
                action={
                  search.trim() || selectedCategory
                    ? {
                        label: 'Clear Filters',
                        onClick: () => {
                          setSearchInput('');
                          setCategoryParam('');
                        },
                      }
                    : undefined
                }
              />
            ) : (
              <EmptyState
                title="The collection is being prepared"
                message="New handmade pieces are being added right now. Please check back soon, or contact us to ask about a custom order."
              />
            )
          ) : (
            <>
              <p className="mb-5 text-xs text-stone-400" aria-live="polite">
                Showing {filtered.length} {filtered.length === 1 ? 'product' : 'products'}
              </p>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filtered.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              {hasMore && (
                <div className="mt-10 text-center">
                  <Button variant="outline" size="lg" onClick={loadMore}>
                    Load More
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
