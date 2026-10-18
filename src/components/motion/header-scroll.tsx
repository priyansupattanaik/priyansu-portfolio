'use client';

import { useEffect } from 'react';

import { readTokenPx } from './read-token';

/** Hides the site header on scroll down and shows it on scroll up. No React re-render. */
export function HeaderScroll() {
  useEffect(() => {
    const header = document.querySelector('header');
    if (!header) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let lastY = window.scrollY;
    let frame = 0;

    function onScroll(): void {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (!header || reduced.matches) {
          header?.removeAttribute('data-header');
          return;
        }
        const y = window.scrollY;
        const delta = y - lastY;
        const threshold = readTokenPx('--distance-card');
        if (y <= readTokenPx('--header-height')) header.setAttribute('data-header', 'show');
        else if (delta > threshold) header.setAttribute('data-header', 'hide');
        else if (delta < -threshold) header.setAttribute('data-header', 'show');
        lastY = y;
      });
    }

    function onMotionChange(): void {
      if (reduced.matches) header?.removeAttribute('data-header');
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    reduced.addEventListener('change', onMotionChange);
    return () => {
      window.removeEventListener('scroll', onScroll);
      reduced.removeEventListener('change', onMotionChange);
      window.cancelAnimationFrame(frame);
      header.removeAttribute('data-header');
    };
  }, []);

  return null;
}
