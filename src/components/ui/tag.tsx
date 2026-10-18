import type { ReactNode } from 'react';

type TagProps = {
  children: string;
  mark?: ReactNode;
};

export function Tag({ children, mark }: Readonly<TagProps>) {
  return (
    <li className="tag inline-flex h-6 items-center gap-1 rounded-sm border border-line bg-surface px-2 font-mono text-caption text-muted-foreground">
      {mark}
      {children}
    </li>
  );
}
