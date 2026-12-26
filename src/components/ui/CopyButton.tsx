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

export function CopyButton({ className = "" }: Props) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const attempt = useRef(0);

  useEffect(() => {
    const attempts = attempt;
    return () => {
      attempts.current += 1; // a copy still in flight must not start a timer after unmount
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function copy() {
    triggerHaptic(10);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("carddesk:contact-action"));
    }
    const id = ++attempt.current;
    let ok = true;
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      ok = false;
    }
    // Only the latest click may set the status and own the reset timer.
    if (id !== attempt.current) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    setStatus(ok ? "copied" : "failed");
    if (ok) playConfirm();

    const resetMs = tokenMs("--dur-1200") || 1200;
    timerRef.current = setTimeout(() => {
      setStatus("idle");
      timerRef.current = null;
    }, resetMs);
  }

  const mergedClassName = `copy-btn ${className}`.trim();

  return (
    <Button
      tone="card"
      className={mergedClassName}
      onClick={copy}
      ariaLabel={status === "copied" ? "Email copied" : status === "failed" ? "Copy failed" : "Copy email"}
    >
      {status === "copied" ? "Copied" : status === "failed" ? "Try again" : "Copy"}
    </Button>
  );
}

