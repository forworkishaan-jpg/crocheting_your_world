import { Link } from 'react-router-dom';
import { Instagram, Facebook, Mail, Phone, MapPin, ShoppingBag } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';
import type { SocialLinks } from '@/lib/types';

const socialIcons: Record<keyof SocialLinks, typeof Instagram> = {
  instagram: Instagram,
  facebook: Facebook,
  pinterest: Instagram,
  etsy: ShoppingBag,
  tiktok: ShoppingBag,
};

const socialLabels: Record<keyof SocialLinks, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  pinterest: 'Pinterest',
  etsy: 'Etsy',
  tiktok: 'TikTok',
};

export function PublicFooter({ emailOnly = false }: { emailOnly?: boolean }) {
  const { settings } = useSettings();
  const socialEntries = Object.entries(settings.social_links ?? {}).filter(
    ([, url]) => typeof url === 'string' && url.trim() !== '',
  ) as [keyof SocialLinks, string][];

  return (
    <footer className="border-t border-stone-200 bg-stone-50">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-800 text-white">
                <ShoppingBag className="h-4.5 w-4.5" strokeWidth={1.8} aria-hidden />
              </span>
              <span className="font-serif text-lg font-semibold text-stone-900">
                {settings.business_name}
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone-500">
              {settings.business_description || 'Handmade crochet pieces, crafted one stitch at a time.'}
            </p>
            {socialEntries.length > 0 && (
              <div className="mt-5 flex gap-3">
                {socialEntries.map(([key, url]) => {
                  const Icon = socialIcons[key] ?? Instagram;
                  return (
                    <a
                      key={key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={socialLabels[key] ?? key}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-500 transition hover:border-teal-700 hover:text-teal-800"
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li><Link to="/" className="text-stone-500 transition hover:text-teal-800">Home</Link></li>
              <li><Link to="/catalog" className="text-stone-500 transition hover:text-teal-800">Shop All</Link></li>
              <li><Link to="/about" className="text-stone-500 transition hover:text-teal-800">About</Link></li>
              <li><Link to="/contact" className="text-stone-500 transition hover:text-teal-800">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-stone-900">Get in Touch</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-stone-500">
              {settings.contact_email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-stone-400" aria-hidden />
                  <a href={`mailto:${settings.contact_email}`} className="transition hover:text-teal-800">
                    {settings.contact_email}
                  </a>
                </li>
              )}
              {!emailOnly && settings.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-stone-400" aria-hidden />
                  <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="transition hover:text-teal-800">
                    {settings.phone}
                  </a>
                </li>
              )}
              {!emailOnly && settings.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-stone-400" aria-hidden />
                  <span>{settings.address}</span>
                </li>
              )}
              {!settings.contact_email && (emailOnly || (!settings.phone && !settings.address)) && (
                <li className="text-stone-400">Contact details coming soon.</li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-stone-200 pt-8 sm:flex-row">
          <p className="text-xs text-stone-400">
            {settings.footer_text || `© ${new Date().getFullYear()} ${settings.business_name}. All rights reserved.`}
          </p>
          <Link to="/admin" className="text-xs text-stone-300 transition hover:text-stone-500">
            Owner Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
