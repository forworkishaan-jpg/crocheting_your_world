import { Sparkles, Ruler, PackageCheck, MessagesSquare } from 'lucide-react';
import { RevealGroup } from './RevealGroup';

const reasons = [
  {
    icon: Sparkles,
    title: 'Premium yarns',
    body: 'Only soft, durable, washable yarns make it into our collection — chosen to be used and loved daily.',
  },
  {
    icon: Ruler,
    title: 'Made to measure',
    body: 'Many pieces can be made to your size, color and palette. Ask us — most requests are possible.',
  },
  {
    icon: PackageCheck,
    title: 'Quality in every stitch',
    body: 'Each piece is checked stitch by stitch before it leaves the studio. If it is not right, it does not ship.',
  },
  {
    icon: MessagesSquare,
    title: 'Real, personal service',
    body: 'Enquire about anything and you will hear back from the maker — not a call center — within two business days.',
  },
];

export function WhyChooseUs() {
  return (
    <section className="border-y border-stone-100 bg-pine-950 py-20 lg:py-24" aria-labelledby="why-heading">
      <RevealGroup className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="reveal mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium uppercase tracking-[0.14em] text-pine-200/80">Why Choose Us</p>
          <h2 id="why-heading" className="mt-3 text-balance font-serif text-3xl font-light tracking-tight text-cream-50 sm:text-4xl">
            Small studio care, in every detail
          </h2>
        </div>
        <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {reasons.map((reason, i) => (
            <div
              key={reason.title}
              style={{ transitionDelay: `${i * 90}ms` }}
              className="reveal group border-t border-cream-50/15 pt-6"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-cream-50/10 text-pine-100 transition-colors duration-300 group-hover:bg-cream-50 group-hover:text-pine-900">
                <reason.icon className="h-5 w-5" strokeWidth={1.6} aria-hidden />
              </div>
              <h3 className="mt-5 font-serif text-lg text-cream-50">{reason.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-pine-100/70">{reason.body}</p>
            </div>
          ))}
        </div>
      </RevealGroup>
    </section>
  );
}
