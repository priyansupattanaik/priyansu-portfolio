"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { projects } from "@/content/projects";
import { GitHubMark } from "@/components/connect/glyphs";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { triggerHaptic } from "@/lib/haptics";
import { WorkMedia } from "./WorkMedia";

const countLabel = String(projects.length).padStart(2, "0");

function WorkLinks({ project }: { project: Project }) {
  return (
    <div className="link-row work-actions" onClick={(event) => event.stopPropagation()}>
      {project.repo ? (
        <Button href={project.repo} external tone="card" icon className="repo-btn" ariaLabel={`${project.name} on GitHub`}>
          <GitHubMark />
        </Button>
      ) : null}
      {project.live ? (
        <Button href={project.live} external tone="card" ariaLabel={`${project.name} live site`}>
          Live
        </Button>
      ) : null}
    </div>
  );
}

function WorkFrame({ project, chrome }: { project: Project; chrome: boolean }) {
  return (
    <div className="work-frame" data-tone={project.tone}>
      <div className="browser-bar" aria-hidden="true">
        <span className="browser-dot" />
        <span className="browser-dot" />
        <span className="browser-dot" />
        {chrome ? <span className="work-chrome-title">{project.name}</span> : null}
      </div>
      <div className="work-stack">
        <WorkMedia project={project} active armed />
      </div>
    </div>
  );
}

