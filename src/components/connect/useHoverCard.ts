"use client";

import { useEffect, useReducer, useRef, useState } from "react";
import { tokenNumber } from "@/components/motion/config";
import { hoverInitial, hoverLabel, hoverTransition, shownCard } from "@/lib/machines/hoverCard";

export type PopBox = {
  top: number;
  left: number;
  width: number;
  placement: "above" | "below";
  originX: number;
};

const MARGIN = 16;

export function useHoverCard() {
  const [state, send] = useReducer(hoverTransition, hoverInitial);
  const [boxes, setBoxes] = useState<Record<string, PopBox>>({});
  const [fine, setFine] = useState(false);
  const rows = useRef<Record<string, HTMLElement | null>>({});
  const cards = useRef<Record<string, HTMLDivElement | null>>({});
  const open = shownCard(state);
  const openRef = useRef<string | null>(null);
  const box = open ? boxes[open] ?? null : null;

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const apply = () => setFine(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  // Timers are effects of the opening/closing states, so a transition or an
  // unmount always cancels the pending one.
  const pendingDelay =
    state.kind === "opening" ? (state.via === "focus" ? 0 : 120) : state.kind === "closing" ? 160 : -1;
  useEffect(() => {
    if (pendingDelay < 0) return;
    const id = window.setTimeout(() => send({ type: "timer" }), pendingDelay);
    return () => window.clearTimeout(id);
  }, [state, pendingDelay]);

  function place(id: string) {
    const row = rows.current[id];
    const card = cards.current[id];
    if (!row || !card) return;
    const gap = tokenNumber("--space-8") || 8;
    const maxW = 360;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(maxW, Math.max(0, vw - MARGIN * 2));
    const rect = row.getBoundingClientRect();
    card.style.width = `${width}px`;
    card.style.maxHeight = `${Math.max(0, vh - MARGIN * 2)}px`;
    const height = Math.min(card.offsetHeight || 380, vh - MARGIN * 2);
    let placement: "above" | "below" = "above";
    let top = rect.top - height - gap;
    if (top < MARGIN) {
      top = rect.bottom + gap;
      placement = "below";
    }
    if (top + height > vh - MARGIN) top = Math.max(MARGIN, vh - height - MARGIN);
    const alignRight = vw >= 768 && rect.left + rect.width / 2 > vw / 2;
    let left = alignRight ? rect.right - width : rect.left;
    left = Math.min(Math.max(MARGIN, left), Math.max(MARGIN, vw - width - MARGIN));
    // Floor so subpixels cannot fail the 16px viewport check after layout.
    top = Math.max(MARGIN, Math.floor(top));
    left = Math.max(MARGIN, Math.floor(left));
    if (top + height > vh - MARGIN) top = Math.max(MARGIN, Math.floor(vh - height - MARGIN));
    if (left + width > vw - MARGIN) left = Math.max(MARGIN, Math.floor(vw - width - MARGIN));
    const triggerCenter = rect.left + rect.width / 2;
    const originX = Math.round(Math.min(width - 16, Math.max(16, triggerCenter - left)));
    setBoxes((prev) => {
      const cur = prev[id];
      if (
        cur &&
        cur.top === top &&
        cur.left === left &&
        cur.width === width &&
        cur.placement === placement &&
        cur.originX === originX
      ) {
        return prev;
      }
      return { ...prev, [id]: { top, left, width, placement, originX } };
    });
  }

  function canPreview() {
    return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  }

  function scheduleOpen(id: string, via: "hover" | "focus" = "hover") {
    send({ type: "request", id, via, canPreview: canPreview() });
  }

  function scheduleClose() {
    send({ type: "leave" });
  }

  function onCardEnter() {
    send({ type: "enterCard" });
  }

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => place(open));
    const card = cards.current[open];
    if (!card || typeof ResizeObserver === "undefined") return () => {
      cancelAnimationFrame(frame);
    };
    const ro = new ResizeObserver(() => place(open));
    ro.observe(card);
    const imgs = [...card.querySelectorAll("img")];
    const onLoad = () => place(open);
    imgs.forEach((img) => img.addEventListener("load", onLoad));
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      imgs.forEach((img) => img.removeEventListener("load", onLoad));
    };
  }, [open]);

  useEffect(() => {
    const onResizeOrScroll = () => {
      const id = openRef.current;
      if (id) place(id);
    };
    window.addEventListener("resize", onResizeOrScroll);
    window.addEventListener("scroll", onResizeOrScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", onResizeOrScroll);
      window.removeEventListener("scroll", onResizeOrScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      send({ type: "escape" });
      rows.current[open]?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function onRowBlur(id: string, next: Node | null) {
    if (cards.current[id]?.contains(next)) return;
    send({ type: "blurRow", id, toSameRow: !!rows.current[id]?.contains(next) });
  }

  return { open, box, boxes, fine, rows, cards, state: hoverLabel(state), scheduleOpen, scheduleClose, onCardEnter, onRowBlur };
}
