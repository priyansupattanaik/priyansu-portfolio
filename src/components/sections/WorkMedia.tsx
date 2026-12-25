"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import type { Project } from "@/content/projects";
import { ProjectWorkflow } from "./ProjectWorkflow";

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

function subscribeReducedMotion(onChange: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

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
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !armed || reduceMotion) return;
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
  }, [active, armed, reduceMotion, pause, play]);

  if (!armed) return null;
  if (reduceMotion) {
    return (
      <div className={`work-motion cover-motion cover-static ${tone}`.trim()} role="img" aria-label={title}>
        <div className="cover-still" data-cover-still={still} aria-hidden="true" />
        <span className="cover-static-label">{projectName}</span>
      </div>
    );
  }

  return (
    <div className={`work-motion cover-motion work-motion-surface ${tone}`.trim()}>
      <iframe
        ref={frameRef}
        className={`work-motion cover-motion work-motion-iframe ${loaded ? "is-loaded" : ""} ${tone}`.trim()}
        src={src}
        title={title}
        tabIndex={-1}
        loading="eager"
        sandbox="allow-scripts"
        onLoad={() => setLoaded(true)}
      />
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
