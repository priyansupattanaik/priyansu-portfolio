"use client";

import { useEffect, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { tokenMs } from "@/components/motion/config";
import { Button } from "./Button";

type Props = {
  className?: string;
};

export function CopyButton({ className = "" }: Props) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function copy() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }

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

