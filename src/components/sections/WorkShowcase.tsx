"use client";

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import type { Project } from "@/content/projects";
import { projects } from "@/content/projects";
import { GitHubMark } from "@/components/connect/glyphs";
import { BottomSheet } from "@/components/ui/BottomSheet";
import { Button } from "@/components/ui/Button";
import { triggerHaptic } from "@/lib/haptics";
import { ProjectLogo } from "./ProjectLogo";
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

function WorkFrame({ project }: { project: Project }) {
  return (
    <div className="work-frame" data-tone={project.tone}>
      <div className="browser-bar" aria-hidden="true">
        <span className="browser-dot" />
        <span className="browser-dot" />
        <span className="browser-dot" />
      </div>
      <div className="work-stack">
        <WorkMedia project={project} active armed />
      </div>
    </div>
  );
}

function ProjectMetaSlots({ project }: { project: Project }) {
  if (!project.role && !project.outcome) return null;
  return (
    <div className="work-meta-slots">
      {project.role ? (
        <p className="work-slot">
          <span className="work-slot-label">Role</span> {project.role}
        </p>
      ) : null}
      {project.outcome ? (
        <p className="work-slot">
          <span className="work-slot-label">Outcome</span> {project.outcome}
        </p>
      ) : null}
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
            <ProjectLogo project={project} />
            <h2 id={`sheet-title-${project.slug}`} className="card-name">
              {project.name}
            </h2>
          </header>
          <div className="work-sheet-body">
            <WorkFrame project={project} />
            <p className="work-sheet-caption">{project.caption}</p>
            <ProjectMetaSlots project={project} />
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
  const [atEnd, setAtEnd] = useState(false);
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

    const syncEnd = () => {
      setAtEnd(track.scrollLeft + track.clientWidth >= track.scrollWidth - 2);
    };

    const onScroll = () => {
      syncEnd();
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
      syncEnd();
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
      <div ref={trackRef} className="work-carousel-track" data-at-end={atEnd ? "true" : "false"} tabIndex={0} role="group" aria-label="Project slides">
        {projects.map((project, index) => (
          <div
            key={project.slug}
            className="lift work-card work-slide"
            data-sh="6"
            data-r="16"
            data-active={index === active}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${projects.length}: ${project.name}`}
          >
            <span className="lift-s" data-shadow="" aria-hidden="true" />
            <div className="lift-f card-face">
              <header className="card-bar" data-tone={project.tone}>
                <span className="numeral">{project.numeral}</span>
                <ProjectLogo project={project} />
                <h3 className="card-name">{project.name}</h3>
              </header>
              <div className="work-card-body">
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
                <button
                  type="button"
                  className="work-slide-trigger"
                  aria-label={`${project.caption} View details for ${project.name}`}
                  onClick={() => {
                    triggerHaptic(10);
                    setSelected(project);
                  }}
                >
                  <p className="caption">{project.caption}</p>
                </button>
                <ProjectMetaSlots project={project} />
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
          </div>
        ))}
      </div>

      <div className="work-carousel-controls" role="group" aria-label="Choose a project slide">
        <button type="button" className="work-details-pill" disabled={active === 0} onClick={() => goTo(active - 1)}>
          Previous
        </button>
        <span className="work-count">{projects[active].numeral} / {countLabel}</span>
        <button type="button" className="work-details-pill" disabled={active === projects.length - 1} onClick={() => goTo(active + 1)}>
          Next
        </button>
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
  dir,
  motionOn,
  seen,
  onOpen,
}: {
  active: number;
  dir: 1 | -1;
  motionOn: boolean;
  seen: readonly number[];
  onOpen: () => void;
}) {
  const project = projects[active];
  return (
    <div className="work-stage">
      <div className="work-monitor-well">
        <div className="work-frame" data-tone={project.tone}>
          <div className="browser-bar" aria-hidden="true">
            <span className="browser-dot" />
            <span className="browser-dot" />
            <span className="browser-dot" />
            <span className="work-chrome-title">{project.name}</span>
            <span className="work-chrome-readout">{project.numeral} / {project.slug}</span>
          </div>
          <div className="work-stack">
            {projects.map((item, index) => (
              <WorkPanel
                key={item.slug}
                project={item}
                active={index === active}
                dir={dir}
                motionOn={motionOn}
                armed={seen.includes(index)}
                panelId={`work-panel-${item.slug}`}
                tabId={`work-tab-${item.slug}`}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="work-stage-meta">
        <p className="work-desc">{project.caption}</p>
        <ProjectMetaSlots project={project} />
        <div className="work-stage-actions">
          <p className="work-count">{project.numeral} / {countLabel}</p>
          <WorkLinks project={project} />
          <button type="button" className="work-details-pill work-stage-hit" aria-label={`${project.name} details`} onClick={onOpen}>
            Details
          </button>
        </div>
      </div>
    </div>
  );
}

function WorkPanel({
  project,
  active,
  dir,
  motionOn,
  armed,
  panelId,
  tabId,
}: {
  project: Project;
  active: boolean;
  dir: 1 | -1;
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
        data-dir={dir > 0 ? "down" : "up"}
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
  tabRef,
}: {
  active: number;
  onSelect: (index: number, focus: boolean) => void;
  onHover: (index: number | null) => void;
  tabRef: (index: number, node: HTMLButtonElement | null) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Array<HTMLDivElement | null>>([]);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const [atEnd, setAtEnd] = useState(false);

  useLayoutEffect(() => {
    const row = rowRefs.current[active];
    const ind = indicatorRef.current;
    if (!row || !ind) return;
    ind.style.setProperty("--work-ind-y", `${row.offsetTop}px`);
    ind.style.setProperty("--work-ind-h", `${row.offsetHeight}px`);
  }, [active]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.classList.contains("work-tab")) return;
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
    <div className="work-index-column">
      <div
        ref={listRef}
        id="work-project-list"
        className="work-index"
        role="tablist"
        aria-label="Projects"
        aria-orientation="vertical"
        onKeyDown={onKeyDown}
        onScroll={(event) => {
          const list = event.currentTarget;
          setAtEnd(list.scrollHeight - list.scrollTop - list.clientHeight <= 1);
        }}
      >
        <span
          ref={indicatorRef}
          className="work-list-indicator"
          data-tone={projects[active]?.tone ?? "cobalt"}
          aria-hidden="true"
        />
        {projects.map((project, index) => {
          const selected = index === active;
          return (
            <div
              key={project.slug}
              ref={(node) => {
                rowRefs.current[index] = node;
              }}
              className="work-row"
              data-tone={project.tone}
              data-active={selected ? "true" : "false"}
              role="presentation"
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
                tabIndex={selected ? 0 : -1}
                onClick={() => onSelect(index, false)}
              >
                <span className="numeral">{project.numeral}</span>
                <ProjectLogo project={project} />
                <span className="card-name work-title">{project.name}</span>
              </button>
            </div>
          );
        })}
      </div>
      {projects.length > 7 ? (
        <button
          type="button"
          className="work-scroll-cue"
          aria-controls="work-project-list"
          onClick={() => {
            const list = listRef.current;
            if (!list) return;
            onSelect(atEnd ? 0 : projects.length - 1, false);
            list.scrollTo({ top: atEnd ? 0 : list.scrollHeight });
          }}
        >
          <span aria-hidden="true">{atEnd ? "↑" : "↓"}</span>
          {atEnd ? "Back to first projects" : "Scroll for more projects"}
        </button>
      ) : null}
    </div>
  );
}

function WorkDesktop() {
  const [active, setActive] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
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
      setDir(index > activeRef.current ? 1 : -1);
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
        tabRef={(index, node) => {
          tabs.current[index] = node;
        }}
      />
      <WorkStage active={active} dir={dir} motionOn={motionOn} seen={seen} onOpen={() => setSelected(projects[active] ?? null)} />
      <WorkDetails project={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

export function WorkShowcase() {
  const [wide, setWide] = useState<boolean | null>(null);

  useEffect(() => {
    for (const src of ["/projects/vision-guard-still.webp", "/projects/prompt-lab-still.webp"]) {
      const img = new window.Image();
      img.decoding = "sync";
      img.src = src;
    }
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 769px)");
    const apply = () => setWide(query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, []);

  if (wide === null) return <div className="work-pending" aria-hidden="true" />;
  return wide ? <WorkDesktop /> : <WorkMobileCarousel />;
}
