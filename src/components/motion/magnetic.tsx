'use client';

import { useCallback, useRef, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { readTokenPx } from './read-token';
import { usePointerTarget } from './use-pointer-target';

type MagneticProps = {
  children: ReactNode;
  className?: string;
};

/** Pulls its child toward the pointer, at most `--distance-enter`. */
export function Magnetic({ children, className }: Readonly<MagneticProps>) {
  const ref = useRef<HTMLSpanElement>(null);

  const onMove = useCallback((event: PointerEvent, node: HTMLElement) => {
    const max = readTokenPx('--distance-enter');
    if (!max) return;
    const rect = node.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) / max;
    const dy = (event.clientY - (rect.top + rect.height / 2)) / max;
    node.style.setProperty('--mag-x', String(Math.max(-1, Math.min(1, dx))));
    node.style.setProperty('--mag-y', String(Math.max(-1, Math.min(1, dy))));
  }, []);

  const onLeave = useCallback((node: HTMLElement) => {
    node.style.setProperty('--mag-x', '0');
    node.style.setProperty('--mag-y', '0');
  }, []);

  usePointerTarget(ref, onMove, onLeave);

  return (
    <span ref={ref} className={cn('magnetic', className)}>
      {children}
    </span>
  );
}
