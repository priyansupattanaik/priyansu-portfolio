"use client";

import { useEffect, useRef } from "react";
import { useSyncExternalStore } from "react";
import type { Project } from "@/content/projects";
import { projects } from "@/content/projects";
import { GitHubMark } from "@/components/connect/glyphs";
import { SectionHeading } from "@/components/motion/SectionHeading";
import { Button } from "@/components/ui/Button";
import { ProjectLogo } from "./ProjectLogo";
import { VisionGuardStage } from "./VisionGuardStage";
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

  return (
    <video
      ref={ref}
      className="work-spot-video"
      autoPlay={!reduced}
      loop
      muted
      playsInline
      preload="auto"
      poster={posterUrl(project.slug)}
      aria-label={`${project.name} product film`}
    >
      <source src={`/projects/films/${project.slug}.webm${FILM_REV}`} type="video/webm" />
      <source src={`/projects/films/${project.slug}.mp4${FILM_REV}`} type="video/mp4" />
    </video>
  );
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
      <WorkActions project={project} />
    </>
  );
}

function WorkMast() {
  return (
    <div className="work-mast">
      <div className="work-mast-copy">
        <SectionHeading>Work</SectionHeading>
      </div>
      <span className="work-count">{String(projects.length).padStart(2, "0")} projects</span>
    </div>
  );
}

export function WorkShowcase() {
  const reduced = useMedia("(prefers-reduced-motion: reduce)", true);
  const desktop = useMedia("(min-width: 900px)", false);

  useEffect(() => {
    let timer = 0;
    const clearProof = () => {
      document.querySelectorAll<HTMLElement>(".work-spot[data-proof]").forEach((node) => {
        delete node.dataset.proof;
      });
    };
    const onProof = (event: Event) => {
      const slugs = (event as CustomEvent<{ slugs?: string[] }>).detail?.slugs ?? [];
      document.querySelectorAll<HTMLElement>(".work-spot").forEach((node) => {
        if (slugs.includes(node.dataset.project ?? "")) node.dataset.proof = "true";
        else delete node.dataset.proof;
      });
      window.clearTimeout(timer);
      timer = window.setTimeout(clearProof, 2400);
    };
    window.addEventListener("portfolio:proof", onProof);
    return () => {
      window.removeEventListener("portfolio:proof", onProof);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <div className="work-showcase">
      <div className="wrap">
        <WorkMast />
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
