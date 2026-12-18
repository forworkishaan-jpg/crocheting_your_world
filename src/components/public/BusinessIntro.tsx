import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { RevealGroup } from './RevealGroup';

const STORY_IMAGE =
  'https://images.pexels.com/photos/10474396/pexels-photo-10474396.jpeg?auto=compress&cs=tinysrgb&w=1260&h=1500&dpr=2';

export function BusinessIntro() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28" aria-labelledby="about-teaser">
      <RevealGroup className="grid items-center gap-14 lg:grid-cols-2">
        <div className="reveal relative">
          <div className="grid grid-cols-2 gap-4">
            <img
              src="https://images.pexels.com/photos/7585574/pexels-photo-7585574.jpeg?auto=compress&cs=tinysrgb&w=640&h=800&dpr=2"
              alt="Finished crochet piece held in maker's hands"
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full rounded-2xl object-cover shadow-[0_20px_48px_rgba(6,38,32,0.14)]"
            />
            <img
              src="https://images.pexels.com/photos/3945632/pexels-photo-3945632.jpeg?auto=compress&cs=tinysrgb&w=640&h=800&dpr=2"
              alt="Close-up of hands crocheting with a hook and soft yarn"
              loading="lazy"
              decoding="async"
              className="mt-10 aspect-[4/5] w-full rounded-2xl object-cover shadow-[0_20px_48px_rgba(6,38,32,0.14)]"
            />
          </div>
          <div
            className="pointer-events-none absolute -bottom-8 left-1/2 -z-10 h-40 w-3/4 rounded-full bg-pine-100/70 blur-3xl"
            aria-hidden
          />
        </div>

        <div className="reveal" style={{ transitionDelay: '120ms' }}>
          <p className="text-sm font-medium uppercase tracking-[0.14em] text-pine-700">Our Story</p>
          <h2 id="about-teaser" className="mt-3 text-balance font-serif text-3xl font-light leading-[1.15] tracking-tight text-stone-900 sm:text-4xl lg:text-[2.75rem]">
            Every piece begins with a single stitch
          </h2>
          <p className="mt-6 text-base leading-relaxed text-stone-600">
            Crocheting Your World is a small studio built on a simple love of making. Each blanket,
            amigurumi friend and wearable piece is crocheted by hand — no machines, no shortcuts —
            using premium yarns chosen to last and soften with age.
          </p>
          <p className="mt-4 text-base leading-relaxed text-stone-600">
            Whether you are looking for a one-of-a-kind gift or something special for your own home,
            we would love to make it for you.
          </p>
          <Link
            to="/about"
            className="group mt-8 inline-flex items-center gap-2 text-sm font-medium text-pine-800"
          >
            <span className="link-underline pb-0.5">Read more about us</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </RevealGroup>
    </section>
  );
}
