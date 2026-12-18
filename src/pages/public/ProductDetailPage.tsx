import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Package, CheckCircle2, XCircle } from 'lucide-react';
import { useProductBySlug, useRelatedProducts } from '@/hooks/useProducts';
import { SmartProductImage } from '@/components/public/SmartProductImage';
import { ProductCard } from '@/components/public/ProductCard';
import { Spinner } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { usePageTitle, usePageMeta } from '@/hooks/usePageMeta';
import { formatPrice, AVAILABILITY_LABELS } from '@/lib/types';
import { whatsappUrl, productEnquiryMessage, BUSINESS_WHATSAPP_DISPLAY } from '@/lib/whatsapp';
import type { Specification } from '@/lib/types';

const availabilityStyles: Record<string, string> = {
  in_stock: 'text-emerald-700 bg-emerald-50 ring-emerald-200',
  made_to_order: 'text-amber-700 bg-amber-50 ring-amber-200',
  out_of_stock: 'text-stone-600 bg-stone-100 ring-stone-200',
  discontinued: 'text-stone-500 bg-stone-100 ring-stone-200',
};

function specList(specs: Specification[]) {
  return specs.filter((s) => s.name && s.value);
}

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { product, loading, notFound } = useProductBySlug(slug);
  const related = useRelatedProducts(product);
  const [selectedImage, setSelectedImage] = useState(0);

  usePageTitle(product ? product.name : loading ? 'Loading' : 'Product Not Found');
  usePageMeta(product?.short_description ?? undefined);

  const images = useMemo(() => product?.product_images ?? [], [product]);
  const mainImage = images[selectedImage] ?? images[0] ?? null;

  const waLink = useMemo(() => {
    if (!product) return '';
    return whatsappUrl(productEnquiryMessage(product.name, product.sku));
  }, [product]);

  if (loading) return <Spinner label="Loading product" className="min-h-[60vh]" />;

  if (notFound || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24">
        <EmptyState
          title="Product not found"
          message="This piece may have been sold, archived, or the link may be incorrect."
          action={{ label: 'Browse the Collection', to: '/catalog' }}
        />
      </div>
    );
  }

  const availabilityPill =
    product.availability_status === 'out_of_stock' || product.availability_status === 'discontinued' ? (
      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ${availabilityStyles[product.availability_status]}`}>
        <XCircle className="h-3.5 w-3.5" aria-hidden />
        {AVAILABILITY_LABELS[product.availability_status]}
      </span>
    ) : (
      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ${availabilityStyles[product.availability_status]}`}>
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden />
        {AVAILABILITY_LABELS[product.availability_status]}
      </span>
    );

  return (
    <>
      <nav className="border-b border-stone-100 bg-cream-100/60" aria-label="Breadcrumb">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <Link
            to="/catalog"
            className="link-underline pb-0.5 inline-flex items-center gap-1.5 text-sm text-stone-500 transition hover:text-pine-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to collection
          </Link>
        </div>
      </nav>

      <article className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <div className="aspect-[4/5] overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
              <SmartProductImage
                key={mainImage?.id ?? 'none'}
                storagePath={mainImage?.storage_path ?? null}
                altText={mainImage?.alt_text ?? null}
                productName={product.name}
                className="h-full w-full object-cover"
                eager
              />
            </div>
            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-5 gap-3" role="group" aria-label="Product image gallery">
                {images.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImage(index)}
                    className={`aspect-square overflow-hidden rounded-lg border-2 transition ${
                      index === selectedImage
                        ? 'border-teal-700 ring-2 ring-teal-700/25'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                    aria-label={`View image ${index + 1} of ${images.length}`}
                    aria-pressed={index === selectedImage}
                  >
                    <SmartProductImage
                      storagePath={image.storage_path}
                      altText={image.alt_text}
                      productName={product.name}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            {product.categories && (
              <Link
                to={`/catalog?category=${product.categories.slug}`}
                className="text-xs font-medium uppercase tracking-[0.14em] text-pine-800 transition hover:text-pine-900"
              >
                {product.categories.name}
              </Link>
            )}
            <h1 className="mt-2 text-balance font-serif text-3xl font-light leading-tight tracking-tightest text-stone-900 sm:text-4xl lg:text-5xl">{product.name}</h1>

            {product.sku && (
              <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-stone-500">
                <Package className="h-4 w-4" aria-hidden />
                Product Code: <span className="font-medium text-stone-700">{product.sku}</span>
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="font-serif text-2xl font-light text-stone-900">
                {formatPrice(product.price, product.show_price)}
              </span>
              {availabilityPill}
            </div>

            {product.short_description && (
              <p className="mt-5 border-l-2 border-pine-700 pl-4 font-serif text-base italic leading-relaxed text-stone-600">
                {product.short_description}
              </p>
            )}

            {product.description && (
              <div className="mt-6">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-900">About this piece</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-stone-600">
                  {product.description}
                </p>
              </div>
            )}

            {specList(product.specifications).length > 0 && (
              <div className="mt-8">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-900">Details &amp; Specifications</h2>
                <dl className="mt-3 overflow-hidden rounded-xl border border-stone-200">
                  {specList(product.specifications).map((spec, i) => (
                    <div
                      key={`${spec.name}-${i}`}
                      className={`grid grid-cols-2 gap-4 px-4 py-3 text-sm ${i % 2 === 0 ? 'bg-stone-50' : 'bg-white'}`}
                    >
                      <dt className="text-stone-500">{spec.name}</dt>
                      <dd className="font-medium text-stone-800">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div className="mt-8 border-t border-stone-100 pt-8">
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-pine-800 px-7 py-3.5 text-base font-medium text-cream-50 shadow-sm transition-all duration-300 hover:bg-pine-900 hover:shadow-[0_12px_32px_rgba(15,76,67,0.3)] sm:w-auto"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                Enquire Now on WhatsApp
              </a>
              <p className="mt-3 text-xs text-stone-400">
                Opens WhatsApp with a message about this piece already drafted — just press send.
              </p>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20" aria-labelledby="related-heading">
            <h2 id="related-heading" className="font-serif text-2xl font-light tracking-tight text-stone-900 sm:text-3xl">
              You May Also Like
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
