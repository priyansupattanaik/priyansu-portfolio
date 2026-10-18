'use client';

import { Moon, Sun } from 'lucide-react';

import { buttonVariants } from '@/components/ui/button';
import { toggleTheme, useTheme } from '@/hooks/use-theme';

export function ThemeToggle() {
  const isDark = useTheme();

  return (
    <button
      type="button"
      className={buttonVariants({ variant: 'ghost', size: 'icon' })}
      aria-label="Toggle theme"
      aria-pressed={isDark}
      onClick={(event) => toggleTheme(event)}
    >
      <span className="relative size-4">
        <Sun aria-hidden className="theme-icon theme-icon-sun absolute inset-0 size-4" />
        <Moon aria-hidden className="theme-icon theme-icon-moon absolute inset-0 size-4" />
      </span>
    </button>
  );
}
