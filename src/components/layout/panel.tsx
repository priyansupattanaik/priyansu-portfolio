import type { ReactNode } from 'react';

import { cn, cssVars, MAX_REVEAL_INDEX } from '@/lib/utils';

type PanelProps = {
  id?: string;
  ariaLabel?: string;
  children: ReactNode;
  className?: string;
};

export function Panel({ id, ariaLabel, children, className }: Readonly<PanelProps>) {
  return (
    <section
      id={id}
      aria-labelledby={id ? `${id}-title` : undefined}
      aria-label={ariaLabel}
      className="mx-auto w-full max-w-page px-2"
    >
      <div className={cn('motion-panel border-x border-line screen-line-top screen-line-bottom', className)}>
        {children}
      </div>
    </section>
  );
}

type PanelHeaderProps = {
  children: ReactNode;
};

export function PanelHeader({ children }: Readonly<PanelHeaderProps>) {
  return <div className="panel-header px-4 py-4">{children}</div>;
}

type PanelTitleProps = {
  id: string;
  children: ReactNode;
};

export function PanelTitle({ id, children }: Readonly<PanelTitleProps>) {
  return (
    <h2 id={id} tabIndex={-1} className="text-heading text-foreground md:text-heading-lg">
      {children}
    </h2>
  );
}

type PanelContentProps = {
  children: ReactNode;
};

export function PanelContent({ children }: Readonly<PanelContentProps>) {
  return <div data-reveal>{children}</div>;
}

type RevealItemProps = {
  index: number;
  divided: boolean;
  children: ReactNode;
};

export function RevealItem({ index, divided, children }: Readonly<RevealItemProps>) {
  return (
    <div
      data-reveal-item
      style={cssVars({ '--reveal-index': Math.min(index, MAX_REVEAL_INDEX) })}
      className={cn('motion-row', divided && 'border-t border-line')}
    >
      {children}
    </div>
  );
}
