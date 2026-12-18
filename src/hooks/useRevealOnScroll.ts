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

    const collectTargets = (node: Element): HTMLElement[] => [
      ...(node.classList.contains('reveal') ? [node as HTMLElement] : []),
      ...Array.from(node.querySelectorAll<HTMLElement>('.reveal')),
    ];

    if (typeof IntersectionObserver === 'undefined') {
      collectTargets(root).forEach((el) => el.classList.add('is-visible'));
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

    const observeNew = (node: Element) => {
      collectTargets(node).forEach((el) => {
        if (!el.classList.contains('is-visible')) observer.observe(el);
      });
    };

    observeNew(root);

    // Content that renders after async data loads (e.g. product grids replacing
    // a skeleton) is added after mount and must also be observed.
    const mutationObserver = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node instanceof Element) observeNew(node);
        });
      });
    });
    mutationObserver.observe(root, { childList: true, subtree: true });

    return () => {
      mutationObserver.disconnect();
      observer.disconnect();
    };
  }, []);

  return ref;
}
