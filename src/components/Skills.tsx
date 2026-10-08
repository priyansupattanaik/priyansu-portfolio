import { useEffect, useRef } from 'react';
import type { IconType } from 'react-icons';
import {
  SiCrewai, SiFastapi, SiGithubactions, SiLangchain, SiNvidia, SiOpencv, SiPostgresql,
  SiPython, SiSqlite, SiTailwindcss, SiTypescript, SiYolo,
} from 'react-icons/si';
import { FaAws, FaDocker, FaGitAlt, FaLinux, FaNodeJs, FaReact } from 'react-icons/fa';
import { RiSupabaseFill } from 'react-icons/ri';
import { LuCrosshair, LuDatabase, LuMessageSquareText, LuNetwork, LuSparkles } from 'react-icons/lu';
import SectionTitle from './SectionTitle';
import { SKILL_ROWS } from '../data/content';
import './Skills.css';

const SKILL_ICONS: Record<string, { Icon: IconType; color: string }> = {
  LangChain: { Icon: SiLangchain, color: '#ffffff' },
  CrewAI: { Icon: SiCrewai, color: '#FF5A50' },
  Chroma: { Icon: LuDatabase, color: '#ffffff' },
  embeddings: { Icon: LuNetwork, color: '#ffffff' },
  'Groq / NVIDIA / OpenRouter APIs': { Icon: SiNvidia, color: '#76B900' },
  'prompt engineering': { Icon: LuMessageSquareText, color: '#ffffff' },
  YOLO11: { Icon: SiYolo, color: '#ffffff' },
  'BoT-SORT': { Icon: LuCrosshair, color: '#ffffff' },
  OpenCV: { Icon: SiOpencv, color: '#5C3EE8' },
  Python: { Icon: SiPython, color: '#3776AB' },
  FastAPI: { Icon: SiFastapi, color: '#009688' },
  'Node.js': { Icon: FaNodeJs, color: '#68a063' },
  PostgreSQL: { Icon: SiPostgresql, color: '#4169E1' },
  Supabase: { Icon: RiSupabaseFill, color: '#01ec64' },
  SQLite: { Icon: SiSqlite, color: '#0f80cc' },
  React: { Icon: FaReact, color: '#61dafb' },
  TypeScript: { Icon: SiTypescript, color: '#3178c6' },
  'Tailwind CSS': { Icon: SiTailwindcss, color: '#06B6D4' },
  Git: { Icon: FaGitAlt, color: '#f34f29' },
  Docker: { Icon: FaDocker, color: '#2496ed' },
  AWS: { Icon: FaAws, color: '#FF9900' },
  Linux: { Icon: FaLinux, color: '#ffffff' },
  'GitHub Actions': { Icon: SiGithubactions, color: '#2088FF' },
};
const FALLBACK = { Icon: LuSparkles, color: '#ffffff' };

const SPEED_TOP = 29.33; // px per second, leftwards
const SPEED_BOTTOM = 26.44; // px per second, rightwards

function MarqueeRow({ items, reverse, speed }: { items: string[]; reverse: boolean; speed: number }) {
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const apply = () => {
      const oneCopy = track.scrollWidth / 3;
      if (oneCopy > 0) track.style.animationDuration = `${oneCopy / speed}s`;
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(track);
    return () => ro.disconnect();
  }, [speed, items]);

  const tripled = [...items, ...items, ...items];
  return (
    <div className="marquee-container">
      <div ref={trackRef} className={reverse ? 'marquee reverse' : 'marquee'}>
        {tripled.map((name, i) => {
          const { Icon, color } = SKILL_ICONS[name] ?? FALLBACK;
          return (
            <div className="skill-pill" key={`${name}-${i}`} aria-hidden={i >= items.length ? true : undefined}>
              <span className="skill-icon">
                <Icon color={color} />
              </span>
              <span className="skill-name">{name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function Skills() {
  return (
    <section className="skill-section">
      <SectionTitle>My Skills</SectionTitle>
      <MarqueeRow items={SKILL_ROWS.top} reverse={false} speed={SPEED_TOP} />
      <MarqueeRow items={SKILL_ROWS.bottom} reverse speed={SPEED_BOTTOM} />
    </section>
  );
}
