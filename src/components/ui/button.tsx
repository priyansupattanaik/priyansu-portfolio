import type { ComponentProps, ReactNode } from 'react';

import { Magnetic } from '@/components/motion/magnetic';
import { cn } from '@/lib/utils';

const VARIANT_CLASS = {
  primary:
    'h-10 px-4 gap-2 rounded-md bg-foreground text-background text-meta font-medium hover:bg-foreground/90',
  secondary:
    'h-10 px-4 gap-2 rounded-md border border-border bg-background text-foreground text-meta font-medium hover:border-border-strong hover:bg-surface-2',
  ghost:
    'rounded-md text-muted-foreground extend-touch-target hover:bg-surface-2 hover:text-foreground',
} as const;

const SIZE_CLASS = {
  md: 'inline-flex items-center justify-center',
  icon: 'inline-flex size-8 items-center justify-center p-0',
} as const;

const INTERACTION_CLASS =
  'transition-[color,background-color,border-color,transform] duration-(--duration-fast) ease-(--ease-out) active:scale-(--scale-press) disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50';

type Variant = keyof typeof VARIANT_CLASS;
type Size = keyof typeof SIZE_CLASS;

type ButtonStyleProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
};

/** Shared button classes. Variant names are complete strings so Tailwind can see them. */
export function buttonVariants({
  variant = 'primary',
  size = 'md',
  className,
}: ButtonStyleProps = {}): string {
  return cn(VARIANT_CLASS[variant], SIZE_CLASS[size], INTERACTION_CLASS, className);
}

type ButtonProps = ButtonStyleProps & ComponentProps<'button'> & { href?: undefined };
type LinkButtonProps = ButtonStyleProps & ComponentProps<'a'> & { href: string };

export function Button(props: ButtonProps | LinkButtonProps) {
  const { variant = 'primary', size = 'md', className, ...rest } = props;
  const classes = buttonVariants({ variant, size, className });

  let control: ReactNode;
  if ('href' in rest && typeof rest.href === 'string') {
    control = <a className={classes} {...rest} />;
  } else {
    const buttonProps = rest as ComponentProps<'button'>;
    control = <button className={classes} {...buttonProps} />;
  }

  if (variant === 'primary') return <Magnetic>{control}</Magnetic>;
  return control;
}
