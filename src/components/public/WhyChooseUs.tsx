import { Sparkles, Ruler, PackageCheck, MessageCircleHeart } from 'lucide-react';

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
    icon: MessageCircleHeart,
    title: 'Real, personal service',
    body: 'Enquire about anything and you will hear back from the maker — not a call center — within two business days.',
  },
];

export function WhyChooseUs() {
  return (
    <section className="border-y border-stone-100 bg-stone-50/60 py-16" aria-labelledby="why-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium uppercase tracking-wider text-teal-800">Why Choose Us</p>
          <h2 id="why-heading" className="mt-2 font-serif text-3xl text-stone-900">
            Small studio care, in every detail
          </h2>
        </div>
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {reasons.map((reason) => (
            <div key={reason.title} className="text-center sm:text-left">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-teal-800/5 text-teal-800 sm:mx-0">
                <reason.icon className="h-5 w-5" strokeWidth={1.6} aria-hidden />
              </div>
              <h3 className="mt-4 font-serif text-lg text-stone-900">{reason.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-500">{reason.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
