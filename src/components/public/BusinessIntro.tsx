import { Link } from 'react-router-dom';
import { HeartHandshake } from 'lucide-react';

export function BusinessIntro() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8" aria-labelledby="about-teaser">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <div className="relative">
          <div className="grid grid-cols-2 gap-4">
            {[
              'from-teal-100 to-teal-50',
              'from-amber-100 to-amber-50',
              'from-rose-100 to-rose-50',
              'from-stone-100 to-stone-50',
            ].map((grad, i) => (
              <div
                key={i}
                className={`aspect-square rounded-2xl bg-gradient-to-br ${grad} ${
                  i % 2 === 1 ? 'translate-y-6' : ''
                } flex items-center justify-center`}
              >
                <span className="font-serif text-4xl text-teal-900/20">
                  {['❋', '✿', '❀', '✾'][i]}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="inline-flex items-center gap-1.5 text-sm font-medium uppercase tracking-wider text-teal-800">
            <HeartHandshake className="h-4 w-4" aria-hidden />
            Our Story
          </p>
          <h2 id="about-teaser" className="mt-3 font-serif text-3xl leading-snug text-stone-900 sm:text-4xl">
            Every piece begins with a single stitch
          </h2>
          <p className="mt-5 text-base leading-relaxed text-stone-600">
            Crochetting Your World is a small studio built on a simple love of making. Each blanket,
            amigurumi friend and wearable piece is crocheted by hand — no machines, no shortcuts —
            using premium yarns chosen to last and soften with age.
          </p>
          <p className="mt-4 text-base leading-relaxed text-stone-600">
            Whether you are looking for a one-of-a-kind gift or something special for your own home,
            we would love to make it for you.
          </p>
          <Link
            to="/about"
            className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-teal-800 transition hover:gap-3"
          >
            Read more about us
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
