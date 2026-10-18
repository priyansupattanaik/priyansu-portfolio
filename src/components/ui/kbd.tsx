import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type KbdProps = {
  children: ReactNode;
  className?: string;
};

export function Kbd({ children, className }: Readonly<KbdProps>) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 min-w-5 items-center justify-center rounded-xs border border-border bg-surface px-1 font-mono text-caption text-subtle-foreground',
        className,
      )}
    >
      {children}
    </kbd>
  );
}
