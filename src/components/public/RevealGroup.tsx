import type { ReactNode } from 'react';
import { useRevealOnScroll } from '@/hooks/useRevealOnScroll';

interface RevealGroupProps {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'article' | 'ul';
}

/** Wraps a section and reveals `.reveal` descendants as they scroll into view. */
export function RevealGroup({ children, className = '', as = 'div' }: RevealGroupProps) {
  const ref = useRevealOnScroll<HTMLDivElement>();
  const Tag = as;
  return (
    <Tag ref={ref as never} className={className}>
      {children}
    </Tag>
  );
}
