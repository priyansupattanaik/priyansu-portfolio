"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { profile } from "@/content/profile";
import { tokenMs } from "@/components/motion/config";
import { Button } from "./Button";
import { ButtonFace } from "./ButtonFace";

type Props = {
  className?: string;
};

const SHARE_WAIT_MS = 1500;

/** The share sheet promise can hang when no sheet is shown. Give up and let the caller copy the link. */
function shareSheet(data: ShareData): Promise<"shared" | "abort" | "fallback"> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: "shared" | "abort" | "fallback") => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    const timer = window.setTimeout(() => finish("fallback"), SHARE_WAIT_MS);
    navigator.share(data).then(
      () => {
        window.clearTimeout(timer);
        finish("shared");
      },
      (err: unknown) => {
        window.clearTimeout(timer);
        finish(err instanceof Error && err.name === "AbortError" ? "abort" : "fallback");
      },
    );
  });
}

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

  async function share(event: MouseEvent<HTMLButtonElement>) {
    if (typeof window !== "undefined") {
      const rect = event.currentTarget.getBoundingClientRect();
      const clientX = event.clientX || rect.left + rect.width / 2;
      const clientY = event.clientY || rect.top + rect.height / 2;
      window.dispatchEvent(
        new CustomEvent("carddesk:contact-action", { detail: { clientX, clientY } }),
      );
    }
    const id = ++attempt.current;
    const url = typeof window !== "undefined" ? window.location.href : `https://${profile.domain}`;
    let nextStatus: "shared" | "copied" | "failed" = "failed";

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      const outcome = await shareSheet({
        title: `${profile.name} | ${profile.title}`,
        text: `${profile.name} — ${profile.title}`,
        url,
      });
      if (outcome === "abort" || id !== attempt.current) return;
      if (outcome === "shared") nextStatus = "shared";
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
      <ButtonFace stateKey={`${status}-${label}`}>
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
          <circle cx="18" cy="5" r="2.5" stroke="currentColor" strokeWidth="2" />
          <circle cx="6" cy="12" r="2.5" stroke="currentColor" strokeWidth="2" />
          <circle cx="18" cy="19" r="2.5" stroke="currentColor" strokeWidth="2" />
          <path d="m8.2 10.9 7.6-4.8M8.2 13.1l7.6 4.8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span>{label}</span>
        <span className="sr-only" aria-live="polite">
          {status === "shared" ? "Portfolio shared" : status === "copied" ? "Portfolio link copied" : ""}
        </span>
      </ButtonFace>
    </Button>
  );
}
