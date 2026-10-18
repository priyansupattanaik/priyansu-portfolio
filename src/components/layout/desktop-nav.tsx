'use client';

import { useLayoutEffect, useRef } from 'react';

import { Magnetic } from '@/components/motion/magnetic';
import { SECTIONS } from '@/config/navigation';
import { useActiveSection } from '@/hooks/use-active-section';
import { cn } from '@/lib/utils';

export function DesktopNav() {
  const activeSection = useActiveSection();
  const navRef = useRef<HTMLElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const pill = pillRef.current;
    if (!nav || !pill) return;

    function place(): void {
      if (!nav || !pill) return;
      const current = nav.querySelector<HTMLElement>('[aria-current="true"]');
      if (!current) {
        pill.style.opacity = '0';
        return;
      }
      const navBox = nav.getBoundingClientRect();
      const box = current.getBoundingClientRect();
      if (!pill.style.width) pill.style.width = `${box.width}px`;
      const base = pill.getBoundingClientRect().width || box.width;
      pill.style.setProperty('--pill-x', `${box.left - navBox.left}px`);
      pill.style.setProperty('--pill-s', String(base ? box.width / base : 1));
      pill.style.opacity = '1';
    }

    place();
    window.addEventListener('resize', place);
    return () => window.removeEventListener('resize', place);
  }, [activeSection]);

  return (
    <nav ref={navRef} aria-label="Primary" className="relative hidden items-center gap-1 md:flex">
      <span ref={pillRef} aria-hidden className="nav-pill rounded-md" />
      {SECTIONS.filter((section) => section.inNav).map((section) => {
        const isCurrent = activeSection === section.id;
        return (
          <Magnetic key={section.id}>
            <a
              href={`#${section.id}`}
              aria-current={isCurrent ? 'true' : undefined}
              className={cn(
                'relative z-10 inline-flex h-8 items-center rounded-md px-2 text-meta leading-none text-muted-foreground transition-[color,background-color,transform] duration-(--duration-fast) ease-(--ease-out) hover:bg-surface-2 hover:text-foreground active:scale-(--scale-press)',
                isCurrent && 'text-foreground',
              )}
            >
              {section.label}
            </a>
          </Magnetic>
        );
      })}
    </nav>
  );
}
