# Project memory

## Product intent & audience

- Product catalog and enquiry platform for **"Crocheting Your World"** — visitors browse anonymously, view product details/images, and submit product enquiries; no checkout. General queries go via the Contact page.
- Business owner manages products, categories, images, enquiries, and site settings via secure `/admin` dashboard.
- Product enquiries are **phone-based**: customer submits name + required phone number (no email); owner follows up by phone. General/contact queries remain email-based, sent to crochetingyourworld@gmail.com.
- Enquiries emailed to owner (Resend) and persisted in DB — email is delivery layer, not sole record.
- Framework: Vite + React, Tailwind, lucide-react icons; Supabase (DB, auth, storage); server-side edge functions for email.
- Target market is India: currency is INR (₹, Indian digit grouping, whole rupees when no paise).
- WhatsApp enquiry buttons exist and remain functional alongside the phone enquiry flow.

## Brand personality & voice

- Warm, handmade, trustworthy; "premium over playful," restrained and functional.
- Voice: clear, confident, business-appropriate; no marketing fluff.

## Visual design & UX direction

- **Redesigned visual identity**: Fraunces (expressive editorial serif) + Inter, on a warm cream + deep pine-green palette with a full color ramp — supersedes the earlier teal palette; all pages share this system.
- **Motion design**: masked line-by-line headline rise in hero, scroll-triggered staggered reveals, image zoom-and-veil hovers on product cards, animated link underlines, rotating hover badge on logo, keyword marquee, sliding mobile menu — all respect reduced-motion settings.
- Public pages redesigned: home (split hero with photography, featured grid, category showcase, story, dark "why us" band, CTA), catalog, product detail (taller editorial gallery), About, Contact, 404.
- Admin layout: stats cards, recent activity, multi-image upload manager (primary image, reorder, delete).
- UX: loading skeletons, empty/error states, form validation, success notifications, confirmation dialogs, accessible labels, keyboard-friendly modals, image fallbacks, page titles/meta, mobile-responsive nav; all controls functional.
- Enquiry form copy reassures customers they'll be called back on their phone number; notification email shows phone as tappable "call this customer" link.

## Decisions, constraints & rationale

- Six tables (categories, products, product_images, enquiries, admin_users, site_settings), UUID PKs, FKs, indexes, migrations.
- Images in Supabase Storage (`product-images` bucket) via public URLs; metadata only in DB; cleanup on delete; primary image + sort order + alt text.
- RLS everywhere: public reads only active products/public categories; writes and enquiry reads restricted via `admin_users`; no public admin registration — first admin seeded securely. An RLS misconfiguration on the admin-check function once broke anonymous catalog reads — verify public read paths after permission changes.
- Enquiry flow: required name + phone (validated server-side and at DB-entry rules), optional quantity, editable message; honeypot, rate limiting, duplicate protection; enquiry saved even if email fails; delivery status tracked.
- Contact page: email crochetingyourworld@gmail.com is the primary general-query channel; message form still collects visitor email and delivers to the Gmail.
- Env secrets (Supabase keys, Resend key, owner email, from address) server-side only; notification email configurable in Admin → Settings.
- Fixed duplicated "Message" label in enquiry form: keep label inside Textarea component, not nested in wrapper.
- Currency: INR site-wide standard; ₹ with Indian grouping, omit decimals for whole amounts. Demo products still carry old USD-derived numeric values — flagged to user for cleanup or repricing.
- Category deletion blocked if products assigned; prompt reassignment first.
- Demo data: six labeled crochet products across four categories with placeholder images; distinct empty state for no real products.
- **App degrades gracefully without DB connection** (after a white-screen crash in an environment lacking connection details); empty states shown instead of crashing. Note: user requested a "frontend-atlas" skill — not installable (fixed skill catalog); design brief was applied directly instead.
- Pre-completion checklist: live-data catalog reads, product/image CRUD tested, enquiry saved + emailed, admin restrictions verified, no secrets in frontend bundle, clean build (typecheck + production build pass).

## Open questions & assumptions

- **End-to-end enquiry test pending** — no live submission verified; confirm a test enquiry appears in Admin → Enquiries ("Email failed" status expected until Resend key is added).
- Database connection not present in the working environment; user must connect it for real products to appear.
- Awaiting user decision on demo product prices: reprice to sensible rupee values vs. delete [Demo] items once real inventory exists.
- Remaining to build: admin screens for products, categories, enquiries, site settings (layout/stats/uploader done); README with setup incl. Resend key + first admin creation.
- Phone-only enquiries assumed final; DB schema tolerates email-less records — confirm whether enquiries admin UI should highlight phone prominently (legacy enquiries lack phone).
- Contact page phone display: removed earlier at user request, but user hinted both channels could coexist — unresolved.
- New cream/pine-green palette and Fraunces type pairing inferred from the redesign brief, not explicitly confirmed by user.