function WorkCards() {
  return (
    <div className="work-cards" data-work-layout="cards">
      {projects.map((project) => (
        <article key={project.slug} className="lift work-card" data-sh="6" data-r="16">
          <span className="lift-s" data-shadow="" aria-hidden="true" />
          <div className="lift-f card-face">
            <header className="card-bar" data-tone={project.tone}>
              <span className="numeral">{project.numeral}</span>
              <Image
                className={project.logoLight ? "project-logo project-logo-light" : "project-logo"}
                src={project.logo}
                alt=""
                aria-hidden="true"
                width={36}
                height={36}
                unoptimized
              />
              <h3 className="card-name">{project.name}</h3>
            </header>
            <div className="work-card-body">
              <WorkFrame project={project} chrome={false} />
              <p className="caption">{project.caption}</p>
              <WorkLinks project={project} />
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function WorkDetails({ project, onClose }: { project: Project | null; onClose: () => void }) {
  return (
    <BottomSheet
      open={project !== null}
      onClose={onClose}
      titleId={project ? `sheet-title-${project.slug}` : undefined}
      ariaLabel={project ? project.name : "Project details"}
      className="work-bottom-sheet"
    >
      {project ? (
        <div className="work-sheet-content">
          <header className="work-sheet-head" data-tone={project.tone}>
            <span className="numeral">{project.numeral}</span>
            <Image
              className={project.logoLight ? "project-logo project-logo-light" : "project-logo"}
              src={project.logo}
              alt=""
              aria-hidden="true"
              width={36}
              height={36}
              unoptimized
            />
            <h2 id={`sheet-title-${project.slug}`} className="card-name">
              {project.name}
            </h2>
          </header>
          <div className="work-sheet-body">
            <WorkFrame project={project} chrome={false} />
            <p className="work-sheet-caption">{project.caption}</p>
            {project.stack.length > 0 ? (
              <div className="work-sheet-stack" aria-label="Tech stack">
                {project.stack.map((tech) => (
                  <span key={tech} className="work-sheet-chip">{tech}</span>
                ))}
              </div>
            ) : null}
            {project.scenes.filter((scene) => scene.lines.length > 0).map((scene) => (
              <div key={scene.label} className="work-sheet-scene">
                <p className="work-sheet-label">{scene.label}</p>
                <ul className="work-sheet-list">
                  {scene.lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            ))}
            <div className="work-sheet-actions">
              <WorkLinks project={project} />
              {project.caseStudy ? (
                <Link href={`/work/${project.slug}`} className="work-case-link" onClick={onClose}>
                  Case study
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </BottomSheet>
  );
}

function WorkMobileCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [statusText, setStatusText] = useState("");
  const [selected, setSelected] = useState<Project | null>(null);
  const activeRef = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;
    let settleTimer = 0;

    const nearestIndex = () => {
      const slides = [...track.children] as HTMLElement[];
      if (!slides.length) return 0;
      const center = track.scrollLeft + track.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < slides.length; i += 1) {
        const s = slides[i];
        const sCenter = s.offsetLeft + s.offsetWidth / 2;
        const d = Math.abs(sCenter - center);
        if (d < bestDist) {
          bestDist = d;
          best = i;
        }
      }
      return best;
    };

    const hasScrollEnd = "onscrollend" in window;

    const onScroll = () => {
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          const idx = nearestIndex();
          if (idx !== activeRef.current) {
            activeRef.current = idx;
            setActive(idx);
          }
        });
      }
      if (!hasScrollEnd) {
        window.clearTimeout(settleTimer);
        settleTimer = window.setTimeout(onSettle, 120);
      }
    };

    const onSettle = () => {
      const idx = nearestIndex();
      activeRef.current = idx;
      setActive(idx);
      setStatusText(`Slide ${idx + 1} of ${projects.length}: ${projects[idx].name}`);
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    if (hasScrollEnd) {
      track.addEventListener("scrollend", onSettle);
    }
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.clearTimeout(settleTimer);
      track.removeEventListener("scroll", onScroll);
      if (hasScrollEnd) {
        track.removeEventListener("scrollend", onSettle);
      }
    };
  }, []);

  const goTo = (index: number) => {
    const track = trackRef.current;
    const slide = track?.children[index] as HTMLElement | undefined;
    if (!track || !slide) return;
    triggerHaptic(8);
    activeRef.current = index;
    setActive(index);
    const targetLeft = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left: Math.max(0, targetLeft), behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className="work-carousel" data-work-layout="carousel" role="region" aria-roledescription="carousel" aria-label="Projects">
      <div ref={trackRef} className="work-carousel-track" tabIndex={0} role="group" aria-label="Project slides">
        {projects.map((project, index) => (
          <article
            key={project.slug}
            className="lift work-card work-slide"
            data-sh="6"
            data-r="16"
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${projects.length}: ${project.name}`}
          >
            <span className="lift-s" data-shadow="" aria-hidden="true" />
            <div className="lift-f card-face">
              <header className="card-bar" data-tone={project.tone}>
                <span className="numeral">{project.numeral}</span>
                <Image
                  className={project.logoLight ? "project-logo project-logo-light" : "project-logo"}
                  src={project.logo}
                  alt=""
                  aria-hidden="true"
                  width={36}
                  height={36}
                  unoptimized
                />
                <h3 className="card-name">{project.name}</h3>
              </header>
              <div className="work-card-body">
                <button
                  type="button"
                  className="work-slide-trigger"
                  aria-label={`View details for ${project.name}`}
                  onClick={() => {
                    triggerHaptic(10);
                    setSelected(project);
                  }}
                >
                  <div className="work-frame" data-tone={project.tone}>
                    <div className="browser-bar" aria-hidden="true">
                      <span className="browser-dot" />
                      <span className="browser-dot" />
                      <span className="browser-dot" />
                    </div>
                    <div className="work-stack">
                      <WorkMedia project={project} active={index === active} armed />
                    </div>
                  </div>
                  <p className="caption">{project.caption}</p>
                </button>
                <div className="work-slide-foot">
                  <WorkLinks project={project} />
                  <button
                    type="button"
                    className="work-details-pill"
                    onClick={() => {
                      triggerHaptic(10);
                      setSelected(project);
                    }}
                  >
                    Details
                  </button>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="work-carousel-dots" role="group" aria-label="Choose a project slide">
        {projects.map((project, index) => (
          <button
            key={project.slug}
            type="button"
            className="work-dot"
            aria-label={`Slide ${index + 1}: ${project.name}`}
            aria-current={index === active ? "true" : undefined}
            onClick={() => goTo(index)}
          >
            <span className="work-dot-pip" aria-hidden="true" />
          </button>
        ))}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {statusText}
      </p>

      <WorkDetails project={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function WorkStage({
  active,
  motionOn,
  seen,
  onOpen,
}: {
  active: number;
  motionOn: boolean;
  seen: readonly number[];
  onOpen: () => void;
}) {
  const project = projects[active];
  return (
    <div className="work-stage">
      <div className="work-frame" data-tone={project.tone}>
        <button type="button" className="work-stage-hit" aria-label={`${project.name} details`} onClick={onOpen}>
          <span>Details</span>
        </button>
        <div className="browser-bar" aria-hidden="true">
          <span className="browser-dot" />
          <span className="browser-dot" />
          <span className="browser-dot" />
          <span className="work-chrome-title">{project.name}</span>
        </div>
        <div className="work-stack">
          {projects.map((item, index) => (
            <WorkPanel
              key={item.slug}
              project={item}
              active={index === active}
              motionOn={motionOn}
              armed={seen.includes(index)}
              panelId={`work-panel-${item.slug}`}
              tabId={`work-tab-${item.slug}`}
            />
          ))}
        </div>
      </div>
      <p className="work-count">
        {project.numeral} / {countLabel}
      </p>
    </div>
  );
}

function WorkPanel({
  project,
  active,
  motionOn,
  armed,
  panelId,
  tabId,
}: {
  project: Project;
  active: boolean;
  motionOn: boolean;
  armed: boolean;
  panelId: string;
  tabId: string;
}) {
  return (
    <div
      className="work-panel"
      id={panelId}
      role="tabpanel"
      aria-labelledby={tabId}
      inert={active ? undefined : true}
      aria-hidden={active ? undefined : true}
    >
      <div
        className="work-visual"
        data-active={active ? "true" : "false"}
        data-motion={motionOn && active ? "true" : "false"}
      >
        <WorkMedia project={project} active={active} armed={armed || project.cover === "copilot"} />
      </div>
    </div>
  );
}

function WorkIndex({
  active,
  onSelect,
  onHover,
  onDetails,
  tabRef,
}: {
  active: number;
  onSelect: (index: number, focus: boolean) => void;
  onHover: (index: number | null) => void;
  onDetails: (index: number) => void;
  tabRef: (index: number, node: HTMLButtonElement | null) => void;
}) {
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || target.getAttribute("role") !== "tab") return;
    const last = projects.length - 1;
    let next = active;
    if (event.key === "ArrowDown") next = active === last ? 0 : active + 1;
    else if (event.key === "ArrowUp") next = active === 0 ? last : active - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = last;
    else return;
    event.preventDefault();
    onSelect(next, true);
  };

  return (
    <div className="work-index" role="tablist" aria-orientation="vertical" aria-label="Projects" onKeyDown={onKeyDown}>
      {projects.map((project, index) => {
        const selected = index === active;
        return (
          <div
            key={project.slug}
            className="work-row"
            data-tone={project.tone}
            data-active={selected ? "true" : "false"}
            onMouseEnter={() => onHover(index)}
            onMouseLeave={() => onHover(null)}
          >
            <button
              ref={(node) => tabRef(index, node)}
              id={`work-tab-${project.slug}`}
              className="work-tab"
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`work-panel-${project.slug}`}
              aria-describedby={selected ? `work-desc-${project.slug}` : undefined}
              tabIndex={selected ? 0 : -1}
              onClick={() => onSelect(index, false)}
            >
              <span className="numeral">{project.numeral}</span>
              <Image
                className={project.logoLight ? "project-logo project-logo-light" : "project-logo"}
                src={project.logo}
                alt=""
                aria-hidden="true"
                width={36}
                height={36}
                unoptimized
              />
              <span className="card-name work-title">{project.name}</span>
            </button>
            <div className="work-reveal" inert={selected ? undefined : true}>
              <div className="work-reveal-inner">
                <p className="work-desc" id={`work-desc-${project.slug}`}>
                  {project.caption}
                </p>
                <div className="work-slide-foot">
                  <WorkLinks project={project} />
                  <button type="button" className="work-details-pill" onClick={() => onDetails(index)}>
                    Details
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function WorkDesktop() {
  const [active, setActive] = useState(0);
  const [motionOn, setMotionOn] = useState(false);
  const [seen, setSeen] = useState<number[]>([0]);
  const [selected, setSelected] = useState<Project | null>(null);
  const activeRef = useRef(0);
  const fineHover = useRef(false);
  const hoverTimer = useRef<number | null>(null);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const apply = () => {
      fineHover.current = media.matches;
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);

  useEffect(() => () => {
    if (hoverTimer.current !== null) window.clearTimeout(hoverTimer.current);
  }, []);

  const clearHover = () => {
    if (hoverTimer.current !== null) {
      window.clearTimeout(hoverTimer.current);
      hoverTimer.current = null;
    }
  };

  const select = (index: number, focus: boolean) => {
    clearHover();
    setSeen((current) => (current.includes(index) ? current : [...current, index]));
    if (activeRef.current !== index) {
      activeRef.current = index;
      setMotionOn(true);
      setActive(index);
    }
    if (focus) {
      window.requestAnimationFrame(() => tabs.current[index]?.focus());
    }
  };

  const hover = (index: number | null) => {
    clearHover();
    if (index === null || !fineHover.current) return;
    hoverTimer.current = window.setTimeout(() => select(index, false), 90);
  };

  return (
    <div className="work-board" data-work-layout="index">
      <WorkIndex
        active={active}
        onSelect={select}
        onHover={hover}
        onDetails={(index) => setSelected(projects[index] ?? null)}
        tabRef={(index, node) => {
          tabs.current[index] = node;
        }}
      />
      <WorkStage active={active} motionOn={motionOn} seen={seen} onOpen={() => setSelected(projects[active] ?? null)} />
      <WorkDetails project={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

export function WorkShowcase() {
  const [mode, setMode] = useState<"desktop" | "tablet" | "mobile" | null>(null);

  useEffect(() => {
    const desk = window.matchMedia("(min-width: 1024px)");
    const mob = window.matchMedia("(max-width: 768px)");
    const apply = () => {
      if (desk.matches) setMode("desktop");
      else if (mob.matches) setMode("mobile");
      else setMode("tablet");
    };
    apply();
    desk.addEventListener("change", apply);
    mob.addEventListener("change", apply);
    return () => {
      desk.removeEventListener("change", apply);
      mob.removeEventListener("change", apply);
    };
  }, []);

  if (mode === null) return <div className="work-pending" aria-hidden="true" />;
  if (mode === "desktop") return <WorkDesktop />;
  if (mode === "mobile") return <WorkMobileCarousel />;
  return <WorkCards />;
}
