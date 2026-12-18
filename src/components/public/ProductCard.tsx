import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatPrice, AVAILABILITY_LABELS } from '@/lib/types';
import { SmartProductImage } from './SmartProductImage';
import { whatsappUrl, productEnquiryMessage } from '@/lib/whatsapp';

const availabilityStyles: Record<string, string> = {
  in_stock: 'bg-pine-800/85 text-cream-50',
  made_to_order: 'bg-amber-700/85 text-cream-50',
  out_of_stock: 'bg-stone-700/85 text-cream-50',
  discontinued: 'bg-stone-700/85 text-stone-200',
};

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const primaryImage = useMemo(
    () => product.product_images.find((img) => img.is_primary) ?? product.product_images[0] ?? null,
    [product.product_images],
  );

  const waLink = useMemo(
    () => whatsappUrl(productEnquiryMessage(product.name, product.sku)),
    [product.name, product.sku],
  );

  return (
    <article className="group flex flex-col">
      <Link
        to={`/product/${product.slug}`}
        className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-stone-100"
      >
        <SmartProductImage
          storagePath={primaryImage?.storage_path ?? null}
          altText={primaryImage?.alt_text ?? null}
          productName={product.name}
          className="h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.is_featured && (
            <span className="rounded-full bg-cream-50/95 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-pine-900 shadow-sm">
              Featured
            </span>
          )}
          {product.availability_status !== 'in_stock' && (
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium backdrop-blur ${availabilityStyles[product.availability_status]}`}>
              {AVAILABILITY_LABELS[product.availability_status]}
            </span>
          )}
        </div>
        {/* darkening veil + quick actions slide up on hover */}
        <div
          className="absolute inset-x-0 bottom-0 flex translate-y-full items-center justify-between gap-3 bg-gradient-to-t from-stone-900/85 to-stone-900/40 px-4 py-3.5 text-cream-50 opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-hover:opacity-100"
          aria-hidden
        >
          <span className="font-serif text-sm">View piece</span>
          <ArrowRight className="h-4 w-4" aria-hidden />
        </div>
      </Link>

      <div className="flex flex-1 flex-col pt-4">
        {product.categories && (
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-pine-700">{product.categories.name}</p>
        )}
        <h3 className="mt-1.5 font-serif text-lg leading-snug text-stone-900">
          <Link to={`/product/${product.slug}`} className="link-underline transition hover:text-pine-800">
            {product.name}
          </Link>
        </h3>
        {product.short_description && (
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-stone-500">{product.short_description}</p>
        )}

        <div className="mt-3 flex items-center justify-between gap-3 pb-1">
          <span className="text-sm font-semibold text-stone-900">{formatPrice(product.price, product.show_price)}</span>
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Enquire about ${product.name} on WhatsApp`}
            className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-medium text-stone-700 transition-colors duration-300 hover:border-pine-700 hover:bg-pine-700 hover:text-cream-50"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden />
            Enquire
          </a>
        </div>
      </div>
    </article>
  );
}
