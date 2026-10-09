import { cloneElement, useEffect, useMemo, useState, type MouseEvent } from 'react';
import { ActivityCalendar, type Activity } from 'react-activity-calendar';
import { FaFire, FaGithub } from 'react-icons/fa';
import ShootingStars from './ui/shooting-stars';
import fallback from '../data/contributions.json';
import { HERO } from '../data/content';
import './Header.css';

const THEME = ['#1f242c', '#1e3a5f', '#1d5a8c', '#38bdf8', '#7dd3fc'];
const DATE_FMT = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

type Tip = { x: number; y: number; text: string } | null;

const lastYear = (days: Activity[]): Activity[] => days.slice(-365);
const toActivities = (days: { date: string; count: number; level: number }[]): Activity[] =>
  days.map(({ date, count, level }) => ({ date, count, level }));

function computeStats(days: Activity[]) {
  let total = 0;
  let longest = 0;
  let tempStreak = 0;

  for (let i = 0; i < days.length; i++) {
    total += days[i].count;
    if (days[i].count > 0) {
      tempStreak++;
      if (tempStreak > longest) longest = tempStreak;
    } else {
      tempStreak = 0;
    }
  }

  let current = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].count > 0) {
      current++;
    } else {
      if (i === days.length - 1) continue;
      break;
    }
  }

  return { total, longest, current };
}

export default function Header() {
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
        // keep fallback
      });
    return () => ctrl.abort();
  }, []);

  useEffect(() => {
    const hide = () => setTip(null);
    window.addEventListener('scroll', hide, { passive: true });
    return () => window.removeEventListener('scroll', hide);
  }, []);

  const stats = useMemo(() => computeStats(data), [data]);

  return (
    <header className="portfolio-header" aria-label="Portfolio header and highlights">
      {/* 1. Above: GitHub streaks heatmap */}
      <div className="header-streaks-card">
        <div className="header-streaks-topbar">
          <div className="header-streaks-title-wrap">
            <FaGithub className="header-streaks-icon" aria-hidden="true" />
            <span className="header-streaks-title">GitHub Streaks &amp; Activity Heatmap</span>
          </div>
          <div className="header-streaks-stats">
            <span className="header-streak-badge">
              <FaFire aria-hidden="true" />
              <span>{stats.longest}d max streak</span>
            </span>
            <span>{stats.total.toLocaleString('en-US')} commits this year</span>
          </div>
        </div>

        <div className="header-streaks-heatmap">
          <ActivityCalendar
            data={data}
            colorScheme="dark"
            theme={{ light: THEME, dark: THEME }}
            blockSize={11}
            blockMargin={3}
            blockRadius={2}
            fontSize={12}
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
        </div>

        {tip && (
          <div className="header-streaks-tooltip" style={{ left: tip.x, top: tip.y }}>
            {tip.text}
          </div>
        )}
      </div>

      {/* 2. Middle: EasyUI Shooting Stars Component */}
      <div className="header-shooting-stars-card">
        <ShootingStars
          className="header-shooting-stars-canvas"
          background="#08090b"
          starCount={110}
          starColors={['#FFFFFF', '#E0F2FE', '#C7D2FE', '#FEF08A']}
          trailColor="#38BDF8"
          headColor="#FFFFFF"
          interval={1900}
          speed={[14, 22]}
          trailLength={[100, 190]}
          nebula={true}
          showEmbers={true}
          clickToSpawn={true}
          parallax={true}
        >
          <div className="header-shooting-stars-overlay">
            <div className="header-shooting-stars-pill">
              <span className="header-shooting-stars-sparkle" aria-hidden="true">✦</span>
              <span className="header-shooting-stars-label">Click anywhere to launch shooting stars</span>
            </div>
            <span className="header-shooting-stars-sublabel">Surajmaurya1 / easyui · shooting-stars</span>
          </div>
        </ShootingStars>
      </div>

      {/* 3. Below: In Sarvam style font */}
      <div className="header-sarvam-container">
        <div className="header-sarvam-badge">
          <span className="header-sarvam-dot" aria-hidden="true" />
          <span>Status · Immediate Availability</span>
        </div>
        <h2 className="header-sarvam-text">
          Open for <span className="header-sarvam-accent">full time</span> and <span className="header-sarvam-accent">free lance</span> work
        </h2>
        <p className="header-sarvam-sub">
          Full Stack Systems · AI Engineering · Distributed Architectures
        </p>
      </div>
    </header>
  );
}
