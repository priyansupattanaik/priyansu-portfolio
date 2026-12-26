"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { triggerHaptic } from "@/lib/haptics";
import { pushSectionUrl, scrollPageTo } from "@/lib/scrollPage";
import { isSoundEnabled, playConfirm, playThock, playTick, toggleSound } from "@/lib/sound";

type PaletteGroup = "Navigate" | "Projects" | "Actions";

type PaletteItem = {
  id: string;
  group: PaletteGroup;
  label: string;
  meta?: string;
  shortcut: string;
  keywords: string;
  run: () => void;
};

const NAV_DESTINATIONS: ReadonlyArray<{
  id: string;
  code: string;
  label: string;
  href: string;
}> = [
  { id: "hero", code: "01", label: "HOME", href: "/" },
  { id: "work", code: "02", label: "WORK", href: "/work" },
  { id: "experience", code: "03", label: "EXPERIENCE", href: "/experience" },
  { id: "education", code: "04", label: "EDUCATION", href: "/education" },
  { id: "certifications", code: "05", label: "CERTS", href: "/certifications" },
  { id: "skills", code: "06", label: "SKILLS", href: "/skills" },
  { id: "connect", code: "07", label: "CONNECT", href: "/connect" },
  { id: "contact", code: "08", label: "CONTACT", href: "/contact" },
];

const GROUPS: readonly PaletteGroup[] = ["Navigate", "Projects", "Actions"];

function matchScore(label: string, haystack: string, rawQuery: string): number {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return 1;
  const lbl = label.toLowerCase();
  const text = haystack.toLowerCase();
  if (lbl.startsWith(q)) return 4;
  if (lbl.includes(q)) return 3;

  const tokens = q.split(/\s+/).filter(Boolean);
  if (text.includes(q) || (tokens.length > 1 && tokens.every((t) => text.includes(t)))) {
    return 2;
  }

  // Subsequence fallback only on the item label (e.g. "vgai" -> "Vision Guard AI").
  const compact = q.replace(/\s+/g, "");
  let ti = 0;
  for (let qi = 0; qi < compact.length; qi += 1) {
    const ch = compact[qi];
    const found = lbl.indexOf(ch, ti);
    if (found === -1) return 0;
    ti = found + 1;
  }
  return 1;
}

function navigateToSection(id: string, href: string, pushRoute: (path: string) => void) {
  const target = document.getElementById(id);
  if (target) {
    pushSectionUrl(href);
    scrollPageTo(target, "nav");
    return;
  }
  pushRoute(href);
}

function copyText(value: string) {
  if (navigator.clipboard?.writeText) {
    void navigator.clipboard.writeText(value).catch(() => {});
    return;
  }
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
  } catch {
    /* ignore fallback copy failure */
  }
  textarea.remove();
}

