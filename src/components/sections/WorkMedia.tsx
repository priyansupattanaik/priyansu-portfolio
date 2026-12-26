"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Project } from "@/content/projects";
import { AegisNodeFilm } from "@/components/covers/AegisNodeFilm";
import { CopilotFilm } from "@/components/covers/CopilotFilm";
import { JobMapperFilm } from "@/components/covers/JobMapperFilm";
import { ProjectWorkflow } from "./ProjectWorkflow";

function useLowEndDevice() {
  const [lowEnd] = useState(() => {
    if (typeof window === "undefined") return false;
    const cores = navigator.hardwareConcurrency ?? 8;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
    return cores <= 4 || mem <= 4 || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  return lowEnd;
}

const motion = {
  vision: {
    src: "/projects/vision-guard-motion.html",
    title:
      "Vision Guard motion graphic. Footage is split into frames, a plain-language description finds the matching frames, and the graphic loops.",
    play: "vg-play",
    pause: "vg-pause",
    tone: "",
  },
  prompt: {
    src: "/projects/prompt-lab-motion.html",
    title:
      "Prompt LAB reads the open project, flags vague prompts, estimates wasted tokens, and rewrites prompts against real files and symbols, with fallback across OpenRouter, Groq, and NVIDIA.",
    play: "pl-play",
    pause: "pl-pause",
    tone: "cover-motion-lab",
  },
} as const;

function MotionPane({
  src,
  title,
  play,
  pause,
  tone,
  active,
  armed,
  projectName,
  still,
}: {
  src: string;
  title: string;
  play: string;
  pause: string;
  tone: string;
  active: boolean;
  armed: boolean;
  projectName: string;
  still: "prompt" | "vision";
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [inView, setInView] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const lowEnd = useLowEndDevice();

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !armed || typeof IntersectionObserver !== "function") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setInView(entry.isIntersecting);
      },
      { rootMargin: "150px", threshold: 0.05 },
    );
    io.observe(host);
    return () => io.disconnect();
  }, [armed]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !armed || !inView || lowEnd) return;
    const send = () => {
      const shouldPlay = active && !document.hidden;
      frame.contentWindow?.postMessage(shouldPlay ? play : pause, "*");
    };
    frame.addEventListener("load", send);
    document.addEventListener("visibilitychange", send);
    send();
    return () => {
      frame.removeEventListener("load", send);
      document.removeEventListener("visibilitychange", send);
      frame.contentWindow?.postMessage(pause, "*");
    };
  }, [active, armed, inView, lowEnd, pause, play]);

  const stillSrc = still === "vision" ? "/projects/vision-guard-still.webp" : "/projects/prompt-lab-still.webp";
  if (lowEnd) {
    return (
      <div className={`work-motion cover-motion cover-static ${tone}`.trim()} role="img" aria-label={title}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="cover-still" src={stillSrc} alt="" aria-hidden="true" decoding="sync" loading="eager" fetchPriority="high" />
        <span className="cover-static-label">{projectName}</span>
      </div>
    );
  }

  return (
    <div ref={hostRef} className={`work-motion cover-motion ${tone}`.trim()}>
      {/* The opaque still stays mounted behind the iframe at all times so a
          panel switch or iframe load never flashes the black night surface. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cover-still" src={stillSrc} alt="" aria-hidden="true" decoding="sync" loading="eager" fetchPriority="high" />
      {armed && inView ? (
        <iframe
          ref={frameRef}
          className="cover-motion-frame"
          src={src}
          title={title}
          data-loaded={loaded ? "true" : "false"}
          onLoad={() => {
            requestAnimationFrame(() => {
              requestAnimationFrame(() => setLoaded(true));
            });
          }}
          tabIndex={-1}
          sandbox="allow-scripts"
        />
      ) : null}
    </div>
  );
}

export function WorkMedia({
  project,
  active,
  armed,
}: {
  project: Project;
  active: boolean;
  armed: boolean;
}) {
  const lowEnd = useLowEndDevice();

  if (project.slug === "aegisnode" && armed && !lowEnd) {
    return (
      <div className="work-film-wrap">
        <AegisNodeFilm active={active} />
      </div>
    );
  }

  if (project.slug === "job-mapper") {
    return (
      <div className="work-film-wrap">
        <JobMapperFilm active={active} />
      </div>
    );
  }

  if (project.preview) {
    return (
      <Image
        className="work-shot"
        src={project.preview}
        alt={`${project.name} preview`}
        width={1440}
        height={640}
        sizes="(min-width: 1024px) 58vw, 100vw"
        loading={project.numeral === "01" ? "eager" : "lazy"}
      />
    );
  }

  if (typeof project.cover !== "string") {
    return armed ? <ProjectWorkflow project={project} steps={project.cover} active={active} /> : null;
  }

  if (project.cover === "copilot") {
    if (armed && !lowEnd) {
      return (
        <div className="work-film-wrap">
          <CopilotFilm active={active} />
        </div>
      );
    }
    return (
      <Image
        className="work-shot"
        src="/projects/career-copilot.webp"
        alt="Career Copilot landing page"
        width={1440}
        height={640}
        sizes="(min-width: 1024px) 58vw, 100vw"
        loading={project.numeral === "01" ? "eager" : "lazy"}
      />
    );
  }

  const clip = motion[project.cover];
  return (
    <MotionPane
      src={clip.src}
      title={clip.title}
      play={clip.play}
      pause={clip.pause}
      tone={clip.tone}
      active={active}
      armed={armed}
      projectName={project.name}
      still={project.cover}
    />
  );
}
