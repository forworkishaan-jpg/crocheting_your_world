import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { publicImageUrl } from '@/lib/supabase';

interface ProductImageProps {
  storagePath: string | null;
  altText: string | null;
  productName: string;
  className?: string;
  eager?: boolean;
}

/**
 * Product image with lazy loading and a graceful fallback placeholder
 * when there is no image or it fails to load.
 */
export function SmartProductImage({ storagePath, altText, productName, className = '', eager = false }: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  const url = publicImageUrl(storagePath);

  if (!url || failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-stone-100 via-stone-50 to-teal-50/40 ${className}`}>
        <div className="flex flex-col items-center gap-2 text-stone-300">
          <ShoppingBag className="h-10 w-10" strokeWidth={1.2} aria-hidden />
          <span className="text-xs font-medium text-stone-400">{productName}</span>
        </div>
      </div>
    );
  }

  return (
    <img
      src={url}
      alt={altText || productName}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
