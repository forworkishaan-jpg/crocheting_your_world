import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useCategories } from '@/hooks/useProducts';
import { publicImageUrl } from '@/lib/supabase';

export function CategoryShowcase() {
  const { categories, loading } = useCategories();

  if (loading) {
    return (
      <section className="border-y border-stone-100 bg-stone-50/60 py-16" aria-label="Product categories">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-8 w-48 animate-pulse rounded bg-stone-200" />
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="aspect-[4/3] animate-pulse rounded-2xl bg-stone-200" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (categories.length === 0) return null;

  return (
    <section className="border-y border-stone-100 bg-stone-50/60 py-16" aria-labelledby="categories-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-teal-800">Browse</p>
            <h2 id="categories-heading" className="mt-1 font-serif text-3xl text-stone-900">
              Shop by Category
            </h2>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {categories.slice(0, 4).map((category) => {
            const imageUrl = publicImageUrl(category.image_path);
            return (
              <Link
                key={category.id}
                to={`/catalog?category=${category.slug}`}
                className="group relative overflow-hidden rounded-2xl bg-stone-200 transition hover:shadow-md"
              >
                <div className="aspect-[4/3] w-full">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={category.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-teal-100 via-stone-100 to-amber-50">
                      <span className="font-serif text-xl text-teal-900/70">{category.name}</span>
                    </div>
                  )}
                </div>
                {imageUrl && (
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-stone-900/60 via-stone-900/10 to-transparent">
                    <div className="flex w-full items-center justify-between p-4">
                      <span className="font-serif text-base text-white drop-shadow">{category.name}</span>
                      <ArrowRight className="h-4 w-4 text-white transition-transform group-hover:translate-x-1" aria-hidden />
                    </div>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
