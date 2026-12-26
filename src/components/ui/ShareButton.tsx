"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { tokenMs } from "@/components/motion/config";
import { triggerHaptic } from "@/lib/haptics";
import { playConfirm } from "@/lib/sound";
import { Button } from "./Button";

type Props = {
  className?: string;
};

export function ShareButton({ className = "" }: Props) {
  const [status, setStatus] = useState<"idle" | "shared" | "copied" | "failed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attempt = useRef(0);

  useEffect(() => {
    const attempts = attempt;
    return () => {
      attempts.current += 1;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function share() {
    triggerHaptic(10);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("carddesk:contact-action"));
    }
    const id = ++attempt.current;
    const url = typeof window !== "undefined" ? window.location.href : `https://${profile.domain}`;
    let nextStatus: "shared" | "copied" | "failed" = "failed";

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${profile.name} | ${profile.title}`,
          text: `${profile.name} — ${profile.title}`,
          url,
        });
        nextStatus = "shared";
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
      }
    }

    if (nextStatus === "failed" && typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(url);
        nextStatus = "copied";
      } catch {
        nextStatus = "failed";
      }
    }

    if (id !== attempt.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    setStatus(nextStatus);
    if (nextStatus === "shared" || nextStatus === "copied") playConfirm();

    const resetMs = tokenMs("--dur-1200") || 1200;
    timerRef.current = setTimeout(() => {
      setStatus("idle");
      timerRef.current = null;
    }, resetMs);
  }

  const label =
    status === "shared"
      ? "Shared"
      : status === "copied"
        ? "Link copied"
        : status === "failed"
          ? "Try again"
          : "Share";

  return (
    <Button
      tone="card"
      className={`share-btn ${className}`.trim()}
      onClick={share}
      ariaLabel={status === "idle" ? "Share portfolio link" : label}
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <circle cx="18" cy="5" r="2.5" stroke="currentColor" strokeWidth="2" />
        <circle cx="6" cy="12" r="2.5" stroke="currentColor" strokeWidth="2" />
        <circle cx="18" cy="19" r="2.5" stroke="currentColor" strokeWidth="2" />
        <path d="m8.2 10.9 7.6-4.8M8.2 13.1l7.6 4.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {label}
    </Button>
  );
}
