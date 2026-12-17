# Project memory

## Product intent & audience

- Product catalog and enquiry platform for **"Crochetting Your World"** — showcases crochet items; visitors browse anonymously, view product details/images, and submit enquiries; no checkout.
- Business owner manages products, categories, images, enquiries, and site settings via secure `/admin` dashboard.
- Enquiries emailed to owner (Resend) and persisted in DB — email is delivery layer, not sole record.
- Framework: Vite + React, Tailwind, lucide-react icons; Supabase (DB, auth, storage); server-side edge functions for email.
- Target market is India: currency is INR (₹, Indian digit grouping, whole rupees when no paise).

## Brand personality & voice

- Warm, handmade, trustworthy; "premium over playful," restrained and functional.
- Voice: clear, confident, business-appropriate; no marketing fluff.

## Visual design & UX direction

- Warm teal-and-neutral palette with a handmade feel; serif headings + clean sans-serif body.
- Consistent reusable component system (buttons, cards, forms, badges, modals) site-wide.
- Public pages built: home (hero, featured products, category showcase, story, why-us, CTA), catalog (search/filter/sort/load-more), product detail with gallery + enquiry form, About, Contact (now shows email, not phone), 404.
- Admin layout: stats cards, recent activity, multi-image upload manager (primary image, reorder, delete).
- UX: loading skeletons, empty/error states, form validation, success notifications, confirmation dialogs, accessible labels, keyboard-friendly modals, image fallbacks, page titles/meta, mobile-responsive nav; all controls functional.

## Decisions, constraints & rationale

- Six tables (categories, products, product_images, enquiries, admin_users, site_settings), UUID PKs, FKs, indexes, migrations.
- Images in Supabase Storage (`product-images` bucket) via public URLs; metadata only in DB; cleanup on delete; primary image + sort order + alt text.
- RLS everywhere: public reads only active products/public categories; writes and enquiry reads restricted via `admin_users`; no public admin registration — first admin seeded securely.
- Enquiry form: required name/email/message, optional phone/quantity, server-side validation, honeypot, rate limiting, duplicate protection; enquiry saved even if email fails; delivery status tracked.
- Env secrets (Supabase keys, Resend key, owner email, from address) server-side only; notification email configurable in Admin → Settings.
- **Contact email is the primary contact channel** (per user): crochetingyourworld@gmail.com is shown on the Contact page (replacing the phone number, which was removed at user request) and receives all enquiry emails; also appears in footer. Tap-to-call phone link no longer displayed — user may ask to restore it alongside email.
- Fixed duplicated "Message" label in enquiry form: label prop nesting between wrapper and Textarea was the cause; keep label inside Textarea component.
- Currency: INR site-wide standard; format with ₹ and Indian grouping, omit decimals for whole amounts. Demo products still carry old USD-derived numeric values — flagged to user for cleanup or repricing.
- Category deletion blocked if products assigned; prompt reassignment first.
- Demo data: six labeled crochet products across four categories with placeholder images; distinct empty state for no real products.
- Backend deployed: three secure functions (enquiry submission, email notification with formatted HTML).
- Pre-completion checklist: live-data catalog reads, product/image CRUD tested, enquiry saved + emailed, admin restrictions verified, no secrets in frontend bundle, clean build (typecheck + production build currently pass).

## Open questions & assumptions

- Awaiting user decision on demo product prices: reprice to sensible rupee values vs. delete [Demo] items once real inventory exists.
- Remaining to build: admin screens for products, categories, enquiries, site settings (layout/stats/uploader done); README with setup incl. Resend key + first admin creation; end-to-end enquiry test pending Resend key.
- Phone number removed from contact surface at user request — assumption is email-only contact is acceptable; user hinted both could be shown if desired.
- Accent color (warm teal) inferred from build, not explicitly confirmed by user.