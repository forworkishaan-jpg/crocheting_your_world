import { useEffect } from 'react';

export function usePageTitle(title: string | null) {
  useEffect(() => {
    const base = 'Crochetting Your World';
    document.title = title ? `${title} | ${base}` : base;
  }, [title]);
}

export function usePageMeta(description?: string) {
  useEffect(() => {
    if (!description) return;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', description);
  }, [description]);
}
