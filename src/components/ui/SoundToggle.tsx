"use client";

import { useSyncExternalStore } from "react";
import { isSoundEnabled, subscribeSound, toggleSound } from "@/lib/sound";

const getServerSnapshot = () => false;

export function SoundToggle() {
  const enabled = useSyncExternalStore(subscribeSound, isSoundEnabled, getServerSnapshot);

  return (
    <button
      type="button"
      className="nav-theme sound-toggle-btn [@media(pointer:coarse)]:min-h-[44px] [@media(pointer:coarse)]:min-w-[44px]"
      aria-pressed={enabled}
      aria-label={enabled ? "Mute interface sounds" : "Enable interface sounds"}
      title={enabled ? "Mute sounds" : "Enable sounds"}
      onClick={() => {
        toggleSound();
      }}
    >
      {enabled ? (
        <svg
          className="w-4! h-4!"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M11 5L6 9H2v6h4l5 4V5Z" />
          <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          <path d="M18.36 5.64a9 9 0 0 1 0 12.72" />
        </svg>
      ) : (
        <svg
          className="w-4! h-4!"
          viewBox="0 0 24 24"
          aria-hidden="true"
          focusable="false"
        >
          <path d="M11 5L6 9H2v6h4l5 4V5Z" />
          <path d="M22 9l-6 6" />
          <path d="M16 9l6 6" />
        </svg>
      )}
    </button>
  );
}
