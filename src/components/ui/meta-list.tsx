import { cn } from '@/lib/utils';

type MetaItem = {
  value: string;
  mono?: boolean;
};

type MetaListProps = {
  items: readonly MetaItem[];
  /** Span markup so the list can sit inside a disclosure summary. */
  phrasing?: boolean;
  className?: string;
};

function metaValueClass(mono: boolean | undefined): string {
  return mono
    ? 'font-mono text-caption tabular-nums text-subtle-foreground'
    : 'text-meta text-subtle-foreground';
}

export function MetaList({ items, phrasing = false, className }: Readonly<MetaListProps>) {
  const rows = items.map((item, index) => {
    const separator = index > 0 ? <span aria-hidden className="h-4 w-px bg-line" /> : null;
    const valueClass = metaValueClass(item.mono);

    if (phrasing) {
      return (
        <span key={item.value} className="flex items-center gap-2">
          {separator}
          <span className={valueClass}>{item.value}</span>
        </span>
      );
    }

    return (
      <div key={item.value} className="flex items-center gap-2">
        {separator}
        <dd className={valueClass}>{item.value}</dd>
      </div>
    );
  });

  if (phrasing) {
    return <span className={cn('mt-2 flex flex-wrap items-center gap-2', className)}>{rows}</span>;
  }

  return <dl className={cn('mt-2 flex flex-wrap items-center gap-2', className)}>{rows}</dl>;
}
