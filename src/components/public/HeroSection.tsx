import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-teal-50/80 via-stone-50 to-white">
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-teal-100/50 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -left-32 top-40 h-72 w-72 rounded-full bg-amber-50 blur-3xl"
        aria-hidden
      />
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-white/80 px-3.5 py-1.5 text-xs font-medium text-teal-800">
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            Handmade, one stitch at a time
          </p>
          <h1 className="mt-6 font-serif text-4xl leading-tight tracking-tight text-stone-900 sm:text-5xl lg:text-6xl">
            Crochet pieces made to be <em className="not-italic text-teal-800">lived with</em>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg">
            Discover hand-crocheted amigurumi, blankets, wearables and home decor — every piece made
            by hand with premium yarn. Browse the collection and enquire about anything you love.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              to="/catalog"
              className="inline-flex items-center gap-2 rounded-full bg-teal-800 px-7 py-3 text-sm font-medium text-white shadow-sm transition hover:bg-teal-900 hover:shadow-md"
            >
              Explore Products
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center rounded-full border border-stone-300 bg-white px-7 py-3 text-sm font-medium text-stone-700 transition hover:border-stone-400 hover:bg-stone-50"
            >
              Our Story
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
