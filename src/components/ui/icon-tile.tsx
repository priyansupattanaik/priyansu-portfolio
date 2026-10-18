import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type IconTileProps = {
  children: ReactNode;
  className?: string;
};

export function IconTile({ children, className }: Readonly<IconTileProps>) {
  return (
    <span
      className={cn(
        'icon-tile inline-flex size-8 shrink-0 items-center justify-center rounded-sm border border-border bg-surface text-muted-foreground',
        className,
      )}
    >
      {children}
    </span>
  );
}
