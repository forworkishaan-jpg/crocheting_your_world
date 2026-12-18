import { Mail, MapPin, Clock, MessageCircle, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { useSettings } from '@/hooks/useSettings';
import { usePageTitle, usePageMeta } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/Button';
import { whatsappUrl } from '@/lib/whatsapp';

export function ContactPage() {
  const { settings } = useSettings();
  usePageTitle('Contact');
  usePageMeta('Get in touch with Crocheting Your World. Ask about custom orders, availability or anything handmade.');

  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    if (!settings.contact_email) return;
    try {
      await navigator.clipboard.writeText(settings.contact_email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable; the mailto link still works
    }
  };

  return (
    <>
      <section className="border-b border-stone-100 bg-cream-100/60">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h1 className="text-balance font-serif text-4xl font-light tracking-tightest text-stone-900 sm:text-5xl">Get in Touch</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-stone-500">
            Questions about a piece, a custom order, or anything else? Reach out directly — every
            note is read by the maker and answered personally.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <h2 className="font-serif text-2xl text-stone-900">Contact Details</h2>
            <ul className="mt-6 space-y-5">
              {settings.contact_email && (
                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pine-800/5 text-pine-800">
                    <Mail className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-stone-900">Email</p>
                    <a href={`mailto:${settings.contact_email}`} className="transition hover:text-pine-800">
                      {settings.contact_email}
                    </a>
                  </div>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pine-800/5 text-pine-800">
                    <MessageCircle className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-stone-900">WhatsApp</p>
                    <a
                      href={whatsappUrl('Hello! I have a question about your crochet pieces.')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-stone-500 transition hover:text-pine-800"
                    >
                      {settings.phone}
                    </a>
                  </div>
                </li>
              )}
              {settings.address && (
                <li className="flex items-start gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pine-800/5 text-pine-800">
                    <MapPin className="h-4.5 w-4.5" aria-hidden />
                  </span>
                  <div>
                    <p className="text-sm font-medium text-stone-900">Studio</p>
                    <p className="text-sm text-stone-500">{settings.address}</p>
                  </div>
                </li>
              )}
              <li className="flex items-start gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pine-800/5 text-pine-800">
                  <Clock className="h-4.5 w-4.5" aria-hidden />
                </span>
                <div>
                  <p className="text-sm font-medium text-stone-900">Response Time</p>
                  <p className="text-sm text-stone-500">Usually within 1–2 business days.</p>
                </div>
              </li>
            </ul>
            {!settings.contact_email && !settings.phone && !settings.address && (
              <p className="mt-6 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-sm text-stone-500">
                Contact details are being updated. Please check back soon.
              </p>
            )}
          </div>

          <div className="lg:col-span-3">
            <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white p-8 text-center shadow-sm sm:p-12">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-pine-800/5 text-pine-800">
                <Mail className="h-6 w-6" aria-hidden />
              </span>
              <h2 className="mt-5 font-serif text-2xl text-stone-900">Send us an email</h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-stone-500">
                Write to us at the address below with your question or custom order idea, and we
                will get back to you personally.
              </p>
              {settings.contact_email ? (
                <>
                  <a
                    href={`mailto:${settings.contact_email}?subject=${encodeURIComponent('Enquiry from Crocheting Your World website')}`}
                    className="mt-6 break-all rounded-xl bg-cream-100 px-5 py-3 font-serif text-lg text-pine-800 transition hover:bg-pine-50"
                  >
                    {settings.contact_email}
                  </a>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <a
                      href={`mailto:${settings.contact_email}?subject=${encodeURIComponent('Enquiry from Crocheting Your World website')}`}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-pine-800 px-5 py-2.5 text-sm font-medium text-cream-50 shadow-sm transition-all duration-300 hover:bg-pine-900 hover:shadow-[0_10px_28px_rgba(15,76,67,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pine-700 focus-visible:ring-offset-2"
                    >
                      <Mail className="h-4 w-4" aria-hidden />
                      Open Email App
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-400 focus-visible:ring-offset-2"
                    >
                      {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                      {copied ? 'Copied' : 'Copy Address'}
                    </button>
                  </div>
                </>
              ) : (
                <p className="mt-6 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-sm text-stone-500">
                  The email address is being updated. Please check back soon.
                </p>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
