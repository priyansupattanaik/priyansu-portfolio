'use client';

import { useEffect, type RefObject } from 'react';

import { FINE_POINTER_QUERY } from './read-token';

type MoveHandler = (event: PointerEvent, node: HTMLElement) => void;
type LeaveHandler = (node: HTMLElement) => void;

/** Binds pointer move and leave on one element, and only while the fine-pointer query matches. */
export function usePointerTarget(
  ref: RefObject<HTMLElement | null>,
  onMove: MoveHandler,
  onLeave: LeaveHandler,
): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const query = window.matchMedia(FINE_POINTER_QUERY);

    function move(event: PointerEvent): void {
      const node = ref.current;
      if (!node || !query.matches) return;
      onMove(event, node);
    }

    function leave(): void {
      const node = ref.current;
      if (!node) return;
      onLeave(node);
    }

    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [ref, onMove, onLeave]);
}
