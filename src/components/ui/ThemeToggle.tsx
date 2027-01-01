"use client";

import { useEffect, useState } from "react";
import {
  readThemePreference,
  THEME_PREF_EVENT,
  THEME_PREF_KEY,
  writeThemePreference,
  type ThemePreference,
} from "@/lib/solar";

const OPTIONS: ReadonlyArray<{ value: ThemePreference; label: string; hint: string }> = [
  { value: "solar", label: "Solar", hint: "Follow the local sun clock" },
  { value: "light", label: "Light", hint: "Always use the light theme" },
  { value: "dark", label: "Dark", hint: "Always use the dark theme" },
];

function ThemeIcon({ value }: { value: ThemePreference }) {
  const common = {
    className: "theme-toggle-icon",
    viewBox: "0 0 16 16",
    width: 14,
    height: 14,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: "false" as const,
  };
  if (value === "dark") {
    return (
      <svg {...common}>
        <path d="M13.2 9.8A5.6 5.6 0 0 1 6.2 2.8a5.7 5.7 0 1 0 7 7Z" />
      </svg>
    );
  }
  if (value === "light") {
    return (
      <svg {...common}>
        <circle cx="8" cy="8" r="3" />
        <path d="M8 1.4v1.6M8 13v1.6M1.4 8H3M13 8h1.6M3.3 3.3l1.2 1.2M11.5 11.5l1.2 1.2M12.7 3.3l-1.2 1.2M4.5 11.5l-1.2 1.2" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M2 11.5h12M4.6 11.5a3.4 3.4 0 0 1 6.8 0" />
      <path d="M8 4.2V2.6M4.1 5.6 3 4.5M11.9 5.6 13 4.5" />
    </svg>
  );
}

/** Compact 3-state theme control: Solar auto-sync, always Light, or always Dark. */
export function ThemeToggle({ className = "", labelled = true }: { className?: string; labelled?: boolean }) {
  const [preference, setPreference] = useState<ThemePreference>("solar");

  useEffect(() => {
    const sync = () => setPreference(readThemePreference());
    const onStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === THEME_PREF_KEY) sync();
    };
    sync();
    window.addEventListener(THEME_PREF_EVENT, sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(THEME_PREF_EVENT, sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return (
    <div
      className={`theme-toggle ${className}`.trim()}
      role="group"
      aria-label="Theme"
      data-labelled={labelled ? "true" : "false"}
    >
      {OPTIONS.map((option) => {
        const active = preference === option.value;
        return (
          <button
            key={option.value}
            type="button"
            className="theme-toggle-btn"
            data-active={active ? "true" : "false"}
            aria-pressed={active}
            aria-label={`${option.label} theme`}
            title={option.hint}
            onClick={() => {
              setPreference(writeThemePreference(option.value));
            }}
          >
            <ThemeIcon value={option.value} />
            <span className="theme-toggle-label">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
