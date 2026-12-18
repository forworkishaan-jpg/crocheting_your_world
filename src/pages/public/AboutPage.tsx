import { Scissors } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';
import { usePageTitle, usePageMeta } from '@/hooks/usePageMeta';

const values = [
  {
    title: 'Handmade, always',
    body: 'Nothing here is mass-produced. Every piece passes through the same pair of hands, stitch by stitch.',
  },
  {
    title: 'Materials that matter',
    body: 'We choose premium cotton, wool blends and baby-safe acrylics — soft, durable and kind to skin.',
  },
  {
    title: 'Made to be personal',
    body: 'Colors, sizes and small details can often be adjusted. If you have something in mind, just ask.',
  },
  {
    title: 'Made to last',
    body: 'Crochet is famously sturdy. With simple care, these pieces hold up for years of daily use.',
  },
];

export function AboutPage() {
  const { settings } = useSettings();
  usePageTitle('About');
  usePageMeta('Learn the story behind Crocheting Your World — a small studio making hand-crocheted amigurumi, blankets, wearables and home decor.');

  return (
    <>
      <section className="border-b border-stone-100 bg-cream-100/60">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="inline-flex items-center gap-1.5 text-sm font-medium uppercase tracking-[0.14em] text-pine-700">
            <Scissors className="h-4 w-4" aria-hidden />
            Our Story
          </p>
          <h1 className="mt-4 max-w-2xl text-balance font-serif text-4xl font-light leading-[1.1] tracking-tightest text-stone-900 sm:text-5xl">
            A small studio with a slow, careful craft
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="space-y-6 text-base leading-relaxed text-stone-600">
          <p className="text-lg leading-relaxed text-stone-700">
            {settings.business_description ||
              'Crocheting Your World is a small studio making hand-crocheted treasures — amigurumi, blankets, wearables and home decor, crafted one stitch at a time.'}
          </p>
          {settings.about_content
            ? settings.about_content.split('\n\n').map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))
            : (
              <>
                <p>
                  What began as a hobby with a single hook and a skein of cotton yarn has grown into a
                  small studio where every blanket, plush friend and wearable piece is made by hand.
                  No machines, no factory lines — just time, patience and a love of the craft.
                </p>
                <p>
                  We believe handmade things carry something factory-made never can: the quiet
                  knowledge that a person, not a machine, made this. Each stitch is a small decision,
                  and each finished piece is one of a kind.
                </p>
              </>
            )}
        </div>

        <div className="mt-14 grid gap-8 sm:grid-cols-2">
          {values.map((value) => (
            <div key={value.title} className="rounded-2xl border border-stone-200 bg-white/70 p-6 transition-colors duration-300 hover:border-pine-200">
              <h2 className="font-serif text-lg text-stone-900">{value.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-500">{value.body}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
