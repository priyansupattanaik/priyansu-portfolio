"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { motion } from "motion/react";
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
const JUMP_SPRING = { type: "spring", stiffness: 420, damping: 34 } as const;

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
        <Button href={project.live} external tone="cobalt" ariaLabel={`${project.name} live site`}>
          Live
        </Button>
      ) : null}
    </div>
  );
}

export function WorkShowcase() {
  const trackRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(0);
  const programmaticRef = useRef(false);
  const glideRef = useRef(0);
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
    const target = slide.offsetLeft;
    if (glideRef.current) cancelAnimationFrame(glideRef.current);
    glideRef.current = 0;
    if (prefersReducedMotion()) {
      programmaticRef.current = false;
      track.dataset.animating = "false";
      track.scrollLeft = target;
      return;
    }
    const start = track.scrollLeft;
    const delta = target - start;
    if (Math.abs(delta) < 1) {
      programmaticRef.current = false;
      track.dataset.animating = "false";
      track.scrollLeft = target;
      return;
    }
    programmaticRef.current = true;
    track.dataset.animating = "true";
    const t0 = performance.now();
    const ease = (t: number) => 1 - (1 - t) ** 3;
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / 420);
      track.scrollLeft = start + delta * ease(t);
      if (t < 1) {
        glideRef.current = requestAnimationFrame(step);
        return;
      }
      track.scrollLeft = target;
      track.dataset.animating = "false";
      programmaticRef.current = false;
      glideRef.current = 0;
    };
    glideRef.current = requestAnimationFrame(step);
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
      if (programmaticRef.current || track.dataset.dragging === "true") return;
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
    let lastX = 0;
    let lastT = 0;
    let velocity = 0;

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const target = event.target;
      if (target instanceof Element && target.closest("a, button")) return;
      if (glideRef.current) cancelAnimationFrame(glideRef.current);
      glideRef.current = 0;
      programmaticRef.current = false;
      dragging = true;
      moved = 0;
      velocity = 0;
      startX = event.clientX;
      lastX = event.clientX;
      lastT = performance.now();
      startLeft = track.scrollLeft;
      track.dataset.dragging = "true";
      track.dataset.animating = "false";
      track.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const now = performance.now();
      const dx = event.clientX - startX;
      const dt = now - lastT;
      if (dt > 0) velocity = (event.clientX - lastX) / dt;
      lastX = event.clientX;
      lastT = now;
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
      const slides = [...track.children] as HTMLElement[];
      const projected = track.scrollLeft - velocity * 220;
      let best = 0;
      let bestDist = Infinity;
      for (let i = 0; i < slides.length; i += 1) {
        const dist = Math.abs(slides[i].offsetLeft - projected);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }
      goToRef.current(best);
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("pointermove", onPointerMove);
    track.addEventListener("pointerup", stopDrag);
    track.addEventListener("pointercancel", stopDrag);

    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartT = 0;
    let touchAxis: "x" | "y" | null = null;

    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length !== 1) return;
      const touch = event.touches[0];
      touchStartX = touch.clientX;
      touchStartY = touch.clientY;
      touchStartT = performance.now();
      touchAxis = null;
    };

    const onTouchMove = (event: TouchEvent) => {
      if (event.touches.length !== 1 || touchAxis !== null) return;
      const touch = event.touches[0];
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      if (Math.hypot(dx, dy) < 8) return;
      touchAxis = Math.abs(dx) > Math.abs(dy) * 1.2 ? "x" : "y";
    };

    const onTouchEnd = (event: TouchEvent) => {
      if (touchAxis !== "x") {
        touchAxis = null;
        return;
      }
      touchAxis = null;
      const touch = event.changedTouches[0];
      if (!touch) return;
      const dx = touch.clientX - touchStartX;
      const dy = touch.clientY - touchStartY;
      const dt = Math.max(1, performance.now() - touchStartT);
      const vx = dx / dt;
      if (Math.abs(dx) > 36 || (Math.abs(dx) > Math.abs(dy) * 1.2 && Math.abs(vx) > 0.35)) {
        goToRef.current(activeRef.current + (dx < 0 ? 1 : -1));
      }
    };

    track.addEventListener("touchstart", onTouchStart, { passive: true });
    track.addEventListener("touchmove", onTouchMove, { passive: true });
    track.addEventListener("touchend", onTouchEnd, { passive: true });
    track.addEventListener("touchcancel", onTouchEnd, { passive: true });

    const onSelectProject = (event: Event) => {
      const slug = (event as CustomEvent<{ slug?: string }>).detail?.slug;
      if (!slug) return;
      const index = projects.findIndex((item) => item.slug === slug);
      if (index >= 0) goToRef.current(index);
    };
    window.addEventListener("carddesk:select-project", onSelectProject);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      if (glideRef.current) cancelAnimationFrame(glideRef.current);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("pointerdown", onPointerDown);
      track.removeEventListener("pointermove", onPointerMove);
      track.removeEventListener("pointerup", stopDrag);
      track.removeEventListener("pointercancel", stopDrag);
      track.removeEventListener("touchstart", onTouchStart);
      track.removeEventListener("touchmove", onTouchMove);
      track.removeEventListener("touchend", onTouchEnd);
      track.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("carddesk:select-project", onSelectProject);
    };
  }, []);

  useEffect(() => {
    const onWindowKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const target = event.target;
      if (target instanceof HTMLElement) {
        if (target === trackRef.current) return;
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) return;
      }
      event.preventDefault();
      goToRef.current(activeRef.current + (event.key === "ArrowRight" ? 1 : -1));
    };
    window.addEventListener("keydown", onWindowKeyDown);
    return () => window.removeEventListener("keydown", onWindowKeyDown);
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
              <motion.button
                key={project.slug}
                type="button"
                className="work-jump"
                aria-current={index === active ? "true" : undefined}
                aria-label={`${project.numeral} ${project.name}`}
                whileTap={{ scale: 0.98 }}
                transition={JUMP_SPRING}
                onClick={() => goTo(index)}
              >
                {index === active ? (
                  <motion.span
                    layoutId="work-jump-indicator"
                    className="work-jump-indicator"
                    transition={JUMP_SPRING}
                    aria-hidden="true"
                  />
                ) : null}
                <span className="work-jump-label">{project.numeral}</span>
              </motion.button>
            ))}
          </div>
          <motion.button
            type="button"
            className="work-step"
            disabled={active === 0}
            whileTap={{ scale: 0.98 }}
            transition={JUMP_SPRING}
            onClick={() => goTo(active - 1)}
          >
            Prev
          </motion.button>
          <motion.button
            type="button"
            className="work-step"
            disabled={active === projects.length - 1}
            whileTap={{ scale: 0.98 }}
            transition={JUMP_SPRING}
            onClick={() => goTo(active + 1)}
          >
            Next
          </motion.button>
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
                  {project.role || project.outcome ? (
                    <dl className="work-film-facts">
                      {project.role ? (
                        <div>
                          <dt>Role</dt>
                          <dd>{project.role}</dd>
                        </div>
                      ) : null}
                      {project.outcome ? (
                        <div>
                          <dt>Outcome</dt>
                          <dd>{project.outcome}</dd>
                        </div>
                      ) : null}
                    </dl>
                  ) : null}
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
