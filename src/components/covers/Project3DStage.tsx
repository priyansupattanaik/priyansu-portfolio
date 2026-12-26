"use client";

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent as ReactPointerEvent,
} from "react";

const HUD_LABELS: Record<string, string> = {
  "career-copilot": "01 · RESUME → ATS 92% → INTERVIEW",
  "vision-guard-ai": "02 · YOLO11 → EVENT GRAPH",
  aegisnode: "03 · PRE-FETCH → 219K OSV",
  "prompt-lab": "04 · REPO SYMBOLS → REWRITE",
  stockwise: "05 · QUANT RISK → AI QUERY",
};

function subscribeReducedMotion(cb: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function getReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function subscribeHidden(cb: () => void): () => void {
  if (typeof document === "undefined") return () => {};
  document.addEventListener("visibilitychange", cb);
  return () => document.removeEventListener("visibilitychange", cb);
}

function getHidden(): boolean {
  if (typeof document === "undefined") return false;
  return document.hidden;
}

export function Project3DStage({
  slug,
  name,
  active,
  armed,
  hud,
}: {
  slug: string;
  name: string;
  active: boolean;
  armed: boolean;
  hud?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const rafRef = useRef<number>(0);
  const [inView, setInView] = useState(true);

  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotion,
    () => false,
  );
  const tabHidden = useSyncExternalStore(subscribeHidden, getHidden, () => false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || typeof IntersectionObserver !== "function") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin: "150px", threshold: 0.05 },
    );
    io.observe(host);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reducedMotion) return;
    const shouldPlay = active && inView && !tabHidden;
    if (shouldPlay) {
      const promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(() => {
          // Ignore autoplay interruption when switching slides rapidly.
        });
      }
    } else {
      video.pause();
    }
  }, [active, inView, tabHidden, reducedMotion]);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (
      reducedMotion ||
      !active ||
      event.pointerType !== "mouse" ||
      typeof window === "undefined" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    const host = hostRef.current;
    const tilt = tiltRef.current;
    if (!host || !tilt) return;

    const rect = host.getBoundingClientRect();
    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
    const rotY = Math.max(-2.8, Math.min(2.8, nx * 2.8));
    const rotX = Math.max(-2.2, Math.min(2.2, -ny * 2.2));

    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      tilt.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(1.015)`;
    });
  };

  const handlePointerLeave = () => {
    if (rafRef.current) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    if (tiltRef.current) {
      tiltRef.current.style.transform = "";
    }
  };

  const posterSrc = `/projects/3d/${slug}-poster.webp`;
  const hudText = hud ?? HUD_LABELS[slug];

  return (
    <div
      ref={hostRef}
      className="project-3d-stage"
      data-active={active ? "true" : "false"}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div ref={tiltRef} className="project-3d-tilt">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="project-3d-poster"
          src={posterSrc}
          alt={`${name} 3D architecture preview`}
          width={1280}
          height={800}
          decoding="sync"
          loading="eager"
          fetchPriority={active ? "high" : "auto"}
        />
        {!reducedMotion ? (
          <video
            ref={videoRef}
            className="project-3d-video"
            autoPlay={active}
            loop
            muted
            playsInline
            preload={armed || active ? "metadata" : "none"}
            poster={posterSrc}
            aria-label={`${name} 3D motion loop`}
          >
            <source src={`/projects/3d/${slug}.webm`} type="video/webm" />
            <source src={`/projects/3d/${slug}.mp4`} type="video/mp4" />
          </video>
        ) : null}
      </div>
      {hudText ? (
        <span className="project-3d-hud" aria-hidden="true">
          {hudText}
        </span>
      ) : null}
    </div>
  );
}
