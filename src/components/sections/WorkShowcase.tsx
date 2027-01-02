"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSyncExternalStore } from "react";
import type { Project } from "@/content/projects";
import { projects } from "@/content/projects";
import { GitHubMark } from "@/components/connect/glyphs";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { Button } from "@/components/ui/Button";
import { ProjectLogo } from "./ProjectLogo";
import { VisionGuardStage } from "./VisionGuardStage";
import { scrollPageTo } from "@/lib/scrollPage";
import "@/styles/work-scenes.css";

const FILM_REV = "?v=8";
const VISION = "vision-guard-ai";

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

function posterUrl(slug: string) {
  return `/projects/films/${slug}-poster.webp${FILM_REV}`;
}

function WorkFilm({ project, reduced }: { project: Project; reduced: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return undefined;
    if (reduced) {
      video.pause();
      return undefined;
    }
    const play = () => {
      if (document.hidden) {
        video.pause();
        return;
      }
      void video.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) play();
      else video.pause();
    }, { threshold: 0.25 });
    observer.observe(video);
    document.addEventListener("visibilitychange", play);
    play();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", play);
    };
  }, [reduced]);

  const mp4First = project.slug !== "aegisnode";

  return (
    <video
      ref={ref}
      className="work-spot-video"
      autoPlay={!reduced}
      loop
      muted
      playsInline
      preload="metadata"
      poster={posterUrl(project.slug)}
      aria-hidden="true"
    >
      {mp4First ? (
        <>
          <source src={`/projects/films/${project.slug}.mp4${FILM_REV}`} type="video/mp4" />
          <source src={`/projects/films/${project.slug}.webm${FILM_REV}`} type="video/webm" />
        </>
      ) : (
        <>
          <source src={`/projects/films/${project.slug}.webm${FILM_REV}`} type="video/webm" />
          <source src={`/projects/films/${project.slug}.mp4${FILM_REV}`} type="video/mp4" />
        </>
      )}
    </video>
  );
}

