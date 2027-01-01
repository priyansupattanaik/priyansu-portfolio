"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { getBlurDataURL } from "@/content/blurhash";
import "@/styles/work-scenes.css";

const MOTION_STUDIES = new Set(["career-copilot", "prompt-lab", "stockwise"]);

type Props = {
  slug: string;
  name: string;
  active: boolean;
  armed?: boolean;
};

export function ProjectShowcaseStage({ slug, name, active, armed = active }: Props) {
  const motionStudy = MOTION_STUDIES.has(slug);
  const stageRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inView, setInView] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const [videoFailed, setVideoFailed] = useState(false);
  const [format, setFormat] = useState<"webm" | "mp4">("webm");
  const [motionOptIn, setMotionOptIn] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const showPoster = (reducedMotion && !motionOptIn) || videoFailed;
  const playing = active && inView && !tabHidden && !showPoster && !userPaused;
  const revision = motionStudy || slug === "aegisnode" ? "?v=8" : "";

  useEffect(() => {
    const syncFullscreen = () => setFullscreen(document.fullscreenElement === stageRef.current);
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement === stageRef.current) await document.exitFullscreen();
      else if (stageRef.current?.requestFullscreen) await stageRef.current.requestFullscreen();
    } catch {
      // Fullscreen can be denied by the browser or an embedding page.
    }
  };

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) {
      const frame = window.requestAnimationFrame(() => setInView(true));
      return () => window.cancelAnimationFrame(frame);
    }
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? false),
      { threshold: 0.1 },
    );
    observer.observe(stage);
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
      if (promise) promise.catch((error: DOMException) => {
        if (error.name === "NotAllowedError") setUserPaused(true);
      });
    } else {
      video.pause();
    }
  }, [playing, armed, format]);

  const posterSrc = `/projects/films/${slug}-poster.webp${revision}`;
  const posterBlur = getBlurDataURL(posterSrc);
  const toggleMotion = () => {
    if (playing) {
      setUserPaused(true);
    } else {
      setMotionOptIn(true);
      setUserPaused(false);
    }
  };

  return (
    <figure ref={stageRef} className="project-stage" data-playing={playing ? "true" : "false"} data-slug={slug}
      data-motion-study={motionStudy ? "true" : undefined} aria-label={name}>
      <div className="project-stage-scene">
        <div className="project-stage-rig">
          <div className="project-stage-bezel">
            {armed ? (
              showPoster ? (
                <Image
                  className="stage-film-poster"
                  src={posterSrc}
                  alt={`${name} product showcase`}
                  fill
                  sizes="(max-width: 899px) 90vw, 560px"
                  placeholder={posterBlur ? "blur" : undefined}
                  blurDataURL={posterBlur}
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
                  src={`/projects/films/${slug}.${format}${revision}`}
                  onError={() => {
                    if (format === "webm") setFormat("mp4");
                    else setVideoFailed(true);
                  }}
                  aria-hidden="true"
                />
              )
            ) : (
              <Image
                className="stage-film-poster"
                src={posterSrc}
                alt=""
                fill
                sizes="(max-width: 899px) 90vw, 560px"
                placeholder={posterBlur ? "blur" : undefined}
                blurDataURL={posterBlur}
                draggable={false}
              />
            )}
          </div>
        </div>
      </div>
      {active && armed && (
        <div className="stage-controls">
          <span className="stage-controls-label">Preview</span>
          <button type="button" className="stage-fullscreen-toggle" onClick={toggleFullscreen}
            aria-label={fullscreen ? "Exit fullscreen" : `View ${name} fullscreen`}
            title={fullscreen ? "Exit fullscreen" : "Fullscreen"}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              {fullscreen ? <path d="M7 2v5H2m11-5v5h5M2 13h5v5m11-5h-5v5" /> :
                <path d="M7 3H3v4m10-4h4v4M3 13v4h4m10-4v4h-4" />}
            </svg>
          </button>
          {!videoFailed && (
            <button type="button" className="stage-motion-toggle" onClick={toggleMotion}
              aria-label={playing ? `Pause ${name} motion` : `Play ${name} motion`}
              title={playing ? "Pause motion" : "Play motion"}>
              {playing ? (
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h3v10H4zm5 0h3v10H9z" /></svg>
              ) : (
                <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 3l8 5-8 5z" /></svg>
              )}
            </button>
          )}
        </div>
      )}
    </figure>
  );
}
