import { cloneElement, useEffect, useState, type MouseEvent } from 'react';
import { ActivityCalendar } from 'react-activity-calendar';
import type { Activity } from 'react-activity-calendar';
import fallback from '../data/contributions.json';
import { HERO } from '../data/content';
import './GitHubCalendar.css';

const THEME = ['#383838', '#606060', '#8C8C8C', '#BABABA', '#EBEBEB'];
const DATE_FMT = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

type Tip = { x: number; y: number; text: string } | null;

const lastYear = (days: Activity[]): Activity[] => days.slice(-365);
const toActivities = (days: { date: string; count: number; level: number }[]): Activity[] =>
  days.map(({ date, count, level }) => ({ date, count, level }));

export default function GitHubCalendar() {
  const [data, setData] = useState<Activity[]>(() => lastYear(toActivities(fallback.days)));
  const [tip, setTip] = useState<Tip>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(`https://github-contributions-api.jogruber.de/v4/${HERO.githubUser}?y=last`, { signal: ctrl.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((json: { contributions?: { date: string; count: number; level: number }[] }) => {
        if (Array.isArray(json.contributions) && json.contributions.length > 0) {
          setData(lastYear(toActivities(json.contributions)));
        }
      })
      .catch(() => {
        // keep the bundled contributions.json data
      });
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    const hide = () => setTip(null);
    window.addEventListener('scroll', hide, { passive: true });
    return () => window.removeEventListener('scroll', hide);
  }, []);

  return (
    <div className="calendar-container">
      <ActivityCalendar
        data={data}
        colorScheme="dark"
        theme={{ light: THEME, dark: THEME }}
        blockSize={12}
        blockMargin={4}
        blockRadius={2}
        fontSize={14}
        style={{ color: '#fff' }}
        labels={{ totalCount: '{{count}} contributions in the last year' }}
        renderBlock={(block, activity) =>
          cloneElement(block, {
            onMouseEnter: (e: MouseEvent<SVGRectElement>) => {
              const r = e.currentTarget.getBoundingClientRect();
              const noun = activity.count === 1 ? 'contribution' : 'contributions';
              setTip({
                x: r.left + r.width / 2,
                y: r.top - 6,
                text: `${activity.count} ${noun} on ${DATE_FMT.format(new Date(`${activity.date}T00:00:00Z`))}`,
              });
            },
            onMouseLeave: () => setTip(null),
          })
        }
      />
      {tip && (
        <div className="calendar-tooltip" style={{ left: tip.x, top: tip.y }}>
          {tip.text}
        </div>
      )}
    </div>
  );
}