function WorkActions({ project }: { project: Project }) {
  return (
    <div className="work-film-actions">
      {project.live ? (
        <Button href={project.live} external tone="cobalt" ariaLabel={`${project.name} live demo (opens in a new tab)`}>
          Live Demo
        </Button>
      ) : null}
      {project.repo ? (
        <Button href={project.repo} external tone="card" className="repo-btn" ariaLabel={`${project.name} on GitHub (opens in a new tab)`}>
          <GitHubMark />
          GitHub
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
      <ul className="work-stack-pills" aria-label={`${project.name} tech stack`}>
        {project.stack.map((tech) => (
          <li key={tech} className="work-pill">
            {tech}
          </li>
        ))}
      </ul>
      <WorkActions project={project} />
    </>
  );
}

function WorkMast({
  proofNames,
  onClear,
  active,
  onJump,
}: {
  proofNames: string[] | null;
  onClear: () => void;
  active: number;
  onJump: (index: number) => void;
}) {
  return (
    <div className="work-mast">
      <div className="work-mast-copy">
        <SectionHeading>Work</SectionHeading>
      </div>
      <div className="work-mast-tools">
        {proofNames && proofNames.length > 0 ? (
          <button type="button" className="work-proof-clear" onClick={onClear}>
            <span className="work-proof-clear-dot" aria-hidden="true" />
            <span className="work-proof-clear-text">{proofNames.join(" · ")}</span>
            <span className="work-proof-clear-action">Clear</span>
          </button>
        ) : null}
        <span className="work-count">{String(projects.length).padStart(2, "0")} projects</span>
        <nav className="work-selector" aria-label="Choose a project">
          {projects.map((project, index) => (
            <button
              key={project.slug}
              type="button"
              className="work-selector-num"
              data-active={index === active ? "true" : "false"}
              aria-current={index === active ? "true" : undefined}
              aria-label={`Show ${project.name}`}
              onClick={() => onJump(index)}
            >
              {String(index + 1).padStart(2, "0")}
            </button>
          ))}
          <span className="work-selector-rule" aria-hidden="true" />
          <button
            type="button"
            className="work-selector-step"
            onClick={() => onJump(active - 1)}
            disabled={active <= 0}
            aria-label="Previous project"
          >
            Prev
          </button>
          <button
            type="button"
            className="work-selector-step"
            onClick={() => onJump(active + 1)}
            disabled={active >= projects.length - 1}
            aria-label="Next project"
          >
            Next
          </button>
        </nav>
      </div>
    </div>
  );
}

export function WorkShowcase() {
  const reduced = useMedia("(prefers-reduced-motion: reduce)", true);
  const desktop = useMedia("(min-width: 900px)", false);
  const [proofNames, setProofNames] = useState<string[] | null>(null);
  const [activeProject, setActiveProject] = useState(0);
  const timerRef = useRef(0);

  const jumpToProject = useCallback((index: number) => {
    const clamped = Math.max(0, Math.min(projects.length - 1, index));
    const spot = document.getElementById(`work-${projects[clamped].slug}`);
    if (!spot) return;
    setActiveProject(clamped);
    scrollPageTo(spot, "nav");
  }, []);

  const clearProof = useCallback((notifySkills = true) => {
    document.querySelectorAll<HTMLElement>(".work-spot[data-proof]").forEach((node) => {
      delete node.dataset.proof;
    });
    setProofNames(null);
    window.clearTimeout(timerRef.current);
    if (notifySkills) window.dispatchEvent(new CustomEvent("portfolio:proofclear"));
  }, []);

  useEffect(() => {
    if (reduced) return undefined;
    const plates = [...document.querySelectorAll<HTMLElement>(".work-spot-media")];
    if (plates.length === 0 || typeof IntersectionObserver !== "function") return undefined;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const plate = entry.target as HTMLElement;
          plate.dataset.plate = "in";
          io.unobserve(plate);
        }
      },
      { threshold: 0.2, rootMargin: "0px 0px -8% 0px" },
    );
    let inFrame = 0;
    const frame = requestAnimationFrame(() => {
      plates.forEach((plate) => {
        const box = plate.getBoundingClientRect();
        const onScreen = box.top < window.innerHeight * 0.96 && box.bottom > 0;
        plate.dataset.plate = "pending";
        if (onScreen) {
          inFrame = requestAnimationFrame(() => {
            plate.dataset.plate = "in";
          });
        } else {
          io.observe(plate);
        }
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      if (inFrame) cancelAnimationFrame(inFrame);
      io.disconnect();
    };
  }, [reduced]);

  useEffect(() => {
    const onProof = (event: Event) => {
      const slugs = (event as CustomEvent<{ slugs?: string[] }>).detail?.slugs ?? [];
      if (slugs.length === 0) {
        clearProof(false);
        return;
      }
      document.querySelectorAll<HTMLElement>(".work-spot").forEach((node) => {
        node.dataset.proof = slugs.includes(node.dataset.project ?? "") ? "true" : "false";
      });
      setProofNames(
        slugs.flatMap((slug) => {
          const project = projects.find((item) => item.slug === slug);
          return project ? [project.name] : [];
        }),
      );
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => clearProof(true), 3500);
    };
    const onProofClear = () => clearProof(false);
    const onDocumentClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) return;
      if (
        target.closest('.work-spot[data-proof="true"]') ||
        target.closest(".skill-spec-button") ||
        target.closest(".work-proof-clear")
      ) return;
      if (document.querySelector('.work-spot[data-proof="true"]')) clearProof(true);
    };
    window.addEventListener("portfolio:proof", onProof);
    window.addEventListener("portfolio:proofclear", onProofClear);
    document.addEventListener("click", onDocumentClick);
    return () => {
      window.removeEventListener("portfolio:proof", onProof);
      window.removeEventListener("portfolio:proofclear", onProofClear);
      document.removeEventListener("click", onDocumentClick);
      window.clearTimeout(timerRef.current);
    };
  }, [clearProof]);

  return (
    <div className="work-showcase">
      <div className="wrap">
        <WorkMast
          proofNames={proofNames}
          onClear={() => clearProof(true)}
          active={activeProject}
          onJump={jumpToProject}
        />
        <div className="work-spots">
          {projects.map((project) => (
            <article
              className="work-spot"
              key={project.slug}
              id={`work-${project.slug}`}
              data-project={project.slug}
            >
              <div className="work-spot-frame">
                <span className="work-bracket work-bracket-tl" aria-hidden="true" />
                <span className="work-bracket work-bracket-tr" aria-hidden="true" />
                <span className="work-bracket work-bracket-bl" aria-hidden="true" />
                <span className="work-bracket work-bracket-br" aria-hidden="true" />
                <div className="work-spot-media">
                  {project.slug === VISION ? (
                    <VisionGuardStage layout={desktop ? "desktop" : "mobile"} reducedMotion={reduced} />
                  ) : (
                    <WorkFilm project={project} reduced={reduced} />
                  )}
                </div>
              </div>
              <div className="work-spot-copy">
                <span className="work-spot-numeral" aria-hidden="true">{project.numeral}</span>
                <ProjectCopy project={project} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
