"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import type { Project } from "@/content/projects";
import { projects } from "@/content/projects";
import { GitHubMark } from "@/components/connect/glyphs";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { Button } from "@/components/ui/Button";
import { SectionTab } from "@/components/ui/SectionTab";
import { triggerHaptic } from "@/lib/haptics";
import { ProjectLogo } from "./ProjectLogo";
import { WorkMedia } from "./WorkMedia";

const countLabel = String(projects.length).padStart(2, "0");

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function WorkActions({ project }: { project: Project }) {
  return (
    <div className="work-film-actions">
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
      {project.caseStudy ? (
        <Button href={`/work/${project.slug}`} tone="cobalt" ariaLabel={`${project.name} case study`}>
          Case Study
        </Button>
      ) : null}
    </div>
  );
}

export function WorkShowcase() {
  const trackRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const [active, setActive] = useState(0);
  const [statusText, setStatusText] = useState("");

  useEffect(() => {
    for (const src of ["/projects/vision-guard-still.webp", "/projects/prompt-lab-still.webp"]) {
      const img = new window.Image();
      img.decoding = "async";
      img.src = src;
    }
  }, []);

  const goTo = useCallback((index: number) => {
    const next = Math.min(projects.length - 1, Math.max(0, index));
    const track = trackRef.current;
    const slide = track?.children[next] as HTMLElement | undefined;
    if (!track || !slide) return;
    triggerHaptic(8);
    activeRef.current = next;
    setActive(next);
    setStatusText(`${projects[next].numeral} / ${countLabel}: ${projects[next].name}`);
    track.scrollTo({
      left: slide.offsetLeft,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, []);
  const goToRef = useRef(goTo);
  useEffect(() => {
    goToRef.current = goTo;
  }, [goTo]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let raf = 0;

    const nearestIndex = () => {
      const slides = [...track.children] as HTMLElement[];
      if (!slides.length) return 0;
      const origin = track.scrollLeft;
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < slides.length; i += 1) {
        const dist = Math.abs(slides[i].offsetLeft - origin);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }
      return best;
    };

    const sync = () => {
      raf = 0;
      const idx = nearestIndex();
      if (idx !== activeRef.current) {
        activeRef.current = idx;
        setActive(idx);
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(sync);
    };

    let dragging = false;
    let startX = 0;
    let startLeft = 0;
    let moved = 0;

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const target = event.target;
      if (target instanceof Element && target.closest("a, button")) return;
      dragging = true;
      moved = 0;
      startX = event.clientX;
      startLeft = track.scrollLeft;
      track.dataset.dragging = "true";
      track.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const dx = event.clientX - startX;
      moved = Math.max(moved, Math.abs(dx));
      track.scrollLeft = startLeft - dx;
    };

    const stopDrag = (event: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      track.dataset.dragging = "false";
      if (track.hasPointerCapture(event.pointerId)) track.releasePointerCapture(event.pointerId);
      if (moved > 6) {
        const blockClick = (click: Event) => {
          click.preventDefault();
          click.stopPropagation();
          track.removeEventListener("click", blockClick, true);
        };
        track.addEventListener("click", blockClick, true);
      }
      sync();
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("pointermove", onPointerMove);
    track.addEventListener("pointerup", stopDrag);
    track.addEventListener("pointercancel", stopDrag);

    const onSelectProject = (event: Event) => {
      const slug = (event as CustomEvent<{ slug?: string }>).detail?.slug;
      if (!slug) return;
      const index = projects.findIndex((item) => item.slug === slug);
      if (index >= 0) goToRef.current(index);
    };
    window.addEventListener("carddesk:select-project", onSelectProject);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("pointerdown", onPointerDown);
      track.removeEventListener("pointermove", onPointerMove);
      track.removeEventListener("pointerup", stopDrag);
      track.removeEventListener("pointercancel", stopDrag);
      window.removeEventListener("carddesk:select-project", onSelectProject);
    };
  }, []);

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeRef.current + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeRef.current - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      goTo(0);
    } else if (event.key === "End") {
      event.preventDefault();
      goTo(projects.length - 1);
    }
  };

  const current = projects[active];

  return (
    <>
      <div className="work-mast">
        <div className="work-mast-copy">
          <SectionTab tone="ice">02 / WORK</SectionTab>
          <SectionHeading>Work</SectionHeading>
        </div>
        <div className="work-mast-tools">
          <span className="work-count">{current.numeral} / {countLabel}</span>
          <div className="work-jumps" role="group" aria-label="Jump to a project">
            {projects.map((project, index) => (
              <button
                key={project.slug}
                type="button"
                className="work-jump"
                aria-current={index === active ? "true" : undefined}
                aria-label={`${project.numeral} ${project.name}`}
                onClick={() => goTo(index)}
              >
                {project.numeral}
              </button>
            ))}
          </div>
          <button type="button" className="work-step" disabled={active === 0} onClick={() => goTo(active - 1)}>
            Prev
          </button>
          <button type="button" className="work-step" disabled={active === projects.length - 1} onClick={() => goTo(active + 1)}>
            Next
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="work-film"
        data-lenis-prevent=""
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="Projects"
        onKeyDown={onKeyDown}
      >
        {projects.map((project, index) => (
          <article
            key={project.slug}
            className="work-film-slide"
            data-active={index === active ? "true" : "false"}
            aria-roledescription="slide"
            aria-label={`${project.numeral} of ${countLabel}: ${project.name}`}
          >
            <div className="work-film-card">
              <div className="work-film-media">
                <WorkMedia project={project} active={index === active} armed={Math.abs(index - active) <= 1} />
              </div>
              <footer className="work-film-foot">
                <div className="work-film-id">
                  <div className="work-film-title">
                    <span className="numeral">{project.numeral}</span>
                    <ProjectLogo project={project} />
                    <h3 className="card-name">{project.name}</h3>
                  </div>
                  <p className="work-film-caption">{project.caption}</p>
                  <ul className="work-stack-strip" aria-label={`${project.name} stack`}>
                    {project.stack.slice(0, 5).map((tech) => (
                      <li key={tech} className="work-stack-pill">{tech}</li>
                    ))}
                  </ul>
                </div>
                <WorkActions project={project} />
              </footer>
            </div>
          </article>
        ))}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{statusText}</p>
    </>
  );
}
