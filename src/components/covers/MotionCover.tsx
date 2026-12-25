"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  src: string;
  title: string;
  play: string;
  pause: string;
  tone?: string;
  still: "prompt" | "vision";
};

export function MotionCover({ src, title, play, pause, tone = "", still }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [active, setActive] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setActive(true);
      },
      { rootMargin: "200px" },
    );
    io.observe(box);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const box = boxRef.current;
    const frame = frameRef.current;
    if (!box || !frame || !active) return;
    const send = () => {
      const on = !document.hidden && box.dataset.visible === "true";
      frame.contentWindow?.postMessage(on ? play : pause, "*");
    };
    const watcher = new MutationObserver(send);
    watcher.observe(box, { attributes: true, attributeFilter: ["data-visible"] });
    document.addEventListener("visibilitychange", send);
    frame.addEventListener("load", send);
    send();
    return () => {
      watcher.disconnect();
      document.removeEventListener("visibilitychange", send);
      frame.removeEventListener("load", send);
    };
  }, [active, play, pause]);

  const stillSrc = still === "vision" ? "/projects/vision-guard-still.webp" : "/projects/prompt-lab-still.webp";

  return (
    <div className={`cover-frame cover-motion ${tone}`.trim()} data-cover="" ref={boxRef}>
      <div className="browser-bar" aria-hidden="true">
        <span className="browser-dot" />
        <span className="browser-dot" />
        <span className="browser-dot" />
      </div>
      <div className="cover-viewport">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          className="cover-still"
          src={stillSrc}
          alt={title}
          decoding="sync"
          loading="eager"
        />
        {active ? (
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
    </div>
  );
}
