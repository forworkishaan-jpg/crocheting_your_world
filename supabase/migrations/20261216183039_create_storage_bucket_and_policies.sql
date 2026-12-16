/*
# Create product-images storage bucket and access policies

1. Purpose
   Creates the `product-images` public storage bucket and its storage.objects
   policies: administrators (rows in `admin_users`) may upload/update/delete
   files; everyone may VIEW (download) files publicly, which is what product
   cards and galleries need.

2. Bucket
   - `product-images`: public read, 5 MB max per file, MIME types restricted to
     jpeg, png, webp, avif.

3. Policies (storage.objects)
   - "Public can view product images" FOR SELECT TO public USING (bucket = 'product-images').
     Public SELECT on storage.objects is what makes getPublicUrl() downloadable.
   - "Admins can upload product images" FOR INSERT TO authenticated
     WITH CHECK (bucket = 'product-images' AND public.is_admin()).
   - "Admins can update product images" FOR UPDATE TO authenticated
     USING (bucket = 'product-images' AND public.is_admin()).
   - "Admins can delete product images" FOR DELETE TO authenticated
     USING (bucket = 'product-images' AND public.is_admin()).

4. Grants
   - Explicit GRANT (SELECT, INSERT, UPDATE, DELETE) ON storage.objects TO
     anon, authenticated, service_role, mirroring Supabase's default storage
     grants so the policies are always reachable.

5. Important Notes
   - Admin authorization uses the same public.is_admin() SECURITY DEFINER helper
     created in the previous migration.
   - Files are organized as `<product_id>/<unique-filename>` by the app.
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('product-images', 'product-images', true, 5242880,
        ARRAY['image/jpeg','image/jpg','image/png','image/webp','image/avif'])
ON CONFLICT (id) DO UPDATE
  SET public = EXCLUDED.public,
      file_size_limit = EXCLUDED.file_size_limit,
      allowed_mime_types = EXCLUDED.allowed_mime_types;

GRANT SELECT, INSERT, UPDATE, DELETE ON storage.objects TO anon, authenticated, service_role;

DROP POLICY IF EXISTS "Public can view product images" ON storage.objects;
CREATE POLICY "Public can view product images"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'product-images');

DROP POLICY IF EXISTS "Admins can upload product images" ON storage.objects;
CREATE POLICY "Admins can upload product images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can update product images" ON storage.objects;
CREATE POLICY "Admins can update product images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'product-images' AND public.is_admin())
WITH CHECK (bucket_id = 'product-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can delete product images" ON storage.objects;
CREATE POLICY "Admins can delete product images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'product-images' AND public.is_admin());