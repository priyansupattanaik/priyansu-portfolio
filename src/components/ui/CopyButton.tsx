"use client";

import { useState } from "react";
import { profile } from "@/content/profile";
import { tokenMs } from "@/components/motion/config";
import { Button } from "./Button";

export function CopyButton() {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(profile.email);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.setTimeout(() => setStatus("idle"), tokenMs("--dur-1200"));
  }

  return (
    <Button tone="card" onClick={copy} ariaLabel={status === "copied" ? "Email copied" : status === "failed" ? "Copy failed" : "Copy email"}>
      {status === "copied" ? "Copied" : status === "failed" ? "Try again" : "Copy"}
    </Button>
  );
}
