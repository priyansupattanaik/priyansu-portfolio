"use client";

import { useEffect, useRef } from "react";

type Props = {
  src: string;
  title: string;
  play: string;
  pause: string;
  tone?: string;
};

export function MotionCover({ src, title, play, pause, tone = "" }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const frame = frameRef.current;
    if (!box || !frame) return;
    const send = () => {
      const on = !document.hidden && box.dataset.visible === "true";
      frame.contentWindow?.postMessage(on ? play : pause, "*");
    };
    const watcher = new MutationObserver(send);
    watcher.observe(box, { attributes: true, attributeFilter: ["data-visible"] });
    document.addEventListener("visibilitychange", send);
    frame.addEventListener("load", send);
    return () => {
      watcher.disconnect();
      document.removeEventListener("visibilitychange", send);
      frame.removeEventListener("load", send);
    };
  }, [play, pause]);

  return (
    <div className={`cover-frame cover-motion ${tone}`.trim()} data-cover="" ref={boxRef}>
      <iframe
        ref={frameRef}
        className="cover-motion-frame"
        src={src}
        title={title}
        loading="lazy"
        tabIndex={-1}
      />
    </div>
  );
}
