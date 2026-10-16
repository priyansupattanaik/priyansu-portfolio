import React from "react";
import Link from "next/link";
import { MANIFEST } from "@/data/content";

export default function NotFound() {
  return (
    <main className="flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-sm tracking-wider uppercase text-[var(--accent)]">
        404 — Not Found
      </p>
      <h1 className="mt-4 font-mono text-4xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl">
        Page does not exist
      </h1>
      <p className="mt-4 max-w-md text-base text-[var(--text-muted)]">
        The page or resource you requested could not be located on {MANIFEST.profile.initials}.dev.
      </p>
      <div className="mt-8">
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--accent)] px-6 font-medium text-[15px] text-[var(--accent-ink)] transition-transform hover:opacity-90 active:scale-95"
        >
          Return Home
        </Link>
      </div>
    </main>
  );
}
