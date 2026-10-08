import { useEffect, useRef, useState } from "react";
import contributions from "../../data/contributions.json";
import { allowedHref } from "../../lib/links";
import { PROFILE } from "../../data/content";
import Panel from "../layout/Panel";
import Tooltip from "../ui/Tooltip";

type Day = { date: string; count: number; level: number };

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function build(days: Day[]) {
  const sorted = [...days].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length === 0) return { columns: [] as (Day | null)[][], labels: [] as string[] };
  const first = new Date(`${sorted[0].date}T00:00:00Z`);
  const cells: (Day | null)[] = [...Array.from({ length: first.getUTCDay() }, () => null as null), ...sorted];
  const columns: (Day | null)[][] = [];
  for (let index = 0; index < cells.length; index += 7) {
    const column = cells.slice(index, index + 7);
    while (column.length < 7) column.push(null);
    columns.push(column);
  }
  let lastMonth = -1;
  const labels = columns.map((column) => {
    for (const day of column) {
      if (!day) continue;
      const date = new Date(`${day.date}T00:00:00Z`);
      if (date.getUTCDate() <= 7 && date.getUTCMonth() !== lastMonth) {
        lastMonth = date.getUTCMonth();
        return MONTHS[lastMonth];
      }
    }
    return "";
  });
  return { columns, labels };
}

function tipText(day: Day) {
  const date = new Date(`${day.date}T00:00:00Z`);
  const label = `${WEEKDAYS[date.getUTCDay()]} ${MONTHS[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
  return `${day.count} contributions on ${label}`;
}

export default function GitHubActivity() {
  const days = contributions.days as Day[];
  const total = contributions.total;
  const scroller = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [done, setDone] = useState(false);
  const [tip, setTip] = useState<{ text: string; x: number; y: number } | null>(null);
  const github = allowedHref(PROFILE.socials.github);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let timer = 0;
    let io: IntersectionObserver | undefined;
    const start = () => {
      io?.disconnect();
      window.clearTimeout(timer);
      setOn(true);
      window.setTimeout(() => setDone(true), 1500);
    };
    const rect = el.getBoundingClientRect();
    const view = window.innerHeight || 1;
    const shown = Math.min(rect.bottom, view) - Math.max(rect.top, 0);
    if (rect.height <= 0 || shown / rect.height >= 0.25) start();
    else {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) start();
        },
        { threshold: 0.25 },
      );
      io.observe(el);
      timer = window.setTimeout(start, 1500);
    }
    return () => {
      io?.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  if (!days.length) return null;
  const { columns, labels } = build(days);

  return (
    <Panel id="github" title="GitHub" hold={480}>
      <div ref={root} className={done ? "gh gh-on gh-done" : on ? "gh gh-on" : "gh"}>
        <div className="gh-layout">
          <div className="gh-days t-meta" aria-hidden="true">
            <span />
            <span>Mon</span>
            <span />
            <span>Wed</span>
            <span />
            <span>Fri</span>
            <span />
          </div>
          <div className="gh-scroll" ref={scroller}>
            <div className="gh-months t-meta">
              {labels.map((label, index) => (
                <span key={`${label}-${index}`}>{label}</span>
              ))}
            </div>
            <div className="gh-cols">
              {columns.map((column, index) => (
                <div key={column.find((day) => day)?.date ?? `pad-${index}`} className="gh-col" style={{ ["--c" as string]: index }}>
                  {column.map((day, cell) =>
                    day ? (
                      <button
                        key={day.date}
                        type="button"
                        className="gh-cell"
                        data-level={day.level}
                        style={{ borderRadius: 2 }}
                        aria-label={tipText(day)}
                        onMouseEnter={(event) => {
                          const rect = event.currentTarget.getBoundingClientRect();
                          setTip({ text: tipText(day), x: rect.left + rect.width / 2, y: rect.top });
                        }}
                        onMouseLeave={() => setTip(null)}
                        onFocus={(event) => {
                          const rect = event.currentTarget.getBoundingClientRect();
                          setTip({ text: tipText(day), x: rect.left + rect.width / 2, y: rect.top });
                        }}
                        onBlur={() => setTip(null)}
                      />
                    ) : (
                      <span key={`empty-${index}-${cell}`} className="gh-cell" />
                    ),
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="gh-foot">
          <p className="t-small">
            {total.toLocaleString("en-US")} contributions in the last year · Source:{" "}
            {github ? (
              <a href={github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            ) : (
              "GitHub"
            )}
          </p>
          <div className="gh-legend" aria-hidden="true">
            <span className="t-meta">Less</span>
            {[0, 1, 2, 3, 4].map((level) => (
              <span key={level} className="gh-cell" data-level={level} style={{ borderRadius: 2 }} />
            ))}
            <span className="t-meta">More</span>
          </div>
        </div>
      </div>
      {tip ? <Tooltip text={tip.text} x={tip.x} y={tip.y} /> : null}
    </Panel>
  );
}
