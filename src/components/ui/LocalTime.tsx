import { useEffect, useState } from "react";

function clock() {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
}

export default function LocalTime() {
  const [hhmm, setHhmm] = useState(clock);
  useEffect(() => {
    const id = window.setInterval(() => setHhmm(clock()), 1000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <>
      <time dateTime={hhmm}>{hhmm}</time>
      {" IST"}
      <span className="t-meta"> // UTC+5:30</span>
    </>
  );
}
