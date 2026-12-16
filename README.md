# Crochetting Your World — Product Catalog & Enquiry Platform

A premium product catalog website where visitors browse hand-crocheted items and send
enquiries (no cart, no checkout). The owner manages everything — products, categories,
images, enquiries, and site settings — from a secure dashboard at `/admin`.

- **Frontend:** React + TypeScript + Vite, Tailwind CSS, Lucide icons
- **Backend:** Supabase (PostgreSQL database, Auth, Storage, Edge Functions)
- **Email:** Resend (enquiry notifications to the owner)

---

## 1. Project Setup

```bash
npm install
npm run dev      # local development
npm run build    # production build
```

Supabase connection details are provided automatically by the environment via
`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` — no manual configuration needed.

## 2. Database

The database is already provisioned and migrated. The applied migrations are in
`supabase/migrations/` for reference:

| Migration | Purpose |
|---|---|
| `create_catalog_schema` | Tables: `categories`, `products`, `product_images`, `enquiries`, `admin_users`, `site_settings` |
| `create_rls_policies` | Row-level security: public reads active products only; admins manage everything via the `admin_users` whitelist |
| `seed_demo_data` | Six clearly-labeled demo products + four categories |
| `create_storage_bucket_and_policies` | Public `product-images` storage bucket + admin-only write policies |

To rebuild on a fresh Supabase project, re-apply these migrations in order through the
Supabase dashboard (SQL Editor) or the MCP `apply_migration` tool.

## 3. Creating the First Administrator

There is no public registration — administrators are whitelisted in the database:

1. Sign in once at `/admin/login` using a Supabase Auth account (create the account in
   the Supabase dashboard under **Authentication → Users → Add user**, email/password,
   with email confirmation off).
2. In the Supabase dashboard (SQL Editor), run:

```sql
INSERT INTO admin_users (user_id)
VALUES ('paste-the-auth-user-id-here');
```

That user can now sign in at `/admin`. Additional admins are added the same way.

## 4. Product Images Storage

- Bucket: **`product-images`** (already created, public read, 5 MB limit,
  JPEG/PNG/WebP/AVIF only).
- Files are organized per product: `product-images/<product-id>/<unique-name>.ext`.
- The database stores only metadata (path, alt text, order, primary flag) — never image
  bytes. Deleting a product removes its storage files automatically.
- Storage policies (in the bucket migration) allow only whitelisted admins to
  upload/change/delete files; everyone can view.

## 5. Email Configuration (Resend)

Enquiry emails are sent by the `send-enquiry-email` Edge Function using Resend.

1. Create a free account at [resend.com](https://resend.com) and verify your sending
   domain (**Domains → Add Domain** — add the DNS records Resend shows).
2. Add these Edge Function secrets (Supabase dashboard **Edge Functions → Secrets**, or
   via the MCP `deploy_edge_functions` tooling):
   - `RESEND_API_KEY` — API key from the Resend dashboard
   - `EMAIL_FROM` — verified sender, e.g. `Enquiries <enquiries@yourdomain.com>`
   - `OWNER_EMAIL` — fallback owner inbox (the Site Settings email takes precedence)
   - `SITE_URL` — public site URL, used for product links inside emails
3. Without the key, enquiries are still saved and clearly marked "Email failed" in the
   dashboard — nothing is lost, and no fake success is shown.
4. Use **Admin → Settings → Send Test** to verify delivery to your inbox before relying
   on it.

## 6. Required Environment Variables

Frontend (injected by the platform, already set):

| Variable | Where used |
|---|---|
| `VITE_SUPABASE_URL` | Frontend database/storage access |
| `VITE_SUPABASE_ANON_KEY` | Frontend database/storage access |

Server-side (Edge Function secrets, never in frontend code):

| Variable | Purpose |
|---|---|
| `RESEND_API_KEY` | Sending enquiry emails |
| `EMAIL_FROM` | Verified "from" address |
| `OWNER_EMAIL` | Fallback notification inbox |
| `SITE_URL` | Product page links in emails |

Supabase runtime variables (`SUPABASE_URL`, `SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`) are provided to Edge Functions automatically.

## 7. Managing Products

Sign in at `/admin` → **Products**:

- **Add Product** — name, SKU, short/full description, category, optional price,
  availability, and status (`Draft` hides it, `Active` publishes it).
- Toggle **Show price publicly** to control "Price on Request" vs. a visible price.
- Star a product to feature it on the home page.
- Archive instead of delete to keep history; delete permanently removes the product and
  its image files (with a confirmation dialog).
- The slug (web address) auto-generates from the name but can be customized.

## 8. Managing Images

Inside the product editor, the image manager lets you:

- Upload multiple images at once (drag-free; JPEG/PNG/WebP/AVIF, max 5 MB each).
- See upload progress and previews.
- Reorder with the arrows, set the **Main** image with the star, or delete images.
- The first uploaded image becomes the primary automatically.
- Images with no photo show a tasteful placeholder everywhere on the public site.

## 9. How Enquiries Work

1. A visitor clicks **Enquire Now** on any product (or uses the general contact form).
2. The form is prefilled with a polite, editable message containing the product name
   and code; name, email and message are required, phone/quantity optional.
3. On submit, the enquiry is validated server-side (honeypot + rate limiting included)
   and saved to the `enquiries` table.
4. A formatted HTML email ("New Product Enquiry - [Product]") is sent to the owner via
   Resend with a reply-to of the customer's address.
5. Delivery status is tracked per enquiry: `sent` or `failed` (with the error reason).
   Failures never lose the enquiry — it stays in the dashboard.
6. In **Admin → Enquiries** you can read the full message, mark New/Read/Responded/
   Archived, search/filter, and reply by opening your email client.

## 10. Site Settings

**Admin → Settings** configures the business name, logo, description, notification
email, phone, address, social links, About-page content, and footer text. Everything on
the public site reads from these settings — nothing is hardcoded.

## 11. Deployment

1. Push/import the project into your hosting provider (Bolt hosting works out of the
   box; the production build outputs to `dist/`).
2. Ensure the environment variables from section 6 are set for both the frontend build
   and the Edge Functions.
3. Redeploy the Edge Functions after any secret change.
4. Set `SITE_URL` to your final domain so email links point at the live site.

## 12. Demo Data

All seeded products are prefixed **"[Demo]"** so they are easy to spot. Delete them from
Admin → Products once real inventory is in — the site shows a friendly empty state when
there are no products.
