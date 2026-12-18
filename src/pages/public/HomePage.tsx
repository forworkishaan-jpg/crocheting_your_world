import { HeroSection } from '@/components/public/HeroSection';
import { ProductCard } from '@/components/public/ProductCard';
import { CategoryShowcase } from '@/components/public/CategoryShowcase';
import { BusinessIntro } from '@/components/public/BusinessIntro';
import { WhyChooseUs } from '@/components/public/WhyChooseUs';
import { EnquiryCta } from '@/components/public/EnquiryCta';
import { RevealGroup } from '@/components/public/RevealGroup';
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

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24" aria-labelledby="featured-heading">
        <RevealGroup>
          <div className="reveal flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-medium uppercase tracking-[0.14em] text-pine-700">Handpicked</p>
              <h2 id="featured-heading" className="mt-2 font-serif text-3xl font-light tracking-tight text-stone-900 sm:text-4xl">
                Featured Pieces
              </h2>
            </div>
            <Link
              to="/catalog"
              className="group hidden items-center gap-2 text-sm font-medium text-pine-800 sm:inline-flex"
            >
              <span className="link-underline pb-0.5">View all</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>

          <div className="mt-10">
            {loading ? (
              <GridSkeleton count={4} />
            ) : error ? (
              <div className="rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center text-sm text-red-700" role="alert">
                {error}
              </div>
            ) : products.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-cream-100/70 px-6 py-14 text-center">
                <p className="font-serif text-xl text-stone-900">New pieces are on the way</p>
                <p className="mt-2 text-sm text-stone-500">
                  The collection is being prepared. Please check back soon.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
                {products.map((product, i) => (
                  <div key={product.id} className="reveal" style={{ transitionDelay: `${i * 80}ms` }}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="reveal mt-10 text-center sm:hidden">
            <Link to="/catalog" className="link-underline pb-0.5 text-sm font-medium text-pine-800">
              View all products
            </Link>
          </div>
        </RevealGroup>
      </section>

      <CategoryShowcase />
      <BusinessIntro />
      <WhyChooseUs />
      <EnquiryCta />
    </>
  );
}
