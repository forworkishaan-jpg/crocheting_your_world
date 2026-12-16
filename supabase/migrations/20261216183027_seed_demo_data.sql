/*
# Seed demo categories and clearly-marked demo products for "Crochetting Your World"

1. Purpose
   Inserts a small, clearly identified set of DEMO crochet categories and products
   so the storefront and admin dashboard can be exercised immediately. Every demo
   product name is prefixed with "[Demo]" so the owner can identify and remove them.
   No images are linked (image files live in Supabase Storage and are uploaded by
   the administrator); the app shows a placeholder until real images exist.

2. Data
   - 4 categories: Amigurumi, Blankets & Throws, Wearables, Home Decor.
   - 6 demo products (5 active — one featured each; 1 draft to demonstrate status),
     with short descriptions, SKUs, availability, show_price settings and sample
     JSONB specifications.

3. Idempotency
   References rows by stable slug values with ON CONFLICT DO NOTHING, safe to re-run.

4. Security
   Plain DML executed as the migration owner (bypasses RLS). No policy changes.
*/

INSERT INTO public.categories (name, slug, description) VALUES
  ('Amigurumi', 'amigurumi', 'Hand-crocheted stuffed characters, animals and collectibles, made with love in every stitch.'),
  ('Blankets & Throws', 'blankets-throws', 'Cozy crochet blankets and throws, from baby-size keepsakes to full-size heirlooms.'),
  ('Wearables', 'wearables', 'Scarves, beanies, cardigans and other handmade pieces you can wear every day.'),
  ('Home Decor', 'home-decor', 'Baskets, plant hangers, cushion covers and decorative pieces to warm up your home.')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.products
  (name, slug, sku, short_description, description, category_id, price, show_price,
   availability_status, status, is_featured, specifications)
VALUES
  ('[Demo] Berry the Bunny Amigurumi', 'demo-berry-the-bunny-amigurumi', 'CYW-AMI-001',
   'A sweet hand-crocheted bunny with a berry-pink bow, perfect for gifts and nurseries.',
   'Meet Berry, a soft hand-crocheted bunny made from premium cotton yarn with safety eyes and a removable berry-pink bow. Each bunny is crocheted by hand, so small variations make yours one of a kind. Stands about 18 cm tall and arrives in a keepsake gift box.',
   (SELECT id FROM public.categories WHERE slug = 'amigurumi'),
   34.00, true, 'in_stock', 'active', true,
   '[{"name":"Height","value":"18 cm"},{"name":"Yarn","value":"100% cotton"},{"name":"Care","value":"Hand wash, air dry"}]'::jsonb),

  ('[Demo] Cloud Nine Baby Blanket', 'demo-cloud-nine-baby-blanket', 'CYW-BLK-001',
   'An impossibly soft baby blanket in pastel clouds, gentle on newborn skin.',
   'The Cloud Nine blanket is crocheted in a dense, cloud-soft stitch from baby-grade acrylic that is breathable and machine washable. Approximately 90 x 90 cm, ideal for cots, prams or as a nursery throw. Choose your pastel palette at checkout enquiry.',
   (SELECT id FROM public.categories WHERE slug = 'blankets-throws'),
   68.00, true, 'made_to_order', 'active', true,
   '[{"name":"Size","value":"90 x 90 cm"},{"name":"Yarn","value":"Baby-grade acrylic"},{"name":"Care","value":"Machine washable, cool"}]'::jsonb),

  ('[Demo] Heather Beanie', 'demo-heather-beanie', 'CYW-WEA-001',
   'A chunky ribbed beanie in warm heather grey, crocheted to last seasons.',
   'The Heather Beanie is crocheted in a chunky rib stitch that keeps its shape and warmth. Made with a wool-blend yarn in heather grey, it fits most teens and adults. A matching scarf can be made to order.',
   (SELECT id FROM public.categories WHERE slug = 'wearables'),
   28.00, true, 'in_stock', 'active', false,
   '[{"name":"Size","value":"One size fits most"},{"name":"Yarn","value":"Wool blend"},{"name":"Care","value":"Hand wash recommended"}]'::jsonb),

  ('[Demo] Macrame-Style Plant Hanger', 'demo-macrame-style-plant-hanger', 'CYW-HOM-001',
   'A crochet plant hanger that holds pots up to 20 cm, in natural ecru.',
   'Hand-crocheted in sturdy ecru cotton cord, this plant hanger holds pots up to 20 cm diameter and hangs about 70 cm. Adds greenery to any corner without taking up shelf space. Pot not included.',
   (SELECT id FROM public.categories WHERE slug = 'home-decor'),
   24.00, true, 'in_stock', 'active', false,
   '[{"name":"Fits pots up to","value":"20 cm"},{"name":"Length","value":"70 cm"},{"name":"Material","value":"Cotton cord"}]'::jsonb),

  ('[Demo] Harvest Moon Throw', 'demo-harvest-moon-throw', 'CYW-BLK-002',
   'A generous sofa throw in warm autumn tones, weighty and wonderfully snug.',
   'The Harvest Moon throw is our largest piece: about 130 x 170 cm of dense, warm crochet in autumn spice tones. Made from a soft acrylic-wool blend, it is the kind of heirloom that gets passed around the family. Made to order; allow 2-3 weeks.',
   (SELECT id FROM public.categories WHERE slug = 'blankets-throws'),
   NULL, false, 'made_to_order', 'active', false,
   '[{"name":"Size","value":"130 x 170 cm"},{"name":"Yarn","value":"Acrylic-wool blend"},{"name":"Lead time","value":"2-3 weeks"}]'::jsonb),

  ('[Demo] Winter WIP Cardigan', 'demo-winter-wip-cardigan', 'CYW-WEA-002',
   'A work-in-progress oversized cardigan, shown here as a draft example.',
   'This oversized cardigan is still on the hook. It is included as a DRAFT example so the owner can see how draft products are hidden from the public catalog but visible in the dashboard.',
   (SELECT id FROM public.categories WHERE slug = 'wearables'),
   85.00, false, 'out_of_stock', 'draft', false,
   '[{"name":"Status","value":"Work in progress"}]'::jsonb)
ON CONFLICT (slug) DO NOTHING;