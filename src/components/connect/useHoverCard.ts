"use client";

import { useEffect, useRef, useState } from "react";
import { tokenMs, tokenNumber } from "@/components/motion/config";

export type PopBox = { top: number; left: number; width: number };

export function useHoverCard() {
  const [open, setOpen] = useState<string | null>(null);
  const [box, setBox] = useState<PopBox | null>(null);
  const [fine, setFine] = useState(false);
  const skip = useRef<string | null>(null);
  const openTimer = useRef(0);
  const closeTimer = useRef(0);
  const rows = useRef<Record<string, HTMLElement | null>>({});
  const cards = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    const apply = () => setFine(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  function place(id: string) {
    const row = rows.current[id];
    const card = cards.current[id];
    if (!row || !card) return;
    const margin = tokenNumber("--space-16");
    const gap = tokenNumber("--space-8");
    const travel = tokenNumber("--space-8");
    const side = tokenNumber("--space-32");
    const maxW = tokenNumber("--card-pop");
    const split = tokenNumber("--bp-split");
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const width = Math.min(maxW, vw - side);
    const rect = row.getBoundingClientRect();
    const parentEl = row.parentElement ?? row;
    const parent = parentEl.getBoundingClientRect();
    const pMatrix = new DOMMatrix(getComputedStyle(parentEl).transform);
    const rLeft = rect.left - pMatrix.m41;
    const rRight = rect.right - pMatrix.m41;
    const rTop = rect.top - pMatrix.m42;
    const rBottom = rect.bottom - pMatrix.m42;
    const pLeft = parent.left - pMatrix.m41;
    const pTop = parent.top - pMatrix.m42;
    const nav = tokenNumber("--scroll-pad");
    const minTop = Math.max(margin, nav);
    const maxH = Math.max(margin, vh - minTop - margin);
    card.style.maxHeight = `${maxH}px`;
    const height = Math.min(card.offsetHeight, maxH);
    let top = rTop - height - gap;
    if (top < minTop) top = rBottom + gap;
    if (top + height > vh - margin - travel) top = Math.max(minTop, Math.floor(vh - height - margin - travel - 1));
    const alignRight = vw >= (split || 768) && rLeft > vw / 2;
    let left = alignRight ? rRight - width : rLeft;
    left = Math.min(Math.max(margin, left), Math.max(margin, vw - width - margin));
    setBox({ top: top - pTop, left: left - pLeft, width });
  }

  function clearTimers() {
    window.clearTimeout(openTimer.current);
    window.clearTimeout(closeTimer.current);
  }

  function scheduleOpen(id: string, source: "hover" | "focus" = "hover") {
    if (!fine) return;
    if (source === "focus" && skip.current === id) return;
    clearTimers();
    openTimer.current = window.setTimeout(() => {
      place(id);
      setOpen(id);
    }, tokenMs("--d-fast"));
  }

  function scheduleClose() {
    clearTimers();
    closeTimer.current = window.setTimeout(() => {
      setOpen(null);
      setBox(null);
    }, tokenMs("--d-fast"));
  }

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
    const onMove = () => {
      const rect = rows.current[open]?.getBoundingClientRect();
      if (!rect || rect.bottom <= 0 || rect.top >= window.innerHeight) {
        setOpen(null);
        setBox(null);
        return;
      }
      place(open);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onMove);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onMove);
    };
  }, [open]);

  function onRowBlur(id: string, next: Node | null) {
    if (cards.current[id]?.contains(next)) return;
    if (!rows.current[id]?.contains(next)) skip.current = null;
    scheduleClose();
  }

  return { open, box, fine, rows, cards, scheduleOpen, scheduleClose, clearTimers, onRowBlur };
}
