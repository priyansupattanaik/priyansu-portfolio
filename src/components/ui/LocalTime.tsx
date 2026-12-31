"use client";

import { useEffect, useState } from "react";

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Quiet live clock for Bhubaneswar (IST). Hydrates on the client, ticks once per minute. */
export function LocalTime() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const now = new Date();
      setTime(formatter.format(now));
      timer = window.setTimeout(tick, (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 40);
    };
    tick();
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <span className="footer-clock" aria-label={`Local time in Bhubaneswar${time ? `, ${time} India Standard Time` : ""}`}>
      <span className="footer-clock-sep" aria-hidden="true">·</span>
      <span>Bhubaneswar</span>
      <time className="footer-clock-time" dateTime={time ? `${time}+05:30` : undefined}>{time ?? "--:--"}</time>
      <span aria-hidden="true">IST</span>
    </span>
  );
}
