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
      const rect = box.getBoundingClientRect();
      const on = !document.hidden && rect.bottom > 0 && rect.top < window.innerHeight;
      frame.contentWindow?.postMessage(on ? play : pause, "*");
    };
    const io = new IntersectionObserver(send);
    io.observe(box);
    document.addEventListener("visibilitychange", send);
    frame.addEventListener("load", send);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", send);
      frame.removeEventListener("load", send);
    };
  }, [play, pause]);

  return (
    <div className={`cover-frame cover-motion ${tone}`.trim()} ref={boxRef}>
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
