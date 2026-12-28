"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Project } from "@/content/projects";
import { projects } from "@/content/projects";
import { GitHubMark } from "@/components/connect/glyphs";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { Button } from "@/components/ui/Button";
import { SectionTab } from "@/components/ui/SectionTab";
import { createFilm, type Film } from "@/lib/scrubFilm";
import { ProjectLogo } from "./ProjectLogo";
import "@/styles/work-scenes.css";

const FILM_CLIPS = [
  "/projects/films/career-copilot.mp4",
  "/projects/films/vision-guard-ai.mp4",
  "/projects/films/aegisnode.mp4",
  "/projects/films/prompt-lab.mp4",
  "/projects/films/stockwise.mp4",
] as const;

const CINEMA_QUERY = "(min-width: 900px) and (prefers-reduced-motion: no-preference)";

function posterSrc(slug: string) {
  return `/projects/films/${slug}-poster.webp`;
}

function useReducedMotion() {
  return useSyncExternalStore(
    (onStoreChange) => {
      const media = window.matchMedia("(prefers-reduced-motion: reduce)");
      media.addEventListener("change", onStoreChange);
      return () => media.removeEventListener("change", onStoreChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => true,
  );
}

/** Flatten the middle of each chapter so the film holds on its peak frame. */
function filmTime(scrollT: number) {
  const count = projects.length;
  if (scrollT <= 0) return 0;
  if (scrollT >= count) return count;
  const chapter = Math.floor(scrollT);
  const u = scrollT - chapter;
  const enter = 0.22;
  const leave = 0.78;
  const holdStart = 0.42;
  const holdEnd = 0.58;
  let local = holdEnd + ((u - leave) / (1 - leave)) * (1 - holdEnd);
  if (u <= enter) local = (u / enter) * holdStart;
  else if (u < leave) local = holdStart + ((u - enter) / (leave - enter)) * (holdEnd - holdStart);
  return chapter + local;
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

function scrollToChapter(runway: HTMLElement, index: number) {
  const total = runway.offsetHeight - window.innerHeight;
  const start = window.scrollY + runway.getBoundingClientRect().top;
  const y = start + ((index + 0.5) / projects.length) * Math.max(0, total);
  window.scrollTo({ top: y, behavior: "smooth" });
}

export function WorkShowcase() {
  const reduced = useReducedMotion();
  const runwayRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState<string | null>(null);
  const project = projects[index] ?? projects[0];

  useEffect(() => {
    const runway = runwayRef.current;
    const canvas = canvasRef.current;
    const media = window.matchMedia(CINEMA_QUERY);
    if (!runway || !canvas) return undefined;

    let film: Film | null = null;
    let raf = 0;
    let scrollT = 0;
    let lastNow = 0;
    let onscreen = true;

    const readGoal = () => {
      const total = runway.offsetHeight - window.innerHeight;
      if (total <= 0) return 0;
      const scrolled = -(runway.getBoundingClientRect().top);
      return Math.min(projects.length, Math.max(0, (scrolled / total) * projects.length));
    };

    const stopLoop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const frame = (now: number) => {
      raf = 0;
      if (!onscreen || document.hidden || !media.matches || !film) return;
      const dt = lastNow ? Math.min(50, now - lastNow) : 16;
      lastNow = now;
      const goal = readGoal();
      scrollT += (goal - scrollT) * (1 - Math.exp(-dt / 120));
      if (Math.abs(goal - scrollT) < 0.0008) scrollT = goal;
      const time = filmTime(scrollT);
      film.draw(time);
      canvas.dataset.filmT = time.toFixed(3);
      const next = Math.min(projects.length - 1, Math.max(0, Math.floor(Math.min(scrollT, projects.length - 1e-4))));
      if (next !== indexRef.current) {
        indexRef.current = next;
        setIndex(next);
        canvas.setAttribute("aria-label", `${projects[next].name} film`);
      }
      railRef.current?.style.setProperty("--cinema-p", String(scrollT / projects.length));
      raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!raf && onscreen && !document.hidden && media.matches && film) {
        lastNow = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const mount = () => {
      if (!media.matches || film) return;
      film = createFilm(canvas, {
        clips: FILM_CLIPS,
        stills: projects.map((item) => posterSrc(item.slug)),
        fit: "contain",
      });
      film.draw(0);
      kick();
    };

    const unmount = () => {
      stopLoop();
      film?.destroy();
      film = null;
    };

    const onMedia = () => {
      if (media.matches) mount();
      else unmount();
    };

    const observer = new IntersectionObserver(([entry]) => {
      onscreen = entry.isIntersecting;
      if (onscreen) kick();
      else stopLoop();
    });
    observer.observe(runway);

    const onHide = () => {
      if (document.hidden) stopLoop();
      else kick();
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (!media.matches) return;
      const target = event.target;
      if (target instanceof HTMLElement && target.closest("input, textarea, select")) return;
      const rect = runway.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= window.innerHeight) return;
      event.preventDefault();
      const delta = event.key === "ArrowRight" ? 1 : -1;
      const next = Math.min(projects.length - 1, Math.max(0, indexRef.current + delta));
      scrollToChapter(runway, next);
    };

    media.addEventListener("change", onMedia);
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("keydown", onKey);
    onMedia();

    return () => {
      media.removeEventListener("change", onMedia);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("keydown", onKey);
      observer.disconnect();
      unmount();
    };
  }, []);

  return (
    <div className="work-showcase">
      <div className="work-runway" ref={runwayRef}>
        <div className="cinema-stage">
          <div className="wrap cinema-wrap">
            <WorkMast />
            <div className="cinema-layout">
              <div className="cinema-bezel">
                <canvas ref={canvasRef} className="cinema-canvas" role="img" aria-label={`${projects[0].name} film`} />
              </div>
              <article className="cinema-panel" id="cinema-panel" key={project.slug} aria-live="polite">
                <ProjectCopy project={project} />
              </article>
            </div>
          </div>
          <div className="cinema-rail" ref={railRef}>
            <div className="cinema-progress" aria-hidden="true"><span /></div>
            <div className="cinema-pills" role="tablist" aria-label="Project chapters">
              {projects.map((item, itemIndex) => (
                <button
                  key={item.slug}
                  type="button"
                  role="tab"
                  className="cinema-pill"
                  aria-selected={itemIndex === index}
                  aria-controls="cinema-panel"
                  onClick={() => {
                    const runway = runwayRef.current;
                    if (runway) scrollToChapter(runway, itemIndex);
                  }}
                >
                  {item.numeral}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="wrap work-stack-wrap">
        <WorkMast />
        <div className="cinema-feed">
          {projects.map((item) => {
            const showVideo = playing === item.slug && !reduced;
            return (
              <article key={item.slug} className="work-stack-card" aria-label={item.name}>
                <div className="work-stack-media">
                  {showVideo ? (
                    <video
                      className="work-stack-video"
                      src={`/projects/films/${item.slug}.mp4`}
                      poster={posterSrc(item.slug)}
                      controls
                      autoPlay
                      playsInline
                      preload="metadata"
                    />
                  ) : reduced ? (
                    <Image className="work-stack-poster" src={posterSrc(item.slug)} alt="" fill unoptimized sizes="100vw" />
                  ) : (
                    <button
                      type="button"
                      className="work-stack-hit"
                      aria-label={`Play ${item.name} film`}
                      onClick={() => setPlaying(item.slug)}
                    >
                      <Image className="work-stack-poster" src={posterSrc(item.slug)} alt="" fill unoptimized sizes="100vw" />
                      <span className="work-stack-play" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5-11-6.5Z" /></svg>
                      </span>
                    </button>
                  )}
                </div>
                <div className="work-stack-body">
                  <ProjectCopy project={item} />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
