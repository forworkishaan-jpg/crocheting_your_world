import { Link } from 'react-router-dom';
import { Mail, ArrowRight } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';

export function EnquiryCta() {
  const { settings } = useSettings();

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="overflow-hidden rounded-3xl bg-teal-900 px-6 py-14 text-center sm:px-16">
        <h2 className="font-serif text-3xl text-white sm:text-4xl">
          Something special in mind?
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-teal-100">
          Browse the collection and enquire about any piece — or reach out directly and tell us what
          you would like made. Custom orders are always welcome.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3 text-sm font-medium text-teal-900 shadow-sm transition hover:bg-teal-50"
          >
            Explore Products
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          {settings.contact_email && (
            <a
              href={`mailto:${settings.contact_email}`}
              className="inline-flex items-center gap-2 rounded-full border border-teal-400/50 px-7 py-3 text-sm font-medium text-white transition hover:bg-teal-800"
            >
              <Mail className="h-4 w-4" aria-hidden />
              Contact Us
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
