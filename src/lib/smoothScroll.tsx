import { useEffect, useRef } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useCommandOpen } from "./command";
import { stampLines } from "./lines";
import { registerLenis, scrollToId } from "./scroll";

export default function SmoothScroll() {
  const open = useCommandOpen();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("#")) return;
      const id = href.slice(1);
      if (!document.getElementById(id)) return;
      event.preventDefault();
      scrollToId(id);
    };
    document.addEventListener("click", onClick);

    if (!reduced) {
      const instance = new Lenis({ lerp: 0.1, smoothWheel: true });
      registerLenis(instance);
      lenisRef.current = instance;
      let frame = 0;
      const loop = (time: number) => {
        instance.raf(time);
        frame = window.requestAnimationFrame(loop);
      };
      frame = window.requestAnimationFrame(loop);
      const hash = window.location.hash.slice(1);
      if (hash) window.requestAnimationFrame(() => scrollToId(hash));
      return () => {
        document.removeEventListener("click", onClick);
        window.cancelAnimationFrame(frame);
        instance.destroy();
        registerLenis(null);
        lenisRef.current = null;
      };
    }

    const hash = window.location.hash.slice(1);
    if (hash) window.requestAnimationFrame(() => scrollToId(hash));
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const instance = lenisRef.current;
    if (!instance) return;
    if (open) instance.stop();
    else instance.start();
  }, [open]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      stampLines();
      document.documentElement.classList.add("motion-ok");
    });
    const fail = window.setTimeout(() => {
      document.documentElement.classList.add("lines-done");
    }, 4000);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(fail);
    };
  }, []);

  return null;
}
