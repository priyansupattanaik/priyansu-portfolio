import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
import type { CSSProperties } from 'react';

const FONT_SIZE_TOKENS = [
  'display',
  'display-lg',
  'heading',
  'heading-lg',
  'title',
  'body-lg',
  'body',
  'meta',
  'caption',
  'label',
] as const;

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: [...FONT_SIZE_TOKENS] }],
    },
  },
});

/** Merge class names with Tailwind conflict resolution. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** Typed CSS custom properties for inline style objects. */
export function cssVars(vars: Record<`--${string}`, string | number>): CSSProperties {
  return vars;
}

export const MAX_REVEAL_INDEX = 4;

const LIVE_STATUS_ID = 'live-status';

/** Write a polite live-region message for screen readers. */
export function announce(message: string): void {
  const region = document.getElementById(LIVE_STATUS_ID);
  if (!region) return;
  region.textContent = '';
  region.textContent = message;
}
