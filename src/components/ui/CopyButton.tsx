"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { triggerHaptic } from "@/lib/haptics";

type Props = {
  className?: string;
};

export function CopyButton({ className = "" }: Props) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attempt = useRef(0);

  useEffect(() => {
    const attempts = attempt;
    return () => {
      attempts.current += 1;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function copy() {
    triggerHaptic(10);
    const id = ++attempt.current;
    let ok = true;
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      ok = false;
    }
    if (id !== attempt.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    setStatus(ok ? "copied" : "failed");

    timerRef.current = setTimeout(() => {
      setStatus("idle");
      timerRef.current = null;
    }, 1500);
  }

  return (
    <button
      type="button"
      className={`btn-primary-white ${className}`.trim()}
      onClick={copy}
      aria-label={status === "copied" ? "Email copied" : status === "failed" ? "Copy failed" : "Copy Email"}
    >
      {status === "copied" ? "Copied ✓" : status === "failed" ? "Try again" : "Copy Email"}
    </button>
  );
}
