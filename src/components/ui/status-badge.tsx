type StatusBadgeProps = {
  children: string;
  variant?: 'live' | 'completed';
};

export function StatusBadge({ children, variant = 'live' }: Readonly<StatusBadgeProps>) {
  if (variant === 'completed') {
    return (
      <span className="inline-flex h-6 items-center gap-1.5 rounded-full border border-status-completed/30 px-2 font-mono text-caption text-status-completed">
        <span aria-hidden className="size-1.5 rounded-full bg-status-completed" />
        {children}
      </span>
    );
  }

  return (
    <span className="inline-flex h-6 items-center gap-2 rounded-full border border-border px-2 font-mono text-caption text-muted-foreground">
      <span aria-hidden className="live-dot size-2 rounded-full bg-accent" />
      {children}
    </span>
  );
}
