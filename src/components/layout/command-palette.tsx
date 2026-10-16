"use client";

import React, { useEffect, useState } from "react";
import { Command } from "cmdk";
import { useTheme } from "next-themes";
import { useLenisContext } from "./lenis-provider";
import { MANIFEST } from "@/data/content";
import { SITE } from "@/lib/site";
import { 
  ArrowUpRight, 
  Check, 
  Copy, 
  Download, 
  ExternalLink, 
  Moon, 
  Sun,
  Layers,
  FolderGit2,
  Briefcase,
  Wrench,
  Award,
  Mail
} from "lucide-react";

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { theme, setTheme } = useTheme();
  const { lenis, scrollTo } = useLenisContext();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !["INPUT", "TEXTAREA"].includes((e.target as HTMLElement)?.tagName))) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };

    const handleCustomOpen = () => setOpen(true);
    window.addEventListener("keydown", down);
    window.addEventListener("open-command-palette", handleCustomOpen);

    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("open-command-palette", handleCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      lenis?.stop();
    } else {
      lenis?.start();
    }
  }, [open, lenis]);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(MANIFEST.profile.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const navigateTo = (anchor: string) => {
    setOpen(false);
    setTimeout(() => {
      scrollTo(anchor, -80);
    }, 150);
  };

  if (!open) return null;

  return (
    <div
      role="presentation"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={() => setOpen(false)}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command Palette"
        className="w-full max-w-[560px] overflow-hidden rounded-[var(--radius-xl)] border border-[var(--hairline-strong)] bg-[var(--surface)] text-[var(--text)] shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="Command Palette">
          <div className="flex items-center border-b border-[var(--hairline)] px-4">
            <Command.Input
              autoFocus
              placeholder="Type a command or search..."
              className="h-14 w-full bg-transparent font-sans text-[15px] text-[var(--text)] placeholder-[var(--text-faint)] outline-none"
            />
          </div>

          <Command.List className="max-h-[340px] overflow-y-auto p-2">
            <Command.Empty className="py-6 text-center font-mono text-[13px] text-[var(--text-faint)]">
              No results found.
            </Command.Empty>

            <Command.Group heading="Navigation" className="px-2 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-faint)]">
              <Command.Item
                onSelect={() => navigateTo("#hero")}
                className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-[14px] text-[var(--text)] aria-selected:bg-[var(--surface-2)]"
              >
                <div className="flex items-center gap-3">
                  <Layers className="h-4 w-4 text-[var(--accent)]" />
                  <span>Hero</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-faint)]">00</span>
              </Command.Item>

              <Command.Item
                onSelect={() => navigateTo("#work")}
                className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-[14px] text-[var(--text)] aria-selected:bg-[var(--surface-2)]"
              >
                <div className="flex items-center gap-3">
                  <FolderGit2 className="h-4 w-4 text-[var(--accent)]" />
                  <span>Selected Work</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-faint)]">01</span>
              </Command.Item>

              <Command.Item
                onSelect={() => navigateTo("#experience")}
                className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-[14px] text-[var(--text)] aria-selected:bg-[var(--surface-2)]"
              >
                <div className="flex items-center gap-3">
                  <Briefcase className="h-4 w-4 text-[var(--accent)]" />
                  <span>Experience</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-faint)]">02</span>
              </Command.Item>

              <Command.Item
                onSelect={() => navigateTo("#github")}
                className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-[14px] text-[var(--text)] aria-selected:bg-[var(--surface-2)]"
              >
                <div className="flex items-center gap-3">
                  <ExternalLink className="h-4 w-4 text-[var(--accent)]" />
                  <span>Open Source</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-faint)]">03</span>
              </Command.Item>

              <Command.Item
                onSelect={() => navigateTo("#stack")}
                className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-[14px] text-[var(--text)] aria-selected:bg-[var(--surface-2)]"
              >
                <div className="flex items-center gap-3">
                  <Wrench className="h-4 w-4 text-[var(--accent)]" />
                  <span>Toolbox</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-faint)]">04</span>
              </Command.Item>

              <Command.Item
                onSelect={() => navigateTo("#highlights")}
                className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-[14px] text-[var(--text)] aria-selected:bg-[var(--surface-2)]"
              >
                <div className="flex items-center gap-3">
                  <Award className="h-4 w-4 text-[var(--accent)]" />
                  <span>Recognition</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-faint)]">07</span>
              </Command.Item>

              <Command.Item
                onSelect={() => navigateTo("#contact")}
                className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-[14px] text-[var(--text)] aria-selected:bg-[var(--surface-2)]"
              >
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-[var(--accent)]" />
                  <span>Contact</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-faint)]">08</span>
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Actions" className="px-2 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-faint)]">
              <Command.Item
                onSelect={() => setTheme(theme === "dark" ? "light" : "dark")}
                className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-[14px] text-[var(--text)] aria-selected:bg-[var(--surface-2)]"
              >
                <div className="flex items-center gap-3">
                  {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                  <span>{SITE.ui.toggleTheme}</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-faint)]">
                  {theme === "dark" ? "Light" : "Dark"}
                </span>
              </Command.Item>

              <Command.Item
                onSelect={handleCopyEmail}
                className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-[14px] text-[var(--text)] aria-selected:bg-[var(--surface-2)]"
              >
                <div className="flex items-center gap-3">
                  {copied ? <Check className="h-4 w-4 text-[var(--ok)]" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? SITE.ui.copied : SITE.ui.copyEmail}</span>
                </div>
                <span className="font-mono text-[11px] text-[var(--text-faint)]">{MANIFEST.profile.email}</span>
              </Command.Item>

              <Command.Item
                onSelect={() => {
                  window.open(MANIFEST.profile.resumeUrl, "_blank");
                  setOpen(false);
                }}
                className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-[14px] text-[var(--text)] aria-selected:bg-[var(--surface-2)]"
              >
                <div className="flex items-center gap-3">
                  <Download className="h-4 w-4" />
                  <span>{SITE.ui.downloadResume}</span>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-faint)]" />
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Socials" className="px-2 py-1.5 font-mono text-[11px] uppercase tracking-wider text-[var(--text-faint)]">
              {MANIFEST.socials.map((social) => (
                <Command.Item
                  key={social.label}
                  onSelect={() => {
                    window.open(social.url, "_blank", "noopener,noreferrer");
                    setOpen(false);
                  }}
                  className="flex cursor-pointer items-center justify-between rounded-[var(--radius-md)] px-3 py-2 text-[14px] text-[var(--text)] aria-selected:bg-[var(--surface-2)]"
                >
                  <div className="flex items-center gap-3">
                    <ExternalLink className="h-4 w-4" />
                    <span>{social.label}</span>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 text-[var(--text-faint)]" />
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>

          <div className="flex items-center justify-between border-t border-[var(--hairline)] px-4 py-2.5 font-mono text-[11px] text-[var(--text-faint)]">
            <span>↑↓ navigate · ↵ select · esc close</span>
            <span className="text-[var(--accent)]">{MANIFEST.profile.initials}.dev</span>
          </div>
        </Command>
      </div>
    </div>
  );
}
