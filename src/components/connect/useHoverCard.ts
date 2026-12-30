"use client";

import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from "react";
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
  // unmount always cancels the pending one. Switch immediately when another
  // card is already shown so fast pointer movement between rows feels snappy.
  const pendingDelay =
    state.kind === "opening"
      ? state.via === "focus" || state.shown !== null
        ? 0
        : 30
      : state.kind === "closing"
        ? 100
        : -1;
  useEffect(() => {
    if (pendingDelay < 0) return;
    const id = window.setTimeout(() => send({ type: "timer" }), pendingDelay);
    return () => window.clearTimeout(id);
  }, [state, pendingDelay]);

  const place = useCallback((id: string) => {
    const row = rows.current[id];
    const card = cards.current[id];
    if (!row || !card) return;
    const gap = tokenNumber("--space-8") || 8;
    const maxW = 360;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(maxW, Math.max(0, vw - MARGIN * 2));
    const rect = row.getBoundingClientRect();
    const leftLabel = row.querySelector(".connect-left")?.getBoundingClientRect();
    const context = row.querySelector(".connect-context")?.getBoundingClientRect();
    const labelRight = Math.max(leftLabel?.right ?? 0, context?.right ?? 0);
    const titleClear = labelRight > 0 ? Math.ceil(labelRight) + 24 : rect.left;
    const preferredLeft = vw >= 768
      ? Math.max(rect.left + rect.width * 0.62, titleClear)
      : rect.left;
    const left = Math.max(MARGIN, Math.floor(Math.min(vw - width - MARGIN, preferredLeft)));
    const nav = document.querySelector(".nav-bar")?.getBoundingClientRect();
    const topLimit = nav && nav.height > 0 && left < nav.right && left + width > nav.left
      ? Math.max(MARGIN, Math.ceil(nav.bottom) + Math.max(gap, 10))
      : MARGIN;
    const spaceAbove = Math.max(0, rect.top - gap - topLimit);
    const spaceBelow = Math.max(0, vh - MARGIN - rect.bottom - gap);
    const placement: "above" | "below" = spaceBelow > spaceAbove ? "below" : "above";
    const maxH = Math.min(380, vh - 120);
    const cap = Math.min(maxH, Math.floor(placement === "above" ? spaceAbove : spaceBelow));
    card.style.width = `${width}px`;
    card.style.maxHeight = `${Math.max(0, cap)}px`;
    const height = Math.min(card.offsetHeight || cap, cap);
    const top = placement === "above"
      ? Math.max(topLimit, rect.top - gap - height)
      : rect.bottom + gap;
    const triggerCenter = rect.left + rect.width * (vw >= 768 ? 0.72 : 0.5);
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
  }, []);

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

  useLayoutEffect(() => {
    if (!open) return;
    place(open);
    const card = cards.current[open];
    if (!card || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => place(open));
    ro.observe(card);
    const imgs = [...card.querySelectorAll("img")];
    const onLoad = () => place(open);
    imgs.forEach((img) => img.addEventListener("load", onLoad));
    return () => {
      ro.disconnect();
      imgs.forEach((img) => img.removeEventListener("load", onLoad));
    };
  }, [open, place]);

  useEffect(() => {
    const onResizeOrScroll = () => {
      const id = openRef.current;
      if (!id) return;
      const row = rows.current[id];
      if (!row) return;
      const rect = row.getBoundingClientRect();
      const partlyHidden = rect.top < 0 || rect.bottom > window.innerHeight;
      if (partlyHidden) {
        send({ type: "escape" });
        return;
      }
      place(id);
    };
    window.addEventListener("resize", onResizeOrScroll);
    window.addEventListener("scroll", onResizeOrScroll, { passive: true });
    return () => {
      window.removeEventListener("resize", onResizeOrScroll);
      window.removeEventListener("scroll", onResizeOrScroll);
    };
  }, [place]);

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

  return { open, boxes, fine, rows, cards, state: hoverLabel(state), scheduleOpen, scheduleClose, onCardEnter, onRowBlur };
}
