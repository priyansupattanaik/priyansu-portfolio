'use client';

import { useSyncExternalStore } from 'react';

import { SECTIONS, type SectionId } from '@/config/navigation';

const SECTION_IDS: readonly SectionId[] = SECTIONS.map((section) => section.id);
const ACTIVE_ROOT_MARGIN = '-30% 0px -55% 0px';
const ACTIVE_CHANGE_EVENT = 'active-section-change';

let activeSection: SectionId | null = null;
let observer: IntersectionObserver | null = null;
let subscribers = 0;

function emit(): void {
  window.dispatchEvent(new Event(ACTIVE_CHANGE_EVENT));
}

function ensureObserver(): void {
  if (observer) return;
  observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      const top = visible[0];
      if (!top) return;
      const id = top.target.id;
      if (!SECTION_IDS.includes(id as SectionId)) return;
      if (activeSection === id) return;
      activeSection = id as SectionId;
      emit();
    },
    { rootMargin: ACTIVE_ROOT_MARGIN, threshold: [0, 0.25, 0.5, 1] },
  );

  for (const id of SECTION_IDS) {
    const element = document.getElementById(id);
    if (element) observer.observe(element);
  }
}

function subscribe(onStoreChange: () => void): () => void {
  subscribers += 1;
  ensureObserver();
  window.addEventListener(ACTIVE_CHANGE_EVENT, onStoreChange);
  return () => {
    subscribers -= 1;
    window.removeEventListener(ACTIVE_CHANGE_EVENT, onStoreChange);
    if (subscribers === 0 && observer) {
      observer.disconnect();
      observer = null;
    }
  };
}

/** The section currently crossing the reading band. One observer for every section id. */
export function useActiveSection(): SectionId | null {
  return useSyncExternalStore(
    subscribe,
    () => activeSection,
    () => null,
  );
}
