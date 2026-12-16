import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ShoppingBag } from 'lucide-react';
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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled ? 'border-b border-stone-200/80 bg-white/95 shadow-sm backdrop-blur' : 'bg-white'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-teal-800 text-white">
            <ShoppingBag className="h-4.5 w-4.5" strokeWidth={1.8} aria-hidden />
          </span>
          <span className="font-serif text-lg font-semibold tracking-tight text-stone-900">
            {settings.business_name}
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="text-sm font-medium text-stone-600 transition hover:text-teal-800"
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/catalog"
            className="rounded-full bg-teal-800 px-5 py-2 text-sm font-medium text-white transition hover:bg-teal-900"
          >
            Explore Products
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

      {open && (
        <nav className="border-t border-stone-100 bg-white px-4 pb-4 pt-2 md:hidden" aria-label="Mobile navigation">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
            >
              {link.label}
            </Link>
          ))}
          <Link
            to="/catalog"
            onClick={() => setOpen(false)}
            className="mt-2 block rounded-full bg-teal-800 px-5 py-2.5 text-center text-sm font-medium text-white transition hover:bg-teal-900"
          >
            Explore Products
          </Link>
        </nav>
      )}
    </header>
  );
}
