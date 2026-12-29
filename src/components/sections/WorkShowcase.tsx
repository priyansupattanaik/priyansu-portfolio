"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Project } from "@/content/projects";
import { projects } from "@/content/projects";
import { GitHubMark } from "@/components/connect/glyphs";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { Button } from "@/components/ui/Button";
import { SectionTab } from "@/components/ui/SectionTab";
import { ProjectLogo } from "./ProjectLogo";
import { VisionGuardStage } from "./VisionGuardStage";
import "@/styles/work-scenes.css";

const FILM_EASE = [0.22, 0.8, 0.2, 1] as const;

const VISION_GUARD_SLUG = "vision-guard-ai";

function posterSrc(slug: string) {
  return `/projects/films/${slug}-poster.webp`;
}

function useMedia(query: string, serverSnapshot: boolean) {
  return useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia(query).matches,
    () => serverSnapshot,
  );
}

function stepIndex(index: number, delta: number) {
  return (index + delta + projects.length) % projects.length;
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

function ProjectCopy({ project }: { project: Project }) {
  return (
    <>
      <div className="work-film-title">
        <span className="numeral">{project.numeral}</span>
        <ProjectLogo project={project} />
        <h3 className="card-name">{project.name}</h3>
      </div>
      <p className="cinema-caption">{project.caption}</p>
      {project.role || project.outcome ? (
        <dl className="work-film-facts">
          {project.role ? <div><dt>Role</dt><dd>{project.role}</dd></div> : null}
          {project.outcome ? <div><dt>Outcome</dt><dd>{project.outcome}</dd></div> : null}
        </dl>
      ) : null}
      <ul className="work-stack-strip" aria-label={`${project.name} stack`}>
        {project.stack.map((tech) => <li key={tech} className="work-stack-pill">{tech}</li>)}
      </ul>
      <WorkActions project={project} />
    </>
  );
}

function WorkMast() {
  return (
    <div className="work-mast">
      <div className="work-mast-copy">
        <SectionTab tone="ice">02 / WORK</SectionTab>
        <SectionHeading>Work</SectionHeading>
      </div>
      <span className="work-count">{String(projects.length).padStart(2, "0")} projects</span>
    </div>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d={dir === "left" ? "M14.5 6.5 9 12l5.5 5.5" : "M9.5 6.5 15 12l-5.5 5.5"}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FilmSources({ slug }: { slug: string }) {
  return (
    <>
      <source src={`/projects/films/${slug}.webm`} type="video/webm" />
      <source src={`/projects/films/${slug}.mp4`} type="video/mp4" />
    </>
  );
}

function StackCard({ project, play }: { project: Project; play: boolean }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const video = videoRef.current;
    if (!box || !video || !play) return undefined;
    let visible = false;
    const sync = () => {
      if (visible && !document.hidden) void video.play().catch(() => undefined);
      else video.pause();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: 0.4 });
    observer.observe(box);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [play, project.slug]);

  return (
    <article className="work-stack-card" aria-label={project.name}>
      {project.slug === VISION_GUARD_SLUG ? (
        <VisionGuardStage layout="mobile" reducedMotion={!play} />
      ) : (
      <div className="work-stack-media" ref={boxRef}>
        {play ? (
          <video
            ref={videoRef}
            className="work-stack-video"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            poster={posterSrc(project.slug)}
            aria-label={`${project.name} looping product film`}
          >
            <FilmSources slug={project.slug} />
          </video>
        ) : (
          <Image className="work-stack-poster" src={posterSrc(project.slug)} alt="" fill unoptimized sizes="100vw" />
        )}
      </div>
      )}
      <div className="work-stack-body">
        <ProjectCopy project={project} />
      </div>
    </article>
  );
}

export function WorkShowcase() {
  const reduced = useMedia("(prefers-reduced-motion: reduce)", true);
  const desktop = useMedia("(min-width: 900px)", false);
  const motionOk = !reduced;
  const stageRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement>(null);
  const activeVideo = useRef<HTMLVideoElement | null>(null);
  const bindVideo = useCallback((node: HTMLVideoElement | null) => {
    if (node) activeVideo.current = node;
    else if (activeVideo.current && !activeVideo.current.isConnected) activeVideo.current = null;
  }, []);
  const [index, setIndex] = useState(0);
  const [onscreen, setOnscreen] = useState(false);
  const project = projects[index] ?? projects[0];
  const playDesktop = motionOk && desktop;

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      setOnscreen(entry.isIntersecting);
    }, { threshold: 0.25 });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("input, textarea, select, [contenteditable='true']")) return;
      if (event.defaultPrevented) return;
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const visible = onscreen || (rect.width >= 2 && rect.bottom > 0 && rect.top < window.innerHeight);
      if (!visible) return;
      event.preventDefault();
      const delta = event.key === "ArrowRight" ? 1 : -1;
      setIndex((current) => stepIndex(current, delta));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onscreen]);

  const onRailKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;
    const pill = target.closest<HTMLElement>(".cinema-pill");
    const step = target.closest<HTMLElement>(".cinema-step");
    if (!pill && !step) return;
    let next: number | null = null;
    if (event.key === "ArrowLeft") next = stepIndex(index, -1);
    else if (event.key === "ArrowRight") next = stepIndex(index, 1);
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = projects.length - 1;
    if (next === null) return;
    event.preventDefault();
    setIndex(next);
    if (pill) {
      const pills = event.currentTarget.querySelectorAll<HTMLButtonElement>(".cinema-pill");
      pills[next]?.focus();
    }
  };

  useEffect(() => {
    const bar = progressRef.current;
    const video = activeVideo.current;
    if (!playDesktop || !onscreen) {
      video?.pause();
      return undefined;
    }
    let raf = 0;
    const tick = () => {
      raf = 0;
      const current = activeVideo.current;
      if (!current || !bar) return;
      const duration = current.duration;
      bar.style.transform = `scaleX(${duration > 0 ? current.currentTime / duration : 0})`;
      if (!document.hidden && current.paused) void current.play().catch(() => undefined);
      if (!document.hidden) raf = requestAnimationFrame(tick);
    };
    const onHide = () => {
      const current = activeVideo.current;
      if (!current) return;
      if (document.hidden) {
        current.pause();
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        return;
      }
      void current.play().catch(() => undefined);
      if (!raf) raf = requestAnimationFrame(tick);
    };
    if (bar) bar.style.transform = "scaleX(0)";
    document.addEventListener("visibilitychange", onHide);
    raf = requestAnimationFrame(tick);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      if (raf) cancelAnimationFrame(raf);
      activeVideo.current?.pause();
    };
  }, [playDesktop, onscreen, project.slug]);

  return (
    <div className="work-showcase">
      <div className="cinema-stage" ref={stageRef} data-motion={playDesktop ? "play" : "still"}>
        <div className="wrap cinema-wrap">
          <WorkMast />
          <div className="cinema-layout">
            <div className="cinema-bezel">
              <div className="cinema-screen">
                <AnimatePresence initial={false}>
                  {playDesktop ? (
                    <motion.div
                      key={project.slug}
                      className="cinema-film"
                      initial={{ opacity: 0, scale: 0.985 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 1.01 }}
                      transition={{ duration: 0.3, ease: FILM_EASE }}
                    >
                      {project.slug === VISION_GUARD_SLUG ? (
                        <VisionGuardStage layout="desktop" reducedMotion={reduced} />
                      ) : (
                      <video
                        ref={bindVideo}
                        className="cinema-video"
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="auto"
                        poster={posterSrc(project.slug)}
                        aria-label={`${project.name} looping product film`}
                      >
                        <FilmSources slug={project.slug} />
                      </video>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div key={`${project.slug}-still`} className="cinema-film">
                      {project.slug === VISION_GUARD_SLUG ? (
                        <VisionGuardStage layout="desktop" reducedMotion={reduced} />
                      ) : (
                      <Image
                        className="cinema-still"
                        src={posterSrc(project.slug)}
                        alt={`${project.name} product film`}
                        fill
                        unoptimized
                        sizes="(min-width: 900px) 65vw, 100vw"
                      />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
            <div className="cinema-panel" id="cinema-panel">
              {projects.map((item) => {
                const active = item.slug === project.slug;
                return (
                  <div
                    key={item.slug}
                    className="cinema-copy"
                    data-active={active ? "true" : "false"}
                    inert={active ? undefined : true}
                    aria-hidden={active ? undefined : true}
                  >
                    <ProjectCopy project={item} />
                  </div>
                );
              })}
            </div>
          </div>
          <div className="cinema-rail">
            <div className="cinema-progress" aria-hidden="true"><span ref={progressRef} /></div>
            <div className="cinema-rail-row" onKeyDown={onRailKeyDown}>
              <button type="button" className="cinema-step" aria-label="Previous project" onClick={() => setIndex((current) => stepIndex(current, -1))}>
                <Chevron dir="left" />
              </button>
              <div className="cinema-pills" role="tablist" aria-label="Project chapters">
                {projects.map((item, itemIndex) => (
                  <button
                    key={item.slug}
                    type="button"
                    role="tab"
                    className="cinema-pill"
                    aria-selected={itemIndex === index}
                    aria-controls="cinema-panel"
                    onClick={() => setIndex(itemIndex)}
                  >
                    {item.numeral}
                  </button>
                ))}
              </div>
              <button type="button" className="cinema-step" aria-label="Next project" onClick={() => setIndex((current) => stepIndex(current, 1))}>
                <Chevron dir="right" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap work-stack-wrap">
        <WorkMast />
        <div className="cinema-feed">
          {projects.map((item) => (
            <StackCard key={item.slug} project={item} play={motionOk && !desktop} />
          ))}
        </div>
      </div>
    </div>
  );
}
