import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ImageOff } from 'lucide-react';

interface EmptyStateProps {
  icon?: 'image' | 'box' | 'inbox';
  title: string;
  message: string;
  action?: { label: string; to?: string; onClick?: () => void };
  children?: ReactNode;
}

const icons = {
  image: ImageOff,
  box: ImageOff,
  inbox: ImageOff,
};

export function EmptyState({ icon = 'box', title, message, action, children }: EmptyStateProps) {
  const Icon = icons[icon];
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-6 py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm">
        <Icon className="h-6 w-6 text-stone-400" aria-hidden />
      </div>
      <h3 className="mt-4 font-serif text-lg text-stone-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-stone-500">{message}</p>
      {action && (
        <div className="mt-5">
          {action.to ? (
            <Link
              to={action.to}
              className="inline-flex items-center rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-teal-800"
            >
              {action.label}
            </Link>
          ) : (
            <button
              onClick={action.onClick}
              className="inline-flex items-center rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-teal-800"
            >
              {action.label}
            </button>
          )}
        </div>
      )}
      {children}
    </div>
  );
}
