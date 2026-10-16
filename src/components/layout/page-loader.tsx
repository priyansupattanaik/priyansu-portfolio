"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

const GREETINGS = [
  "hello",
  "नमस्ते",
  "bonjour",
  "こんにちは",
  "ciao",
];

export function PageLoader() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const [hasExited, setHasExited] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Check prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sessionSeen = sessionStorage.getItem("loader-shown");

    if (prefersReducedMotion || sessionSeen) {
      setHasExited(true);
      return;
    }

    setShouldRender(true);
    sessionStorage.setItem("loader-shown", "true");

    let current = 0;
    const wordInterval = setInterval(() => {
      current += 1;
      if (current < GREETINGS.length) {
        setCurrentIndex(current);
      } else {
        clearInterval(wordInterval);
        setTimeout(() => {
          setIsDone(true);
        }, 150);
      }
    }, 180);

    return () => clearInterval(wordInterval);
  }, []);

  if (!shouldRender || hasExited) {
    return null;
  }

  return (
    <AnimatePresence onExitComplete={() => setHasExited(true)}>
      {!isDone && (
        <motion.div
          key="loader"
          initial={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-[var(--bg)]"
        >
          <div className="flex items-center gap-2 font-mono text-[14px] text-[var(--text)]">
            <span className="inline-block h-2 w-2 rounded-full bg-[var(--accent)] animate-pulse" />
            <motion.span
              key={currentIndex}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
            >
              {GREETINGS[currentIndex]}
            </motion.span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
