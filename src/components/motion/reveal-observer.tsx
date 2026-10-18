'use client';

import { useLayoutEffect } from 'react';

import { restoreDocumentClasses } from '@/hooks/use-theme';

const REVEAL_ROOT_MARGIN = '0px 0px -10% 0px';

export function RevealObserver() {
  useLayoutEffect(() => {
    restoreDocumentClasses();
    const nodes = document.querySelectorAll<HTMLElement>('[data-reveal]');
    if (typeof IntersectionObserver === 'undefined') {
      nodes.forEach((node) => node.setAttribute('data-revealed', ''));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-revealed', '');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: REVEAL_ROOT_MARGIN, threshold: 0 },
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return null;
}
