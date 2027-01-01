"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { profile } from "@/content/profile";
import { tokenMs } from "@/components/motion/config";
import { Button } from "./Button";
import { ButtonFace } from "./ButtonFace";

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

  async function copy(event: MouseEvent<HTMLButtonElement>) {
    if (typeof window !== "undefined") {
      const rect = event.currentTarget.getBoundingClientRect();
      const clientX = event.clientX || rect.left + rect.width / 2;
      const clientY = event.clientY || rect.top + rect.height / 2;
      window.dispatchEvent(
        new CustomEvent("carddesk:contact-action", { detail: { clientX, clientY } }),
      );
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

    const resetMs = tokenMs("--dur-1200") || 1200;
    timerRef.current = setTimeout(() => {
      setStatus("idle");
      timerRef.current = null;
    }, resetMs);
  }

  const mergedClassName = `copy-btn ${className}`.trim();
  const label = status === "copied" ? "Copied!" : status === "failed" ? "Try again" : "Copy email";

  return (
    <Button
      tone="card"
      className={mergedClassName}
      onClick={copy}
      ariaLabel={status === "copied" ? "Email copied to clipboard" : status === "failed" ? "Copy failed" : "Copy email address"}
    >
      <ButtonFace stateKey={`${status}-${label}`}>
        <svg
          className="copy-btn-ico"
          viewBox="0 0 14 14"
          width="14"
          height="14"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          {status === "copied" ? (
            <path
              className="copy-check-path"
              d="M2.5 7.2 5.6 10.3 11.5 3.8"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : (
            <g stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round">
              <rect x="4.5" y="4.5" width="7" height="7" rx="1.4" />
              <path d="M9.5 4.5V3.4A1.4 1.4 0 0 0 8.1 2H3.4A1.4 1.4 0 0 0 2 3.4v4.7A1.4 1.4 0 0 0 3.4 9.5h1.1" />
            </g>
          )}
        </svg>
        <span>{label}</span>
        <span className="sr-only" aria-live="polite">
          {status === "copied" ? "Email address copied" : status === "failed" ? "Copy failed" : ""}
        </span>
      </ButtonFace>
    </Button>
  );
}
