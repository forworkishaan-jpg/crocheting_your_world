import { useEffect, useRef } from 'react';

/**
 * Reveals the referenced element(s) when they scroll into view.
 * Attach the returned ref to a container; every descendant with the
 * `reveal` class (or the element itself) gains `is-visible` once shown.
 * Stagger children by adding `style={{ transitionDelay }}` to each.
 */
export function useRevealOnScroll<T extends HTMLElement = HTMLDivElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const targets = [
      ...(root.classList.contains('reveal') ? [root] : []),
      ...Array.from(root.querySelectorAll<HTMLElement>('.reveal')),
    ];
    if (targets.length === 0) return;

    if (typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return ref;
}
