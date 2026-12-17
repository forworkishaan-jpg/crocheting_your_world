export type AvailabilityStatus = 'in_stock' | 'made_to_order' | 'out_of_stock' | 'discontinued';
export type ProductStatus = 'draft' | 'active' | 'archived';
export type EnquiryStatus = 'new' | 'read' | 'responded' | 'archived';
export type EmailDeliveryStatus = 'pending' | 'sent' | 'failed';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_path: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProductImage {
  id: string;
  product_id: string;
  storage_path: string;
  alt_text: string | null;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
}

export interface Specification {
  name: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  short_description: string | null;
  description: string | null;
  category_id: string | null;
  price: number | null;
  show_price: boolean;
  availability_status: AvailabilityStatus;
  status: ProductStatus;
  is_featured: boolean;
  specifications: Specification[];
  created_at: string;
  updated_at: string;
  categories: Pick<Category, 'id' | 'name' | 'slug'> | null;
  product_images: ProductImage[];
}

export interface Enquiry {
  id: string;
  product_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string | null;
  quantity: number | null;
  message: string;
  status: EnquiryStatus;
  email_delivery_status: EmailDeliveryStatus;
  email_error: string | null;
  created_at: string;
  updated_at: string;
  products: Pick<Product, 'id' | 'name' | 'slug' | 'sku'> | null;
}

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  pinterest?: string;
  etsy?: string;
  tiktok?: string;
}

export interface SiteSettings {
  business_name: string;
  logo_path: string | null;
  business_description: string | null;
  contact_email: string | null;
  phone: string | null;
  address: string | null;
  social_links: SocialLinks;
  about_content: string | null;
  footer_text: string | null;
}

export const AVAILABILITY_LABELS: Record<AvailabilityStatus, string> = {
  in_stock: 'In Stock',
  made_to_order: 'Made to Order',
  out_of_stock: 'Out of Stock',
  discontinued: 'Discontinued',
};

export function formatPrice(price: number | null, showPrice: boolean): string {
  if (!showPrice || price === null) return 'Price on Request';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: price % 1 === 0 ? 0 : 2,
  }).format(price);
}
