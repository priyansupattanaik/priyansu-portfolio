'use client';

import { useSyncExternalStore } from 'react';

function subscribe(query: string, onStoreChange: () => void): () => void {
  const media = window.matchMedia(query);
  media.addEventListener('change', onStoreChange);
  return () => media.removeEventListener('change', onStoreChange);
}

/** Subscribe to a media query. The server snapshot is false so markup matches hydration. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onStoreChange) => subscribe(query, onStoreChange),
    () => window.matchMedia(query).matches,
    () => false,
  );
}
