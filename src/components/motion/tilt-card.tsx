'use client';

import { useCallback, useRef, type ReactNode } from 'react';

import { cn } from '@/lib/utils';

import { usePointerTarget } from './use-pointer-target';

type TiltCardProps = {
  children: ReactNode;
  className?: string;
};

/** Pointer tilt up to `--tilt-max`, with the shared cursor spotlight. */
export function TiltCard({ className, children }: Readonly<TiltCardProps>) {
  const ref = useRef<HTMLDivElement>(null);

  const onMove = useCallback((event: PointerEvent, card: HTMLElement) => {
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty('--card-x', `${event.clientX - rect.left}px`);
    card.style.setProperty('--card-y', `${event.clientY - rect.top}px`);
    card.style.setProperty('--tilt-x', String(py * -2));
    card.style.setProperty('--tilt-y', String(px * 2));
  }, []);

  const onLeave = useCallback((card: HTMLElement) => {
    card.style.setProperty('--tilt-x', '0');
    card.style.setProperty('--tilt-y', '0');
  }, []);

  usePointerTarget(ref, onMove, onLeave);

  return (
    <div ref={ref} className={cn('tilt-card relative', className)}>
      <span aria-hidden className="cover-card-spotlight pointer-events-none absolute inset-0" />
      {children}
    </div>
  );
}
