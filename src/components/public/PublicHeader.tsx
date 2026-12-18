import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/catalog', label: 'Shop All' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export function PublicHeader() {
  const { settings } = useSettings();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const initials = settings.business_name
    .split(/\s+/)
    .slice(0, 3)
    .map((word) => word[0])
    .join('');

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-500 ${
        scrolled
          ? 'border-b border-stone-200/70 bg-cream-50/90 shadow-[0_1px_24px_rgba(6,38,32,0.06)] backdrop-blur-xl'
          : 'border-b border-transparent bg-cream-50'
      }`}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3" onClick={() => setOpen(false)}>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pine-800 font-serif text-sm tracking-wide text-cream-50 transition-transform duration-500 group-hover:rotate-[15deg]">
            {initials || 'CY'}
          </span>
          <span className="font-serif text-lg font-medium tracking-tight text-stone-900">
            {settings.business_name}
          </span>
        </Link>

        <nav className="hidden items-center gap-9 md:flex" aria-label="Main navigation">
          {navLinks.map((link) => {
            const active = link.to === '/' ? location.pathname === '/' : location.pathname.startsWith(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                aria-current={active ? 'page' : undefined}
                className={`link-underline pb-0.5 text-sm transition ${
                  active ? 'text-pine-800' : 'text-stone-600 hover:text-pine-800'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            to="/catalog"
            className="group inline-flex items-center gap-1.5 rounded-full bg-pine-800 px-5 py-2.5 text-sm font-medium text-cream-50 transition-all duration-300 hover:bg-pine-900 hover:shadow-[0_8px_24px_rgba(15,76,67,0.25)]"
          >
            Explore Products
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden />
          </Link>
        </nav>

        <button
          className="rounded-lg p-2 text-stone-700 transition hover:bg-stone-100 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      <div
        className={`overflow-hidden transition-[max-height,opacity] duration-400 ease-out md:hidden ${
          open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <nav className="border-t border-stone-100 bg-cream-50 px-4 pb-6 pt-2 md:hidden" aria-label="Mobile navigation">
          {navLinks.map((link, i) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              style={{ transitionDelay: open ? `${60 + i * 40}ms` : '0ms' }}
              className={`block border-b border-stone-100 py-3.5 font-serif text-xl transition ${
                open ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
              } ${i === 0 ? 'pt-4' : ''}`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/catalog"
            onClick={() => setOpen(false)}
            className="mt-5 block rounded-full bg-pine-800 px-5 py-3 text-center text-sm font-medium text-cream-50 transition hover:bg-pine-900"
          >
            Explore Products
          </Link>
        </nav>
      </div>
    </header>
  );
}
