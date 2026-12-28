"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import "@/styles/work-scenes.css";

const REST = "rotateX(7deg) rotateY(-9deg)";

type Props = {
  slug: string;
  name: string;
  active: boolean;
  armed?: boolean;
};

export function ProjectShowcaseStage({ slug, name, active, armed = active }: Props) {
  const rigRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const playing = active && inView && !tabHidden && !reducedMotion;

  useEffect(() => {
    const work = document.getElementById("work");
    if (!work) {
      const frame = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? false),
      { threshold: 0.2 },
    );
    observer.observe(work);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const syncVisibility = () => setTabHidden(document.hidden);
    const frame = window.requestAnimationFrame(syncVisibility);
    document.addEventListener("visibilitychange", syncVisibility);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(motion.matches);
    const motionFrame = window.requestAnimationFrame(syncMotion);
    motion.addEventListener("change", syncMotion);
    return () => {
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(motionFrame);
      document.removeEventListener("visibilitychange", syncVisibility);
      motion.removeEventListener("change", syncMotion);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !armed) return;
    if (playing) {
      const promise = video.play();
      if (promise) promise.catch(() => {});
    } else {
      video.pause();
    }
  }, [playing, armed]);

  useEffect(() => {
    const rig = rigRef.current;
    const host = rig?.closest<HTMLElement>(".work-film-media");
    if (!rig) return;
    rig.style.transform = "";
    if (!host || !active || reducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let frame = 0;
    let px = 0;
    let py = 0;

    const paint = () => {
      frame = 0;
      const rx = 7 - py * 3.5;
      const ry = -9 + px * 4.5;
      rig.style.transition = "none";
      rig.style.transform = `rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg)`;
    };

    const onMove = (event: PointerEvent) => {
      const box = host.getBoundingClientRect();
      if (box.width < 1 || box.height < 1) return;
      px = ((event.clientX - box.left) / box.width) * 2 - 1;
      py = ((event.clientY - box.top) / box.height) * 2 - 1;
      if (!frame) frame = window.requestAnimationFrame(paint);
    };

    const onLeave = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      rig.style.transition = "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)";
      rig.style.transform = REST;
    };

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      rig.style.transform = "";
      rig.style.transition = "";
    };
  }, [active, reducedMotion]);

  const posterSrc = `/projects/films/${slug}-poster.webp`;

  return (
    <figure className="project-stage" data-playing={playing ? "true" : "false"} data-slug={slug} aria-label={name}>
      <div className="project-stage-scene">
        <div ref={rigRef} className="project-stage-rig">
          <div className="project-stage-bezel">
            {armed ? (
              reducedMotion ? (
                <Image
                  className="stage-film-poster"
                  src={posterSrc}
                  alt={`${name} product showcase`}
                  fill
                  sizes="(max-width: 899px) 90vw, 560px"
                  priority={slug === "career-copilot"}
                  unoptimized
                  draggable={false}
                />
              ) : (
                <video
                  ref={videoRef}
                  className="stage-film-video"
                  autoPlay={playing}
                  loop
                  muted
                  playsInline
                  preload={slug === "career-copilot" ? "auto" : "metadata"}
                  poster={posterSrc}
                  aria-hidden="true"
                >
                  <source src={`/projects/films/${slug}.webm`} type="video/webm" />
                  <source src={`/projects/films/${slug}.mp4`} type="video/mp4" />
                </video>
              )
            ) : null}
          </div>
        </div>
      </div>
    </figure>
  );
}
