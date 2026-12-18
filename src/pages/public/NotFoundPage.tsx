import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { usePageTitle } from '@/hooks/usePageMeta';

export function NotFoundPage() {
  usePageTitle('Page Not Found');

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-pine-800/5 text-pine-800">
        <ShoppingBag className="h-7 w-7" strokeWidth={1.5} aria-hidden />
      </div>
      <p className="mt-6 text-sm font-medium uppercase tracking-[0.14em] text-pine-700">404</p>
      <h1 className="mt-2 text-balance font-serif text-3xl font-light tracking-tight text-stone-900">This page has come undone</h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-stone-500">
        The page you are looking for does not exist or has moved. Let's get you back to something
        beautiful.
      </p>
      <div className="mt-8 flex gap-3">
        <Link
          to="/"
          className="rounded-full bg-pine-800 px-6 py-2.5 text-sm font-medium text-cream-50 transition hover:bg-pine-900"
        >
          Back to Home
        </Link>
        <Link
          to="/catalog"
          className="rounded-full border border-stone-300 bg-white px-6 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-stone-50"
        >
          Explore Products
        </Link>
      </div>
    </div>
  );
}
