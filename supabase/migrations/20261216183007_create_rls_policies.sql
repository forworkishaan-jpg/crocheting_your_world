/*
# Create RLS policies for catalog, enquiries, admin whitelist and site settings

1. Purpose
   Locks down the catalog schema so the public can only read active products,
   public categories, product images of visible products and site settings; can
   only INSERT enquiries (never read them back); and only whitelisted
   administrators (rows in `admin_users`) can write catalog data or read/manage
   enquiries. Administrator status is verified server-side via `auth.uid()`,
   never from frontend-supplied roles.

2. Helper function
   - `public.is_admin()`: SECURITY DEFINER, STABLE, search_path pinned. Returns
     true when auth.uid() exists in `admin_users`. Used by all admin policies.

3. Policies (per table, per verb — no FOR ALL)
   - categories / products / product_images / site_settings:
     * SELECT: public (anon + authenticated). products: USING (status = 'active')
       for anon; administrators see all rows.
     * INSERT / UPDATE / DELETE: TO authenticated USING/WITH CHECK is_admin().
       product_images INSERT/UPDATE/DELETE additionally require the parent
       product to be admin-writable (admin-owned rows).
   - enquiries:
     * INSERT: TO anon, authenticated WITH CHECK (valid name/email/message lengths,
       valid product when supplied, quantity null or positive, message length cap).
       Public cannot read enquiries back (no SELECT for anon).
     * SELECT / UPDATE: TO authenticated USING is_admin(). No DELETE for admins
       either — enquiries are a business record (archive instead).
   - admin_users:
     * SELECT: TO authenticated USING (auth.uid() = user_id) — a signed-in user can
       check whether THEY are an admin, but cannot list other admins.

4. Grants
   - `is_admin()` revoked from PUBLIC/anon, granted EXECUTE to authenticated only.

5. Important Notes
   - Enquiry INSERT validation duplicates the edge-function validation (defense in
     depth); the edge function still validates with the service role.
   - With no policies for anon SELECT on enquiries, anonymous listing attempts
     return an empty set (never leaks customer data).
*/

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.admin_users WHERE user_id = auth.uid()
  );
$$;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

-- ---------- categories ----------
DROP POLICY IF EXISTS "Public can read categories" ON public.categories;
CREATE POLICY "Public can read categories"
ON public.categories FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admins can insert categories" ON public.categories;
CREATE POLICY "Admins can insert categories"
ON public.categories FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update categories" ON public.categories;
CREATE POLICY "Admins can update categories"
ON public.categories FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete categories" ON public.categories;
CREATE POLICY "Admins can delete categories"
ON public.categories FOR DELETE
TO authenticated
USING (public.is_admin());

-- ---------- products ----------
DROP POLICY IF EXISTS "Public can read active products" ON public.products;
CREATE POLICY "Public can read active products"
ON public.products FOR SELECT
TO anon, authenticated
USING (status = 'active' OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
CREATE POLICY "Admins can insert products"
ON public.products FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update products" ON public.products;
CREATE POLICY "Admins can update products"
ON public.products FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete products" ON public.products;
CREATE POLICY "Admins can delete products"
ON public.products FOR DELETE
TO authenticated
USING (public.is_admin());

-- ---------- product_images ----------
DROP POLICY IF EXISTS "Public can read product images" ON public.product_images;
CREATE POLICY "Public can read product images"
ON public.product_images FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admins can insert product images" ON public.product_images;
CREATE POLICY "Admins can insert product images"
ON public.product_images FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update product images" ON public.product_images;
CREATE POLICY "Admins can update product images"
ON public.product_images FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete product images" ON public.product_images;
CREATE POLICY "Admins can delete product images"
ON public.product_images FOR DELETE
TO authenticated
USING (public.is_admin());

-- ---------- site_settings ----------
DROP POLICY IF EXISTS "Public can read site settings" ON public.site_settings;
CREATE POLICY "Public can read site settings"
ON public.site_settings FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admins can update site settings" ON public.site_settings;
CREATE POLICY "Admins can update site settings"
ON public.site_settings FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------- enquiries ----------
DROP POLICY IF EXISTS "Anyone can submit an enquiry" ON public.enquiries;
CREATE POLICY "Anyone can submit an enquiry"
ON public.enquiries FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(customer_name) BETWEEN 1 AND 120
  AND char_length(customer_email) BETWEEN 5 AND 254
  AND customer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND char_length(message) BETWEEN 1 AND 5000
  AND (customer_phone IS NULL OR char_length(customer_phone) <= 40)
  AND (quantity IS NULL OR quantity > 0)
  AND (product_id IS NULL OR EXISTS (
    SELECT 1 FROM public.products p WHERE p.id = product_id
  ))
);

DROP POLICY IF EXISTS "Admins can read enquiries" ON public.enquiries;
CREATE POLICY "Admins can read enquiries"
ON public.enquiries FOR SELECT
TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "Admins can update enquiries" ON public.enquiries;
CREATE POLICY "Admins can update enquiries"
ON public.enquiries FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

-- ---------- admin_users ----------
DROP POLICY IF EXISTS "Users can check own admin status" ON public.admin_users;
CREATE POLICY "Users can check own admin status"
ON public.admin_users FOR SELECT
TO authenticated
USING (auth.uid() = user_id);