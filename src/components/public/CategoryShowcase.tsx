import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCategories } from '@/hooks/useProducts';
import { publicImageUrl } from '@/lib/supabase';
import { RevealGroup } from './RevealGroup';

export function CategoryShowcase() {
  const { categories, loading } = useCategories();

  if (loading) {
    return (
      <section className="border-y border-stone-100 bg-cream-100/60 py-20" aria-label="Product categories">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-8 w-48 animate-pulse rounded bg-stone-200" />
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="aspect-[3/4] animate-pulse rounded-2xl bg-stone-200" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (categories.length === 0) return null;

  return (
    <section className="border-y border-stone-100 bg-cream-100/60 py-20 lg:py-24" aria-labelledby="categories-heading">
      <RevealGroup className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="reveal flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.14em] text-pine-700">Browse</p>
            <h2 id="categories-heading" className="mt-2 font-serif text-3xl font-light tracking-tight text-stone-900 sm:text-4xl">
              Shop by Category
            </h2>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {categories.slice(0, 4).map((category, i) => {
            const imageUrl = publicImageUrl(category.image_path);
            return (
              <Link
                key={category.id}
                to={`/catalog?category=${category.slug}`}
                style={{ transitionDelay: `${i * 90}ms` }}
                className="reveal group relative aspect-[3/4] overflow-hidden rounded-2xl bg-pine-100"
              >
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt={category.name}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-pine-100 via-cream-100 to-cream-200">
                    <span className="font-serif text-3xl font-light text-pine-900/50">{category.name}</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-pine-950/75 via-pine-950/10 to-transparent" aria-hidden />
                <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-5">
                  <div>
                    <span className="font-serif text-lg font-light text-cream-50">{category.name}</span>
                    {category.description && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-cream-50/70">{category.description}</p>
                    )}
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream-50/40 text-cream-50 transition-all duration-300 group-hover:bg-cream-50 group-hover:text-pine-900">
                    <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-45" aria-hidden />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </RevealGroup>
    </section>
  );
}
