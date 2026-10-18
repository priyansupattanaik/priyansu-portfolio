'use client';

import { Search } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useEffect, useRef, useState } from 'react';

import { buttonVariants } from '@/components/ui/button';
import { Kbd } from '@/components/ui/kbd';

const CommandMenu = dynamic(
  () => import('@/features/command-menu/command-menu').then((mod) => mod.CommandMenu),
  { ssr: false },
);

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
}

export function CommandMenuTrigger() {
  const [isOpen, setIsOpen] = useState(false);
  const [shouldLoad, setShouldLoad] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const restoreTriggerFocus = useRef(false);

  function handlePrefetch(): void {
    setShouldLoad(true);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape' && isOpen) {
        restoreTriggerFocus.current = true;
      }
      const isCommandK = event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey);
      const isSlash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey;
      if (isCommandK) {
        event.preventDefault();
        setShouldLoad(true);
        setIsOpen((open) => !open);
        return;
      }
      if (isSlash && !isEditableTarget(event.target)) {
        event.preventDefault();
        setShouldLoad(true);
        setIsOpen(true);
      }
    }

    document.addEventListener('keydown', handleKeyDown, true);
    return () => document.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={buttonVariants({ variant: 'secondary', size: 'md', className: 'h-8 gap-2 px-3 leading-none' })}
        aria-label="Open command menu"
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        onClick={() => {
          setShouldLoad(true);
          setIsOpen(true);
        }}
        onPointerEnter={handlePrefetch}
        onFocus={handlePrefetch}
      >
        <Search aria-hidden className="size-4" />
        <span aria-hidden className="hidden sm:inline">
          Search
        </span>
        <span aria-hidden className="hidden items-center gap-1 sm:inline-flex">
          <span className="kbd-mod-mac contents">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </span>
          <span className="kbd-mod-other contents">
            <Kbd>Ctrl</Kbd>
            <Kbd>K</Kbd>
          </span>
        </span>
      </button>
      {shouldLoad ? (
        <CommandMenu
          open={isOpen}
          onOpenChange={(next) => {
            setIsOpen(next);
            if (!next && restoreTriggerFocus.current) {
              restoreTriggerFocus.current = false;
              requestAnimationFrame(() => triggerRef.current?.focus());
            }
          }}
        />
      ) : null}
    </>
  );
}
