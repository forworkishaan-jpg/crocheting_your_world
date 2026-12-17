# Project memory

## Product intent & audience

- Product catalog and enquiry platform for **"Crochetting Your World"** — visitors browse anonymously, view product details/images, and submit product enquiries; no checkout. General queries go via the Contact page.
- Business owner manages products, categories, images, enquiries, and site settings via secure `/admin` dashboard.
- Product enquiries are **phone-based**: customer submits name + required phone number (no email); owner follows up by phone. General/contact queries remain email-based, sent to crochetingyourworld@gmail.com.
- Enquiries emailed to owner (Resend) and persisted in DB — email is delivery layer, not sole record.
- Framework: Vite + React, Tailwind, lucide-react icons; Supabase (DB, auth, storage); server-side edge functions for email.
- Target market is India: currency is INR (₹, Indian digit grouping, whole rupees when no paise).

## Brand personality & voice

- Warm, handmade, trustworthy; "premium over playful," restrained and functional.
- Voice: clear, confident, business-appropriate; no marketing fluff.

## Visual design & UX direction

- Warm teal-and-neutral palette with a handmade feel; serif headings + clean sans-serif body.
- Consistent reusable component system (buttons, cards, forms, badges, modals) site-wide.
- Public pages built: home (hero, featured products, category showcase, story, why-us, CTA), catalog (search/filter/sort/load-more), product detail with gallery + enquiry form, About, Contact (message form + email shown), 404.
- Admin layout: stats cards, recent activity, multi-image upload manager (primary image, reorder, delete).
- UX: loading skeletons, empty/error states, form validation, success notifications, confirmation dialogs, accessible labels, keyboard-friendly modals, image fallbacks, page titles/meta, mobile-responsive nav; all controls functional.
- Enquiry form copy reassures customers they'll be called back on their phone number; notification email shows phone as tappable "call this customer" link.

## Decisions, constraints & rationale

- Six tables (categories, products, product_images, enquiries, admin_users, site_settings), UUID PKs, FKs, indexes, migrations.
- Images in Supabase Storage (`product-images` bucket) via public URLs; metadata only in DB; cleanup on delete; primary image + sort order + alt text.
- RLS everywhere: public reads only active products/public categories; writes and enquiry reads restricted via `admin_users`; no public admin registration — first admin seeded securely. An RLS misconfiguration on the admin-check function once broke anonymous catalog reads — verify public read paths after permission changes.
- Enquiry flow (current): required name + phone (validated, enforced server-side and at DB-entry rules, not a hard DB constraint), optional quantity, editable message; email field removed; honeypot, rate limiting, duplicate protection; enquiry saved even if email fails; delivery status tracked. Existing enquiry with no phone preserved.
- Contact page: email crochetingyourworld@gmail.com is the primary general-query channel (phone number display was removed earlier at user request); message form still collects visitor email and delivers to the Gmail.
- Env secrets (Supabase keys, Resend key, owner email, from address) server-side only; notification email configurable in Admin → Settings.
- Fixed duplicated "Message" label in enquiry form: label prop nesting between wrapper and Textarea was the cause; keep label inside Textarea component.
- Currency: INR site-wide standard; format with ₹ and Indian grouping, omit decimals for whole amounts. Demo products still carry old USD-derived numeric values — flagged to user for cleanup or repricing.
- Category deletion blocked if products assigned; prompt reassignment first.
- Demo data: six labeled crochet products across four categories with placeholder images; distinct empty state for no real products.
- Backend deployed: three secure functions (enquiry submission, email notification with formatted HTML).
- Pre-completion checklist: live-data catalog reads, product/image CRUD tested, enquiry saved + emailed, admin restrictions verified, no secrets in frontend bundle, clean build (typecheck + production build pass).

## Open questions & assumptions

- **End-to-end enquiry test pending** — no live submission verified; user should submit a test enquiry and confirm it appears in Admin → Enquiries ("Email failed" status expected until Resend key is added).
- Awaiting user decision on demo product prices: reprice to sensible rupee values vs. delete [Demo] items once real inventory exists.
- Remaining to build: admin screens for products, categories, enquiries, site settings (layout/stats/uploader done); README with setup incl. Resend key + first admin creation.
- Phone-only enquiries assumed final; DB schema still tolerates email-less records — confirm whether enquiries admin UI should highlight phone prominently (legacy enquiries lack phone).
- Earlier phone-display removal applied to the Contact page; user has hinted both channels could coexist there — unresolved.
- Accent color (warm teal) inferred from build, not explicitly confirmed by user.