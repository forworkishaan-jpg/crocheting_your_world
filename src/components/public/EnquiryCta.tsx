import { Link } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';
import { RevealGroup } from './RevealGroup';

export function EnquiryCta() {
  const { settings } = useSettings();

  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
      <RevealGroup>
        <div className="reveal relative overflow-hidden rounded-[2rem] bg-pine-800 px-6 py-16 text-center sm:px-16 lg:py-20">
          <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-pine-700/50 blur-3xl" aria-hidden />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-pine-900/80 blur-3xl" aria-hidden />

          <div className="relative">
            <h2 className="mx-auto max-w-2xl text-balance font-serif text-3xl font-light leading-tight tracking-tight text-cream-50 sm:text-4xl lg:text-5xl">
              Something special in mind?
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-pine-100/85">
              Browse the collection and enquire about any piece — or reach out directly and tell us what
              you would like made. Custom orders are always welcome.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-4">
              <Link
                to="/catalog"
                className="group inline-flex items-center gap-2 rounded-full bg-cream-50 px-7 py-3.5 text-sm font-medium text-pine-900 transition-all duration-300 hover:bg-white hover:shadow-[0_12px_32px_rgba(0,0,0,0.25)]"
              >
                Explore Products
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </Link>
              {settings.contact_email && (
                <a
                  href={`mailto:${settings.contact_email}`}
                  className="inline-flex items-center gap-2 rounded-full border border-cream-50/30 px-7 py-3.5 text-sm font-medium text-cream-50 transition-colors duration-300 hover:bg-cream-50/10"
                >
                  <Mail className="h-4 w-4" aria-hidden />
                  Contact Us
                </a>
              )}
            </div>
          </div>
        </div>
      </RevealGroup>
    </section>
  );
}
