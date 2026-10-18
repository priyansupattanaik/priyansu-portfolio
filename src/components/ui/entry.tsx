import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

import { IconTile } from '@/components/ui/icon-tile';
import { MetaList } from '@/components/ui/meta-list';

type MetaItem = {
  value: string;
  mono?: boolean;
};

type EntryProps = {
  icon: ReactNode;
  title: ReactNode;
  subtitle?: string;
  meta: readonly MetaItem[];
  children?: ReactNode;
  /** Closed disclosure. The summary is the icon, title, and meta. */
  disclosure?: boolean;
  iconTileClassName?: string;
};

const SUMMARY_CLASS =
  'grid cursor-pointer list-none grid-cols-[2rem_1fr_1rem] items-start gap-x-3 p-4 transition-[background-color] duration-(--duration-fast) ease-(--ease-out) group-open:pb-0 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-(--accent) focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden';

export function Entry({
  icon,
  title,
  subtitle,
  meta,
  children,
  disclosure = false,
  iconTileClassName,
}: Readonly<EntryProps>) {
  if (disclosure) {
    return (
      <details className="group">
        <summary className={SUMMARY_CLASS}>
          <IconTile className={iconTileClassName ? `row-span-2 ${iconTileClassName}` : 'row-span-2'}>
            {icon}
          </IconTile>
          <h3 className="col-start-2 text-title text-foreground">{title}</h3>
          <ChevronDown
            aria-hidden
            className="col-start-3 row-start-1 size-4 self-center text-muted-foreground transition-transform duration-(--duration-fast) ease-(--ease-out) group-open:rotate-180"
          />
          <MetaList items={meta} phrasing className="col-start-2" />
        </summary>
        {children ? (
          <div className="disclosure-panel grid grid-cols-[2rem_1fr_1rem] gap-x-3 px-4 pb-4">
            <div className="col-start-2 min-w-0">{children}</div>
          </div>
        ) : null}
      </details>
    );
  }

  return (
    <article className="p-4">
      <div className="flex items-start gap-3">
        <IconTile className={iconTileClassName}>{icon}</IconTile>
        <div className="min-w-0">
          <h3 className="text-title text-foreground">{title}</h3>
          {subtitle ? <p className="text-meta text-muted-foreground">{subtitle}</p> : null}
          <MetaList items={meta} />
          {children}
        </div>
      </div>
    </article>
  );
}
