import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import CursorWave from '@/components/ui/CursorWave';

// Module-level constants keep stable references so the canvas effect does not restart on re-render.
const WAVE_COLORS = ['#B8C5A6', '#DCEEE9', '#E8CBBE', '#D9A6A0', '#C7A88B'];
const WAVE_SHAPES: Array<'circle' | 'square' | 'triangle'> = ['circle', 'circle', 'square', 'triangle'];

const HERO_IMAGE =
  'https://images.pexels.com/photos/30076574/pexels-photo-30076574.jpeg?auto=compress&cs=tinysrgb&w=1260&h=1500&dpr=2';

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* soft ambient washes */}
      <div className="pointer-events-none absolute -left-40 top-0 h-[34rem] w-[34rem] rounded-full bg-pine-100/50 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-[28rem] w-[28rem] rounded-full bg-cream-300/60 blur-3xl" aria-hidden />

      <CursorWave
        height="auto"
        theme="light"
        colors={WAVE_COLORS}
        shapes={WAVE_SHAPES}
        cellSize={46}
        influenceRadiusVmin={28}
        attackTime={0.28}
        releaseTime={0.85}
        idleScale={0.07}
        minPeakScale={0.7}
        maxPeakScale={1.5}
        rotation={12}
        roundness={0.55}
        opacity={0.34}
        dpr={1.5}
      >
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pb-28 lg:pt-24">
        <div className="lg:col-span-7">
          <p
            className="inline-flex items-center gap-1.5 rounded-full border border-pine-200 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-pine-800 animate-fade-up"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden />
            Handmade, one stitch at a time
          </p>

          <h1 className="mt-7 font-serif text-[2.75rem] font-light leading-[1.05] tracking-tightest text-stone-900 sm:text-6xl lg:text-[4.4rem]">
            <span className="headline-line"><span style={{ animationDelay: '80ms' }}>Crochet pieces</span></span>
            <span className="headline-line"><span style={{ animationDelay: '220ms' }}>
              made to be <em className="font-medium not-italic text-pine-800">lived&nbsp;with</em>
            </span></span>
          </h1>

          <p
            className="mt-7 max-w-xl text-base leading-relaxed text-stone-600 sm:text-lg animate-fade-up"
            style={{ animationDelay: '420ms' }}
          >
            Discover hand-crocheted amigurumi, blankets, wearables and home decor — every piece made
            by hand with premium yarn. Browse the collection and enquire about anything you love.
          </p>

          <div className="mt-9 flex flex-wrap gap-4 animate-fade-up" style={{ animationDelay: '540ms' }}>
            <Link
              to="/catalog"
              className="group inline-flex items-center gap-2 rounded-full bg-pine-800 px-7 py-3.5 text-sm font-medium text-cream-50 transition-all duration-300 hover:bg-pine-900 hover:shadow-[0_12px_32px_rgba(15,76,67,0.3)]"
            >
              Explore Products
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </Link>
            <Link
              to="/about"
              className="inline-flex items-center rounded-full border border-stone-300 bg-white/80 px-7 py-3.5 text-sm font-medium text-stone-700 transition-colors duration-300 hover:border-stone-400 hover:bg-white"
            >
              Our Story
            </Link>
          </div>
        </div>

        <div className="relative lg:col-span-5" aria-hidden>
          <div className="relative animate-fade-up" style={{ animationDelay: '300ms' }}>
            <div className="absolute -inset-4 -rotate-2 rounded-[2rem] border border-pine-200/70" aria-hidden />
            <div className="absolute -inset-4 rotate-1 rounded-[2rem] bg-pine-100/40" aria-hidden />
            <img
              src={HERO_IMAGE}
              alt=""
              loading="eager"
              decoding="async"
              className="relative aspect-[4/5] w-full rotate-1 rounded-[2rem] object-cover shadow-[0_32px_64px_rgba(6,38,32,0.18)] transition-transform duration-700 hover:rotate-0"
            />
            <p className="absolute -bottom-5 left-8 rounded-full bg-cream-50 px-5 py-2.5 font-serif text-sm italic text-pine-800 shadow-[0_8px_24px_rgba(6,38,32,0.12)]">
              stitched slowly, made to last
            </p>
          </div>
        </div>
      </div>
      </CursorWave>

      {/* gentle marquee divider */}
      <div className="relative border-y border-stone-200/80 bg-cream-100/70 py-3.5" aria-hidden>
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-serif text-sm italic text-pine-800/70">
          {Array.from({ length: 2 }, (_, dup) => (
            <span key={dup} className="flex gap-10">
              {['Amigurumi', '❋', 'Blankets', '❋', 'Wearables', '❋', 'Home Decor', '❋', 'Custom Orders', '❋', 'Premium Yarns', '❋'].map(
                (word, i) => (
                  <span key={i}>{word}</span>
                ),
              )}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
