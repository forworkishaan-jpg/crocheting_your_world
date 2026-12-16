/*
# Create catalog schema (categories, products, product_images, enquiries, admin_users, site_settings)

1. Purpose
   This migration creates the complete relational schema for the "Crochetting Your World"
   product-catalog and enquiry website: product categories, products, product image
   metadata, customer enquiries, administrator whitelist, and editable site settings.

2. New Tables
   - `categories`: product categories with slug, description, and optional image path.
   - `products`: catalog items with SKU, descriptions, optional price + show_price flag,
     availability status, lifecycle status (draft/active/archived), featured flag and
     JSONB specifications.
   - `product_images`: metadata for product photos stored in Supabase Storage
     (bucket `product-images`). Only the storage path is kept here, never image bytes.
   - `enquiries`: customer enquiries with status, email delivery status and error fields.
   - `admin_users`: whitelist of administrator user ids referencing auth.users.
   - `site_settings`: single-row site configuration (business name, contact details,
     social links, about content, footer text, owner notification email).

3. Modified Tables
   - None. All tables are new.

4. Relationships
   - products.category_id -> categories.id (ON DELETE SET NULL, so deleting a category
     never silently deletes products; the app enforces safe reassignment first).
   - product_images.product_id -> products.id (ON DELETE CASCADE, images go with product).
   - enquiries.product_id -> products.id (ON DELETE SET NULL, enquiry history is kept).
   - admin_users.user_id -> auth.users.id (ON DELETE CASCADE).

5. Indexes
   - Unique indexes on categories.slug and products.slug (SEO-friendly URLs).
   - Lookup indexes on products(status), products(category_id), products(is_featured),
     product_images(product_id), enquiries(product_id), enquiries(status),
     enquiries(created_at), admin_users(user_id).

6. Security
   - RLS ENABLED on every table. No data-access policies are added in this migration;
     policies are created in the next migration so each change stays reviewable.
   - With RLS on and no policies yet, all access is denied by default (safe default).
   - Grants: minimum privileges per table for the roles that will use them
     (anon/public-read tables get anon+authenticated SELECT only; admin tables get
     authenticated full CRUD; service_role gets what the email edge function needs).

7. Important Notes
   - UUID primary keys via gen_random_uuid(); created_at/updated_at timestamps.
   - `set_updated_at` trigger function keeps `updated_at` current on UPDATE.
   - A `handle_new_admin` trigger is NOT included; the first administrator is created
     manually in the Supabase Auth dashboard and inserted into `admin_users` (see README).
*/

-- keep updated_at accurate
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  image_path text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT categories_name_length CHECK (char_length(name) BETWEEN 1 AND 120),
  CONSTRAINT categories_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

CREATE TABLE IF NOT EXISTS public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  sku text,
  short_description text,
  description text,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  price numeric(12,2) CHECK (price IS NULL OR price >= 0),
  show_price boolean NOT NULL DEFAULT false,
  availability_status text NOT NULL DEFAULT 'in_stock'
    CHECK (availability_status IN ('in_stock','made_to_order','out_of_stock','discontinued')),
  status text NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft','active','archived')),
  is_featured boolean NOT NULL DEFAULT false,
  specifications jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT products_name_length CHECK (char_length(name) BETWEEN 1 AND 200),
  CONSTRAINT products_slug_format CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

CREATE TABLE IF NOT EXISTS public.product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  alt_text text,
  sort_order integer NOT NULL DEFAULT 0,
  is_primary boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text,
  quantity integer,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'new'
    CHECK (status IN ('new','read','responded','archived')),
  email_delivery_status text NOT NULL DEFAULT 'pending'
    CHECK (email_delivery_status IN ('pending','sent','failed')),
  email_error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT enquiries_name_length CHECK (char_length(customer_name) BETWEEN 1 AND 120),
  CONSTRAINT enquiries_email_format CHECK (customer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  CONSTRAINT enquiries_quantity_positive CHECK (quantity IS NULL OR quantity > 0)
);

CREATE TABLE IF NOT EXISTS public.admin_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.site_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name text NOT NULL DEFAULT 'Crochetting Your World',
  logo_path text,
  business_description text,
  contact_email text,
  phone text,
  address text,
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  about_content text,
  footer_text text,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_products_status ON public.products(status);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_featured ON public.products(is_featured) WHERE is_featured = true;
CREATE INDEX IF NOT EXISTS idx_product_images_product ON public.product_images(product_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_product ON public.enquiries(product_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.enquiries(status);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON public.enquiries(created_at);
CREATE INDEX IF NOT EXISTS idx_admin_users_user ON public.admin_users(user_id);

-- updated_at triggers
DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_products_updated_at ON public.products;
CREATE TRIGGER trg_products_updated_at BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_enquiries_updated_at ON public.enquiries;
CREATE TRIGGER trg_enquiries_updated_at BEFORE UPDATE ON public.enquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ensure a single settings row exists
INSERT INTO public.site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- RLS: enable everywhere; policies come in the next migration
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Grants: minimum privileges for the Data API.
-- Public catalog reads: anon + authenticated SELECT on catalog tables.
GRANT SELECT ON public.categories TO anon, authenticated;
GRANT SELECT ON public.products TO anon, authenticated;
GRANT SELECT ON public.product_images TO anon, authenticated;
GRANT SELECT ON public.site_settings TO anon, authenticated;

-- Admins (authenticated) manage everything through RLS policies added next.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.product_images TO authenticated;

-- Enquiries: public INSERT only (anonymous visitors submit enquiries);
-- admins read/update via policies added next.
GRANT INSERT ON public.enquiries TO anon, authenticated;
GRANT SELECT, UPDATE ON public.enquiries TO authenticated;

-- admin_users: read by authenticated (admin check), written only via service role /
-- manual dashboard operations.
GRANT SELECT ON public.admin_users TO authenticated;

-- service_role (edge function writes enquiry rows and updates delivery status).
GRANT SELECT, INSERT, UPDATE ON public.enquiries TO service_role;
GRANT SELECT ON public.products TO service_role;
GRANT SELECT ON public.site_settings TO service_role;
GRANT SELECT ON public.admin_users TO service_role;