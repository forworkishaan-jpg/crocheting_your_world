/*
# Allow phone-only product enquiries and fix is_admin execute permission

1. Purpose
   Product enquiries should now be submitted with a PHONE NUMBER only (no customer
   email required). General queries through the Contact page still use email and
   continue going to the owner's Gmail.

2. Permission fix (critical)
   - The products SELECT policy calls `public.is_admin()`, which anon visitors must be
     able to evaluate. EXECUTE was previously granted to authenticated only, so every
     anonymous catalog read failed with 42501 "permission denied for function
     is_admin". Grant EXECUTE to anon as well (the function is read-only, SECURITY
     DEFINER, and returns false for anonymous callers — safe to expose).

3. Table change: `enquiries`
   - `customer_email` becomes nullable (DROP NOT NULL; no data loss).
   - Old email-format CHECK replaced with one that allows NULL email.
   - NOTE: phone is NOT made NOT NULL at the table level because one legitimate
     pre-existing enquiry has no phone; instead, phone is REQUIRED by the INSERT
     policy below (applies to new rows only) and by the edge function.

4. Policy change: `Anyone can submit an enquiry` (INSERT WITH CHECK)
   - phone required (5–40 chars) for all NEW enquiries; email optional but must be
     valid when provided; all other validations unchanged.

5. Security
   - RLS unchanged. The email edge function also validates phone-required server-side.
*/

-- 1) permission fix
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

-- 2) relax email
ALTER TABLE public.enquiries ALTER COLUMN customer_email DROP NOT NULL;

ALTER TABLE public.enquiries DROP CONSTRAINT IF EXISTS enquiries_email_format;
ALTER TABLE public.enquiries ADD CONSTRAINT enquiries_email_format
  CHECK (customer_email IS NULL OR customer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');

-- 3) replace INSERT policy: phone required on new enquiries
DROP POLICY IF EXISTS "Anyone can submit an enquiry" ON public.enquiries;
CREATE POLICY "Anyone can submit an enquiry"
ON public.enquiries FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(customer_name) BETWEEN 1 AND 120
  AND customer_phone IS NOT NULL
  AND char_length(btrim(customer_phone)) BETWEEN 5 AND 40
  AND (customer_email IS NULL OR (
    char_length(customer_email) BETWEEN 5 AND 254
    AND customer_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  ))
  AND char_length(message) BETWEEN 1 AND 5000
  AND (quantity IS NULL OR quantity > 0)
  AND (product_id IS NULL OR EXISTS (
    SELECT 1 FROM public.products p WHERE p.id = product_id
  ))
);