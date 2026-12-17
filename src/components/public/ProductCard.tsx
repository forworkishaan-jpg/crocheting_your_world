import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import type { Product } from '@/lib/types';
import { formatPrice, AVAILABILITY_LABELS } from '@/lib/types';
import { SmartProductImage } from './SmartProductImage';
import { Modal } from '@/components/ui/Modal';
import { EnquiryForm } from './EnquiryForm';

const availabilityStyles: Record<string, string> = {
  in_stock: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  made_to_order: 'bg-amber-50 text-amber-700 ring-amber-200',
  out_of_stock: 'bg-stone-100 text-stone-500 ring-stone-200',
  discontinued: 'bg-stone-100 text-stone-400 ring-stone-200',
};

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  const primaryImage = useMemo(
    () => product.product_images.find((img) => img.is_primary) ?? product.product_images[0] ?? null,
    [product.product_images],
  );

  const message = useMemo(() => {
    const qty = '\n';
    return `Hello,

I am interested in the following product:

Product: ${product.name}
Product Code: ${product.sku || 'N/A'}
${qty}
Please share more details about this product, including its availability and pricing. You can reach me on my phone number below.

Thank you.`;
  }, [product.name, product.sku]);

  return (
    <>
      <article className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-stone-300 hover:shadow-lg">
        <Link to={`/product/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-stone-100">
          <SmartProductImage
            storagePath={primaryImage?.storage_path ?? null}
            altText={primaryImage?.alt_text ?? null}
            productName={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          <div className="absolute left-3 top-3 flex flex-col gap-1.5">
            {product.is_featured && (
              <span className="rounded-full bg-stone-900/85 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wide text-white backdrop-blur">
                Featured
              </span>
            )}
            {product.availability_status !== 'in_stock' && (
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 backdrop-blur ${availabilityStyles[product.availability_status]}`}>
                {AVAILABILITY_LABELS[product.availability_status]}
              </span>
            )}
          </div>
        </Link>

        <div className="flex flex-1 flex-col p-5">
          {product.categories && (
            <p className="text-xs font-medium uppercase tracking-wider text-teal-800">{product.categories.name}</p>
          )}
          <h3 className="mt-1.5 font-serif text-lg leading-snug text-stone-900">
            <Link to={`/product/${product.slug}`} className="transition hover:text-teal-800">
              {product.name}
            </Link>
          </h3>
          {product.short_description && (
            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-500">{product.short_description}</p>
          )}

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-base font-semibold text-stone-900">{formatPrice(product.price, product.show_price)}</span>
          </div>

          <div className="mt-auto flex gap-2 pt-4">
            <Link
              to={`/product/${product.slug}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-300 px-3 py-2 text-xs font-medium text-stone-700 transition hover:border-teal-700 hover:text-teal-800"
            >
              View Details
              <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
            <button
              onClick={() => setEnquiryOpen(true)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-teal-700 px-3 py-2 text-xs font-medium text-white transition hover:bg-teal-800"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden />
              Enquire Now
            </button>
          </div>
        </div>
      </article>

      <Modal open={enquiryOpen} onClose={() => setEnquiryOpen(false)} title={`Enquire about ${product.name}`} size="lg">
        <EnquiryForm
          product={{ id: product.id, name: product.name, sku: product.sku }}
          initialMessage={message}
          onSuccess={() => setEnquiryOpen(false)}
        />
      </Modal>
    </>
  );
}
