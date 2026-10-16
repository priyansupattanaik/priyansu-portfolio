"use client";

import { useEffect, useState } from "react";

export function useLocalTime(timeZone: string = "Asia/Kolkata") {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    function update() {
      try {
        const formatter = new Intl.DateTimeFormat("en-US", {
          timeZone,
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        });
        setTime(formatter.format(new Date()));
      } catch {
        setTime("");
      }
    }

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [timeZone]);

  return time;
}
