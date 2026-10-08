import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { SECTION_IDS, SECTIONS } from "../../lib/sections";
import { setCommandOpen, useCommandOpen } from "../../lib/command";
import { useObservedSection } from "../../hooks/activeSection";
import IconVisionGuard from "../icons/IconVisionGuard";
import IconBackend from "../icons/IconBackend";
import IconBriefcase from "../icons/IconBriefcase";
import IconMail from "../icons/IconMail";
import IconSearch from "../icons/IconSearch";

const ACTIONS = [
  { id: "projects", label: "Projects", icon: IconVisionGuard },
  { id: "stack", label: "Stack", icon: IconBackend },
  { id: "experience", label: "Experience", icon: IconBriefcase },
  { id: "contact", label: "Contact", icon: IconMail },
] as const;

function DockLabel({ text }: { text: string }) {
  const reduced = useReducedMotion() === true;
  const [current, setCurrent] = useState(text);
  const [phase, setPhase] = useState<"idle" | "out" | "in">("idle");

  useEffect(() => {
    if (text === current) return;
    if (reduced) {
      setCurrent(text);
      setPhase("idle");
      return;
    }
    setPhase("out");
    const timer = window.setTimeout(() => {
      setCurrent(text);
      setPhase("in");
    }, 260);
    return () => window.clearTimeout(timer);
  }, [text, current, reduced]);

  return (
    <span
      className={phase === "idle" ? "dock-label t-meta" : `dock-label t-meta is-${phase}`}
      onAnimationEnd={() => {
        if (phase === "in") setPhase("idle");
      }}
    >
      {current}
    </span>
  );
}

export default function Dock() {
  const open = useCommandOpen();
  const active = useObservedSection(SECTION_IDS);
  const [progress, setProgress] = useState(0);
  const label = SECTIONS.find((section) => section.id === active)?.label ?? "Profile";
  const radius = 12;
  const circ = 2 * Math.PI * radius;

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const next = max <= 0 ? 0 : window.scrollY / max;
      setProgress(Math.min(1, Math.max(0, next)));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <nav className="dock" hidden={open || undefined} aria-label="Mobile">
      <svg className="dock-ring" viewBox="0 0 28 28" aria-hidden="true">
        <circle cx="14" cy="14" r={radius} fill="none" stroke="var(--line)" strokeWidth="2" />
        <circle
          cx="14"
          cy="14"
          r={radius}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2"
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={circ * (1 - progress)}
          transform="rotate(-90 14 14)"
        />
      </svg>
      <DockLabel text={label} />
      {ACTIONS.map((action) => {
        const Icon = action.icon;
        return (
          <a
            key={action.id}
            className={active === action.id ? "dock-btn is-active" : "dock-btn"}
            href={`#${action.id}`}
            aria-label={action.label}
          >
            <Icon size={20} />
          </a>
        );
      })}
      <button type="button" className="dock-btn" aria-label="Search" onClick={() => setCommandOpen(true)}>
        <IconSearch size={20} />
      </button>
    </nav>
  );
}
