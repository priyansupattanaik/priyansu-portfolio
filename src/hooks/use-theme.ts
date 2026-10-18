'use client';

import { useSyncExternalStore } from 'react';

import { announce } from '@/lib/utils';

const THEME_STORAGE_KEY = 'theme';
const THEME_CHANGE_EVENT = 'theme-change';

function subscribe(onStoreChange: () => void): () => void {
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);
  window.addEventListener('storage', onStoreChange);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
    window.removeEventListener('storage', onStoreChange);
  };
}

function isDarkTheme(): boolean {
  return document.documentElement.classList.contains('dark');
}

/** Read whether the dark theme class is active. */
export function useTheme(): boolean {
  return useSyncExternalStore(subscribe, isDarkTheme, () => false);
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => unknown;
};

type ToggleOrigin = {
  clientX: number;
  clientY: number;
};

function applyNextTheme(): void {
  const root = document.documentElement;
  const nextIsDark = !root.classList.contains('dark');
  root.classList.add('theme-switching');
  root.classList.toggle('dark', nextIsDark);
  root.style.colorScheme = nextIsDark ? 'dark' : 'light';
  localStorage.setItem(THEME_STORAGE_KEY, nextIsDark ? 'dark' : 'light');
  announce(nextIsDark ? 'Theme set to dark' : 'Theme set to light');
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  requestAnimationFrame(() => {
    root.classList.remove('theme-switching');
  });
}

/**
 * Swap the theme without animating color transitions across the page. Where the View Transitions
 * API exists and motion is allowed, the new theme is revealed as a circle from the pointer.
 */
export function toggleTheme(origin?: ToggleOrigin): void {
  const doc = document as ViewTransitionDocument;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof doc.startViewTransition !== 'function' || reduceMotion) {
    applyNextTheme();
    return;
  }

  const hasPointer = origin !== undefined && (origin.clientX !== 0 || origin.clientY !== 0);
  const x = hasPointer ? origin.clientX : window.innerWidth / 2;
  const y = hasPointer ? origin.clientY : window.innerHeight / 2;
  const root = document.documentElement;
  root.style.setProperty('--theme-origin-x', `${x}px`);
  root.style.setProperty('--theme-origin-y', `${y}px`);
  doc.startViewTransition(applyNextTheme);
}

/** Re-apply classes the blocking script set, in case hydration rewrites the root class list. */
export function restoreDocumentClasses(): void {
  const root = document.documentElement;
  root.classList.add('js');
  const stored = localStorage.getItem(THEME_STORAGE_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const isDark = stored === 'dark' || (stored !== 'light' && prefersDark);
  root.classList.toggle('dark', isDark);
  root.style.colorScheme = isDark ? 'dark' : 'light';
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform) || navigator.userAgent.includes('Mac');
  root.classList.toggle('os-mac', isMac);
}
