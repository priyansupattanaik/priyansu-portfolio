"use client";

import { useEffect, useRef, useState } from "react";
import { tokenMs, tokenNumber } from "@/components/motion/config";

export type PopBox = { top: number; left: number; width: number };

const MARGIN = 16;

export function useHoverCard() {
  const [open, setOpen] = useState<string | null>(null);
  const [box, setBox] = useState<PopBox | null>(null);
  const [fine, setFine] = useState(false);
  const skip = useRef<string | null>(null);
  const openTimer = useRef(0);
  const closeTimer = useRef(0);
  const rows = useRef<Record<string, HTMLElement | null>>({});
  const cards = useRef<Record<string, HTMLDivElement | null>>({});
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
    let top = rect.top - height - gap;
    if (top < MARGIN) top = rect.bottom + gap;
    if (top + height > vh - MARGIN) top = Math.max(MARGIN, vh - height - MARGIN);
    const alignRight = vw >= 768 && rect.left + rect.width / 2 > vw / 2;
    let left = alignRight ? rect.right - width : rect.left;
    left = Math.min(Math.max(MARGIN, left), Math.max(MARGIN, vw - width - MARGIN));
    // Floor so subpixels cannot fail the 16px viewport check after layout.
    top = Math.max(MARGIN, Math.floor(top));
    left = Math.max(MARGIN, Math.floor(left));
    if (top + height > vh - MARGIN) top = Math.max(MARGIN, Math.floor(vh - height - MARGIN));
    if (left + width > vw - MARGIN) left = Math.max(MARGIN, Math.floor(vw - width - MARGIN));
    setBox((prev) => (prev && prev.top === top && prev.left === left && prev.width === width ? prev : { top, left, width }));
  }

  function clearTimers() {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
  }

  function canPreview() {
    return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  }

  function scheduleOpen(id: string, source: "hover" | "focus" = "hover") {
    if (!canPreview()) return;
    if (source === "focus" && skip.current === id) return;
    clearTimers();
    const delay = source === "focus" ? 0 : tokenMs("--d-ui") || 180;
    openTimer.current = window.setTimeout(() => {
      setOpen(id);
      requestAnimationFrame(() => place(id));
    }, delay);
  }

  useEffect(() => {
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
  }, [open]);

  function scheduleClose() {
    clearTimers();
    closeTimer.current = window.setTimeout(() => {
      setOpen(null);
      setBox(null);
    }, tokenMs("--d-fast") || 160);
  }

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
      clearTimers();
      skip.current = open;
      const row = rows.current[open];
      setOpen(null);
      setBox(null);
      row?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function onRowBlur(id: string, next: Node | null) {
    if (cards.current[id]?.contains(next)) return;
    if (!rows.current[id]?.contains(next)) skip.current = null;
    scheduleClose();
  }

  return { open, box, fine, rows, cards, scheduleOpen, scheduleClose, clearTimers, onRowBlur };
}
