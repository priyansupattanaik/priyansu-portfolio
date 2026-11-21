"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import type { Project } from "@/content/projects";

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
      "Prompt LAB motion graphic. A vague request is rewritten with the details from the project, then sent on, and the graphic loops.",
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
}: {
  src: string;
  title: string;
  play: string;
  pause: string;
  tone: string;
  active: boolean;
  armed: boolean;
}) {
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !armed) return;
    const send = () => {
      frame.contentWindow?.postMessage(active && !document.hidden ? play : pause, "*");
    };
    frame.addEventListener("load", send);
    document.addEventListener("visibilitychange", send);
    send();
    return () => {
      frame.removeEventListener("load", send);
      document.removeEventListener("visibilitychange", send);
      frame.contentWindow?.postMessage(pause, "*");
    };
  }, [active, armed, pause, play]);

  if (!armed) return null;

  return (
    <iframe
      ref={frameRef}
      className={`work-motion cover-motion ${tone}`.trim()}
      src={src}
      title={title}
      loading="lazy"
      tabIndex={-1}
    />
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
  if (project.cover === "copilot") {
    return (
      <Image
        className="work-shot"
        src="/projects/career-copilot.png"
        alt="Career Copilot landing page"
        width={1440}
        height={640}
        priority
        sizes="(min-width: 1024px) 58vw, 100vw"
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
    />
  );
}
