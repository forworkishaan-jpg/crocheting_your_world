import { Link } from 'react-router-dom';
import { Instagram, Facebook, Mail, Phone, MapPin } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';
import type { SocialLinks } from '@/lib/types';

const socialIcons: Record<keyof SocialLinks, typeof Instagram> = {
  instagram: Instagram,
  facebook: Facebook,
  pinterest: Instagram,
  etsy: ShoppingBagIcon,
  tiktok: ShoppingBagIcon,
};

function ShoppingBagIcon(props: React.SVGProps<SVGSVGElement>) {
  // lucide is tree-shaken per-icon; reuse Mail glyph shape closest to a storefront tag
  return <Mail {...props} />;
}

const socialLabels: Record<keyof SocialLinks, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  pinterest: 'Pinterest',
  etsy: 'Etsy',
  tiktok: 'TikTok',
};

export function PublicFooter() {
  const { settings } = useSettings();
  const socialEntries = Object.entries(settings.social_links ?? {}).filter(
    ([, url]) => typeof url === 'string' && url.trim() !== '',
  ) as [keyof SocialLinks, string][];

  return (
    <footer className="bg-pine-950 text-pine-100/70">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-cream-50 font-serif text-sm text-pine-900">
                CY
              </span>
              <span className="font-serif text-lg font-medium text-cream-50">
                {settings.business_name}
              </span>
            </div>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-pine-100/60">
              {settings.business_description || 'Handmade crochet pieces, crafted one stitch at a time.'}
            </p>
            {socialEntries.length > 0 && (
              <div className="mt-6 flex gap-3">
                {socialEntries.map(([key, url]) => {
                  const Icon = socialIcons[key] ?? Instagram;
                  return (
                    <a
                      key={key}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={socialLabels[key] ?? key}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-cream-50/20 text-pine-100/70 transition-all duration-300 hover:border-cream-50 hover:bg-cream-50 hover:text-pine-900"
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-cream-50">Explore</h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li><Link to="/" className="transition hover:text-cream-50">Home</Link></li>
              <li><Link to="/catalog" className="transition hover:text-cream-50">Shop All</Link></li>
              <li><Link to="/about" className="transition hover:text-cream-50">About</Link></li>
              <li><Link to="/contact" className="transition hover:text-cream-50">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-cream-50">Get in Touch</h3>
            <ul className="mt-5 space-y-3 text-sm">
              {settings.contact_email && (
                <li className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-pine-200/50" aria-hidden />
                  <a href={`mailto:${settings.contact_email}`} className="transition hover:text-cream-50">
                    {settings.contact_email}
                  </a>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 text-pine-200/50" aria-hidden />
                  <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="transition hover:text-cream-50">
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.address && (
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-pine-200/50" aria-hidden />
                  <span>{settings.address}</span>
                </li>
              )}
              {!settings.contact_email && !settings.phone && !settings.address && (
                <li className="text-pine-100/40">Contact details coming soon.</li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-cream-50/10 pt-8 sm:flex-row">
          <p className="text-xs text-pine-100/40">
            {settings.footer_text || `© ${new Date().getFullYear()} ${settings.business_name}. All rights reserved.`}
          </p>
          <Link to="/admin" className="text-xs text-pine-100/25 transition hover:text-pine-100/60">
            Owner Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
