import React from "react";
import { MANIFEST } from "@/data/content";

export default function Home() {
  return (
    <main id="main" className="min-h-screen px-6 py-24">
      <div className="mx-auto max-w-5xl">
        <h1 className="font-mono text-3xl font-semibold tracking-tight">
          {MANIFEST.profile.name}
        </h1>
        <p className="mt-4 text-[var(--text-muted)]">
          {MANIFEST.profile.tagline}
        </p>
      </div>
    </main>
  );
}
