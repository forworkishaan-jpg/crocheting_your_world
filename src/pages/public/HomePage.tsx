import { HeroSection } from '@/components/public/HeroSection';
import { ProductCard } from '@/components/public/ProductCard';
import { CategoryShowcase } from '@/components/public/CategoryShowcase';
import { BusinessIntro } from '@/components/public/BusinessIntro';
import { WhyChooseUs } from '@/components/public/WhyChooseUs';
import { EnquiryCta } from '@/components/public/EnquiryCta';
import { useProducts } from '@/hooks/useProducts';
import { usePageTitle, usePageMeta } from '@/hooks/usePageMeta';
import { GridSkeleton } from '@/components/ui/Skeleton';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function HomePage() {
  usePageTitle(null);
  usePageMeta(
    'Hand-crocheted amigurumi, blankets, wearables and home decor. Browse the catalog and enquire about handmade pieces made one stitch at a time.',
  );
  const { products, loading, error } = useProducts({ featuredOnly: true });

  return (
    <>
      <HeroSection />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" aria-labelledby="featured-heading">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-medium uppercase tracking-wider text-teal-800">Handpicked</p>
            <h2 id="featured-heading" className="mt-1 font-serif text-3xl text-stone-900">
              Featured Pieces
            </h2>
          </div>
          <Link
            to="/catalog"
            className="hidden items-center gap-1.5 text-sm font-medium text-teal-800 transition hover:gap-2.5 hover:text-teal-900 sm:inline-flex"
          >
            View all
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>

        <div className="mt-8">
          {loading ? (
            <GridSkeleton count={4} />
          ) : error ? (
            <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center text-sm text-red-700" role="alert">
              {error}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-6 py-12 text-center">
              <p className="font-serif text-lg text-stone-900">New pieces are on the way</p>
              <p className="mt-2 text-sm text-stone-500">
                The collection is being prepared. Please check back soon.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 text-center sm:hidden">
          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-800 transition hover:gap-2.5"
          >
            View all products
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>

      <CategoryShowcase />
      <BusinessIntro />
      <WhyChooseUs />
      <EnquiryCta />
    </>
  );
}