function SearchIcon() {
  return (
    <svg
      className="cmd-palette-search-ico"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  const closePalette = useCallback((silent = false) => {
    setOpen(false);
    if (!silent) playThock();
  }, []);

  const openPalette = useCallback(() => {
    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setQuery("");
    setActiveIndex(0);
    setSoundOn(isSoundEnabled());
    setOpen(true);
    playThock();
  }, []);

  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      document.documentElement.classList.add("cmd-palette-open");
      requestAnimationFrame(() => inputRef.current?.focus());
      return;
    }

    document.documentElement.classList.remove("cmd-palette-open");
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      const prev = previousFocusRef.current;
      previousFocusRef.current = null;
      if (prev && prev.isConnected) {
        requestAnimationFrame(() => prev.focus());
      }
    }
  }, [open]);

  useEffect(() => {
    return () => {
      document.documentElement.classList.remove("cmd-palette-open");
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) {
          closePalette();
        } else {
          openPalette();
        }
        return;
      }
      if (open && event.key === "Escape") {
        event.preventDefault();
        closePalette();
      }
    };

    const onOpenEvent = () => {
      if (!open) openPalette();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("carddesk:open-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("carddesk:open-palette", onOpenEvent);
    };
  }, [open, openPalette, closePalette]);

  const items = useMemo<PaletteItem[]>(() => {
    const navEntries: PaletteItem[] = NAV_DESTINATIONS.map((dest) => ({
      id: `nav-${dest.id}`,
      group: "Navigate",
      label: `${dest.code} / ${dest.label}`,
      shortcut: dest.code,
      keywords: `${dest.code} ${dest.label} ${dest.id} section jump`,
      run: () => navigateToSection(dest.id, dest.href, router.push),
    }));

    const projectEntries: PaletteItem[] = projects.map((project) => ({
      id: `project-${project.slug}`,
      group: "Projects",
      label: project.name,
      meta: project.stack.slice(0, 3).join(" · "),
      shortcut: project.numeral,
      keywords: `${project.numeral} ${project.name} ${project.slug} ${project.stack.join(" ")} ${project.caption}`,
      run: () => {
        const workEl = document.getElementById("work");
        if (workEl) {
          pushSectionUrl("/work");
          scrollPageTo(workEl, "nav");
          window.dispatchEvent(
            new CustomEvent("carddesk:select-project", { detail: { slug: project.slug } }),
          );
          return;
        }
        router.push(`/work/${project.slug}`);
      },
    }));

    const actionEntries: PaletteItem[] = [
      {
        id: "action-copy-email",
        group: "Actions",
        label: "Copy Email",
        meta: profile.email,
        shortcut: "COPY",
        keywords: `copy email mail contact ${profile.email}`,
        run: () => {
          copyText(profile.email);
          playConfirm();
        },
      },
      {
        id: "action-resume-pdf",
        group: "Actions",
        label: "Download Resume PDF",
        meta: "Priyansu_Pattanaik_CV.pdf",
        shortcut: "PDF",
        keywords: "download resume cv pdf",
        run: () => {
          window.open("/Priyansu_Pattanaik_CV.pdf", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "action-toggle-theme",
        group: "Actions",
        label: "Toggle Dark / Light Theme",
        shortcut: "THEME",
        keywords: "toggle dark light theme appearance mode",
        run: () => {
          const btn = document.querySelector<HTMLButtonElement>(".nav-theme, [data-theme-toggle]");
          btn?.click();
        },
      },
      {
        id: "action-flip-badge",
        group: "Actions",
        label: "Flip ID Badge",
        shortcut: "FLIP",
        keywords: "flip id badge card hero 3d",
        run: () => {
          window.dispatchEvent(new CustomEvent("carddesk:flip-badge"));
          const badge = document.querySelector<HTMLElement>("[data-badge]");
          if (badge) {
            const next = badge.dataset.flipped !== "true";
            badge.dataset.flipped = next ? "true" : "false";
            const faces = badge.querySelectorAll<HTMLElement>("[data-face]");
            faces.forEach((face) => {
              const isBack = face.dataset.face === "back";
              face.setAttribute("aria-hidden", next === isBack ? "false" : "true");
            });
            window.dispatchEvent(new Event("carddesk:badge-flip"));
          }
        },
      },
      {
        id: "action-toggle-sound",
        group: "Actions",
        label: "Toggle Interface Sounds",
        meta: soundOn ? "Currently on" : "Currently muted",
        shortcut: soundOn ? "ON" : "OFF",
        keywords: "toggle interface sounds audio mute sfx",
        run: () => {
          const next = toggleSound();
          setSoundOn(next);
        },
      },
    ];

    return [...navEntries, ...projectEntries, ...actionEntries];
  }, [soundOn, router]);

  const filtered = useMemo(() => {
    const scored = items
      .map((item) => ({
        item,
        score: matchScore(item.label, `${item.group} ${item.label} ${item.keywords}`, query),
      }))
      .filter((entry) => entry.score > 0);
    if (query.trim()) {
      scored.sort((a, b) => b.score - a.score);
    }
    return scored.map((entry) => entry.item);
  }, [items, query]);

  const clampedIndex = filtered.length > 0 ? Math.min(activeIndex, filtered.length - 1) : -1;

  const grouped = useMemo(() => {
    let cursor = 0;
    return GROUPS.map((group) => {
      const groupItems = filtered
        .filter((item) => item.group === group)
        .map((item) => ({ item, flatIndex: cursor++ }));
      return { group, items: groupItems };
    }).filter((section) => section.items.length > 0);
  }, [filtered]);

  useEffect(() => {
    if (!open || clampedIndex < 0) return;
    const activeItem = filtered[clampedIndex];
    if (!activeItem) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-cmd-id="${activeItem.id}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [open, clampedIndex, filtered]);

  const executeItem = useCallback(
    (item: PaletteItem) => {
      triggerHaptic(8);
      if (item.id !== "action-copy-email") {
        playTick();
      }
      closePalette(true);
      item.run();
    },
    [closePalette],
  );

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!filtered.length) return;
      playTick();
      setActiveIndex((prev) => (prev + 1) % filtered.length);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!filtered.length) return;
      playTick();
      setActiveIndex((prev) => (prev - 1 + filtered.length) % filtered.length);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (clampedIndex >= 0 && filtered[clampedIndex]) {
        executeItem(filtered[clampedIndex]);
      }
      return;
    }
    if (event.key === "Home") {
      event.preventDefault();
      if (filtered.length) {
        playTick();
        setActiveIndex(0);
      }
      return;
    }
    if (event.key === "End") {
      event.preventDefault();
      if (filtered.length) {
        playTick();
        setActiveIndex(filtered.length - 1);
      }
    }
  };

  if (!open) return null;

  const activeItem = clampedIndex >= 0 ? filtered[clampedIndex] : undefined;

  return (
    <div
      className="cmd-palette-backdrop"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          closePalette();
        }
      }}
    >
      <div
        className="cmd-palette-dialog"
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
      >
        <div className="cmd-palette-header">
          <SearchIcon />
          <input
            ref={inputRef}
            type="text"
            className="cmd-palette-input"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Jump to section, project, or action..."
            aria-label="Search commands"
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-palette-list"
            aria-activedescendant={activeItem ? `cmd-opt-${activeItem.id}` : undefined}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
          />
          <button
            type="button"
            className="cmd-palette-esc"
            onClick={() => closePalette()}
            aria-label="Close command palette"
          >
            ESC
          </button>
        </div>

        <div
          ref={listRef}
          id="cmd-palette-list"
          className="cmd-palette-list"
          role="listbox"
          aria-label="Commands"
        >
          {grouped.length === 0 ? (
            <div className="cmd-palette-empty">
              No matching commands for &ldquo;{query}&rdquo;
            </div>
          ) : (
            grouped.map(({ group, items: groupItems }) => (
              <div key={group} className="cmd-palette-group" role="group" aria-label={group}>
                <div className="cmd-palette-group-label">{group}</div>
                {groupItems.map(({ item, flatIndex }) => {
                  const selected = flatIndex === clampedIndex;
                  return (
                    <button
                      key={item.id}
                      id={`cmd-opt-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      data-cmd-id={item.id}
                      data-selected={selected ? "true" : "false"}
                      className="cmd-palette-row"
                      onMouseEnter={() => setActiveIndex(flatIndex)}
                      onClick={() => executeItem(item)}
                    >
                      <span className="cmd-palette-row-main">
                        <span className="cmd-palette-row-label">{item.label}</span>
                        {item.meta ? (
                          <span className="cmd-palette-row-meta">{item.meta}</span>
                        ) : null}
                      </span>
                      <span className="cmd-palette-kbd">{item.shortcut}</span>
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="cmd-palette-footer" aria-hidden="true">
          <span className="cmd-palette-hint">
            <span className="cmd-palette-kbd">↑↓</span> Navigate
          </span>
          <span className="cmd-palette-hint">
            <span className="cmd-palette-kbd">↵</span> Select
          </span>
          <span className="cmd-palette-hint">
            <span className="cmd-palette-kbd">ESC</span> Close
          </span>
        </div>
      </div>
    </div>
  );
}
