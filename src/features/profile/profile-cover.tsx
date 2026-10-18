'use client';

import { ArrowUpRight, Pause, Play } from 'lucide-react';

import { AppleIcon } from '@/components/icons/brand-icons';
import Image from 'next/image';
import { useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from 'react';

import { useMediaQuery } from '@/hooks/use-media-query';
import { cssVars } from '@/lib/utils';

const SHADER_IDLE_TIMEOUT_MS = 2000;
const WIDE_QUERY = '(min-width: 768px)';
const MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const TRACK = {
  title: 'Sunflower (Spider-Man: ...',
  fullTitle: 'Sunflower (Spider-Man: Into the Spider-Verse)',
  artist: 'Post Malone & Swae Lee',
  artwork: '/music/sunflower.jpg',
  previewUrl: '/music/sunflower-preview.m4a',
  appleMusicUrl:
    'https://music.apple.com/us/album/sunflower-spider-man-into-the-spider-verse/1445949265?i=1445949267',
} as const;

const CLOCK_TICKS = Array.from({ length: 60 }, (_, i) => {
  const angle = i * 6;
  const isHour = i % 5 === 0;
  const rad = ((angle - 90) * Math.PI) / 180;
  const rOuter = 44;
  const rInner = isHour ? 38 : 41;
  const x1 = +(50 + rOuter * Math.cos(rad)).toFixed(2);
  const y1 = +(50 + rOuter * Math.sin(rad)).toFixed(2);
  const x2 = +(50 + rInner * Math.cos(rad)).toFixed(2);
  const y2 = +(50 + rInner * Math.sin(rad)).toFixed(2);
  return { id: i, x1, y1, x2, y2, isHour };
});

type IdleHost = Window & {
  requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
  cancelIdleCallback?: (handle: number) => void;
};

function hasWebGL2(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return canvas.getContext('webgl2') !== null;
  } catch {
    return false;
  }
}

function isSaveDataEnabled(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return connection?.saveData === true;
}

function applyPointerCoords(
  el: HTMLElement | null,
  propX: string,
  propY: string,
  clientX: number,
  clientY: number
): void {
  if (!el) return;
  const rect = el.getBoundingClientRect();
  el.style.setProperty(propX, `${clientX - rect.left}px`);
  el.style.setProperty(propY, `${clientY - rect.top}px`);
}

function removePointerCoords(el: HTMLElement | null, propX: string, propY: string): void {
  if (!el) return;
  el.style.removeProperty(propX);
  el.style.removeProperty(propY);
}

function onCardPointerMove(event: React.PointerEvent<HTMLElement>): void {
  applyPointerCoords(event.currentTarget, '--card-x', '--card-y', event.clientX, event.clientY);
}

function onCardPointerLeave(event: React.PointerEvent<HTMLElement>): void {
  removePointerCoords(event.currentTarget, '--card-x', '--card-y');
}

type AngleTrack = {
  angle: number;
  turns: number;
};

function unwindAngle(track: AngleTrack | null, angle: number): AngleTrack {
  if (!track) return { angle, turns: 0 };
  let turns = track.turns;
  const delta = angle - track.angle;
  if (delta < -180) turns += 360;
  else if (delta > 180) turns -= 360;
  return { angle, turns };
}

function displayAngle(track: AngleTrack): number {
  return track.angle + track.turns;
}

function MusicWidget() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const togglePlay = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      void audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
    }
  };

  return (
    <div
      onPointerMove={onCardPointerMove}
      onPointerLeave={onCardPointerLeave}
      className="cover-card music-widget hero-enter group relative flex h-24 w-60 shrink-0 items-center gap-3 overflow-hidden rounded-xl border border-line bg-surface/85 p-2 backdrop-blur-md hover:border-border-strong hover:bg-surface-2"
      style={cssVars({ '--i': 0 })}
    >
      <div aria-hidden className="cover-card-spotlight pointer-events-none absolute inset-0 rounded-xl" />
      <div
        aria-hidden
        className="cover-sheen pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-foreground/5 to-transparent"
      />

      <Image
        src={TRACK.artwork}
        alt={TRACK.fullTitle}
        width={80}
        height={80}
        priority={false}
        className="music-artwork size-20 shrink-0 rounded-lg object-cover ring-1 ring-foreground/10 ring-inset"
      />

      <div className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-1">
        <div className="flex h-4 items-center justify-between gap-2">
          <a
            href={TRACK.appleMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group/apple inline-flex min-w-0 items-center gap-1.5 truncate font-mono text-caption leading-none uppercase tracking-wider text-subtle-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-accent"
            aria-label="Open Sunflower in Apple Music"
            title="Open in Apple Music"
          >
            <span className="truncate">Recently Played</span>
            <AppleIcon className="size-5 shrink-0" />
          </a>
        </div>

        <div className="min-w-0">
          <span className="block truncate font-medium text-caption text-foreground sm:text-meta" title={TRACK.fullTitle}>
            {TRACK.title}
          </span>
          <p className="truncate text-caption text-muted-foreground">{TRACK.artist}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            className="inline-flex h-6 items-center gap-1 rounded-full border border-border bg-surface-2 px-3 font-mono text-caption text-foreground transition-[color,background-color,border-color,transform] duration-(--duration-fast) ease-(--ease-out) hover:border-border-strong hover:bg-surface focus-visible:outline-2 focus-visible:outline-accent active:scale-(--scale-press)"
            aria-label={isPlaying ? 'Pause local Sunflower preview' : 'Play local Sunflower preview'}
          >
            <span className="relative size-3">
              <Play aria-hidden className={`icon-swap absolute inset-0 size-3 fill-current ${isPlaying ? 'icon-out' : 'icon-in'}`} />
              <Pause aria-hidden className={`icon-swap absolute inset-0 size-3 fill-current ${isPlaying ? 'icon-in' : 'icon-out'}`} />
            </span>
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          {isPlaying ? (
            <span
              className="flex h-3 items-end gap-1"
              aria-label="Audio equalizer playing"
              role="status"
            >
              <span className="music-bar w-0.5 rounded-full bg-accent" />
              <span className="music-bar w-0.5 rounded-full bg-accent" />
              <span className="music-bar w-0.5 rounded-full bg-accent" />
            </span>
          ) : null}
        </div>
      </div>

      <audio
        ref={audioRef}
        src={TRACK.previewUrl}
        preload="none"
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        aria-label="Sunflower audio preview"
      />
    </div>
  );
}

type HandSnapshot = {
  epoch: number;
  hour: number;
  minute: number;
  second: number;
  ready: boolean;
};

const SERVER_HANDS: HandSnapshot = { epoch: 0, hour: 305, minute: 63.5, second: 210, ready: false };

let handSnapshot: HandSnapshot = SERVER_HANDS;
let handTracks: { hour: AngleTrack | null; minute: AngleTrack | null; second: AngleTrack | null } = {
  hour: null,
  minute: null,
  second: null,
};
let handsReady = false;

function faceAngles(epoch: number): { hour: number; minute: number; second: number } {
  const now = new Date(epoch * 1000);
  const hours = now.getHours() % 12;
  const minutes = now.getMinutes();
  const seconds = now.getSeconds();
  return {
    hour: (hours + minutes / 60) * 30,
    minute: (minutes + seconds / 60) * 6,
    second: seconds * 6,
  };
}

function publishHands(epoch: number, ready: boolean): void {
  const angles = faceAngles(epoch);
  if (!handsReady) {
    handTracks = {
      hour: { angle: angles.hour, turns: 0 },
      minute: { angle: angles.minute, turns: 0 },
      second: { angle: angles.second, turns: 0 },
    };
    handsReady = ready;
    handSnapshot = { epoch, ...angles, ready };
    return;
  }

  const hour = unwindAngle(handTracks.hour, angles.hour);
  const minute = unwindAngle(handTracks.minute, angles.minute);
  const second = unwindAngle(handTracks.second, angles.second);
  handTracks = { hour, minute, second };
  handSnapshot = {
    epoch,
    hour: displayAngle(hour),
    minute: displayAngle(minute),
    second: displayAngle(second),
    ready: true,
  };
}

function subscribeToHands(callback: () => void): () => void {
  publishHands(Math.floor(Date.now() / 1000), false);
  const frame = window.requestAnimationFrame(() => {
    handsReady = true;
    handSnapshot = { ...handSnapshot, ready: true };
    callback();
  });
  const timer = window.setInterval(() => {
    publishHands(Math.floor(Date.now() / 1000), true);
    callback();
  }, 1000);
  return () => {
    window.cancelAnimationFrame(frame);
    window.clearInterval(timer);
  };
}

function getHands(): HandSnapshot {
  return handSnapshot;
}

function getServerHands(): HandSnapshot {
  return SERVER_HANDS;
}

function AnalogClock() {
  const hands = useSyncExternalStore(subscribeToHands, getHands, getServerHands);
  const isLive = hands.epoch > 0;
  const now = isLive ? new Date(hands.epoch * 1000) : null;

  return (
    <div
      data-hands={hands.ready ? 'ready' : undefined}
      onPointerMove={onCardPointerMove}
      onPointerLeave={onCardPointerLeave}
      className="cover-card clock-widget hero-enter group relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-surface/85 p-1 backdrop-blur-md hover:border-border-strong hover:bg-surface-2"
      style={cssVars({ '--i': 1 })}
      title={isLive && now ? now.toLocaleTimeString() : undefined}
      role="img"
      aria-label={
        isLive && now
          ? `Current time: ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
          : 'Current time clock'
      }
    >
      <div aria-hidden className="cover-card-spotlight pointer-events-none absolute inset-0 rounded-xl" />
      <svg viewBox="0 0 100 100" className="size-full select-none" aria-hidden>
        {CLOCK_TICKS.map((tick) => (
          <line
            key={tick.id}
            x1={tick.x1}
            y1={tick.y1}
            x2={tick.x2}
            y2={tick.y2}
            stroke="currentColor"
            strokeWidth={tick.isHour ? 1.6 : 0.8}
            className={tick.isHour ? 'text-foreground/85' : 'text-subtle-foreground/35'}
          />
        ))}

        <text
          x="50"
          y="23"
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-foreground font-mono text-[11px] font-medium"
        >
          12
        </text>
        <text
          x="77"
          y="50"
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-foreground font-mono text-[11px] font-medium"
        >
          3
        </text>
        <text
          x="50"
          y="77"
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-foreground font-mono text-[11px] font-medium"
        >
          6
        </text>
        <text
          x="23"
          y="50"
          textAnchor="middle"
          dominantBaseline="central"
          className="fill-foreground font-mono text-[11px] font-medium"
        >
          9
        </text>

        <g className="clock-hand" style={{ transform: `rotate(${hands.hour}deg)` }}>
          <rect x="48.2" y="27" width="3.6" height="25" rx="1.8" className="fill-foreground" />
          <rect x="49.2" y="31" width="1.6" height="12" rx="0.8" className="fill-surface" />
        </g>

        <g className="clock-hand" style={{ transform: `rotate(${hands.minute}deg)` }}>
          <rect x="48.5" y="17" width="3" height="35" rx="1.5" className="fill-foreground" />
          <rect x="49.2" y="21" width="1.6" height="18" rx="0.8" className="fill-surface" />
        </g>

        <line
          x1="50"
          y1="60"
          x2="50"
          y2="14"
          stroke="var(--accent)"
          strokeWidth="1.2"
          strokeLinecap="round"
          className="clock-hand"
          style={{ transform: `rotate(${hands.second}deg)` }}
        />
        <circle cx="50" cy="50" r="2.2" fill="var(--accent)" />
        <circle cx="50" cy="50" r="0.8" fill="var(--foreground)" />
      </svg>
    </div>
  );
}

export function ProfileCover() {
  const prefersReducedMotion = useMediaQuery(MOTION_QUERY);
  const isWide = useMediaQuery(WIDE_QUERY);
  const [Shader, setShader] = useState<ComponentType | null>(null);
  const coverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion || !isWide || isSaveDataEnabled() || !hasWebGL2()) return;

    let cancelled = false;
    function load(): void {
      void import('./profile-shader').then((mod) => {
        if (!cancelled) setShader(() => mod.ProfileShader);
      });
    }

    const host = window as IdleHost;
    const idleHandle = host.requestIdleCallback?.(load, { timeout: SHADER_IDLE_TIMEOUT_MS });
    const timeoutHandle = idleHandle === undefined ? window.setTimeout(load, SHADER_IDLE_TIMEOUT_MS) : undefined;

    return () => {
      cancelled = true;
      if (idleHandle !== undefined) host.cancelIdleCallback?.(idleHandle);
      if (timeoutHandle !== undefined) window.clearTimeout(timeoutHandle);
    };
  }, [prefersReducedMotion, isWide]);

  return (
    <div
      ref={coverRef}
      data-print-hidden
      onPointerMove={(e) => applyPointerCoords(coverRef.current, '--mouse-x', '--mouse-y', e.clientX, e.clientY)}
      onPointerLeave={() => removePointerCoords(coverRef.current, '--mouse-x', '--mouse-y')}
      className="relative h-(--cover-height) overflow-hidden border-b border-line sm:h-(--cover-height-lg)"
    >
      <div aria-hidden className="cover-parallax">
        <div className="cover-fallback absolute inset-0" />
        {Shader ? <Shader /> : null}
        <div className="cover-mask pointer-events-none absolute inset-0" />
        <div className="cover-dot-grid pointer-events-none absolute inset-0" />
      </div>

      <div className="cover-tools cover-tools-wide no-scrollbar absolute z-10 flex items-center gap-2 overflow-x-auto scroll-smooth sm:gap-3">
        <MusicWidget />
        <AnalogClock />

        <a
          href="#contact"
          onPointerMove={onCardPointerMove}
          onPointerLeave={onCardPointerLeave}
          className="cover-card availability-widget hero-enter group relative flex h-24 w-60 shrink-0 items-center gap-3 overflow-hidden rounded-xl border border-line bg-surface/85 px-3 py-2 backdrop-blur-md hover:border-border-strong hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-accent active:scale-(--scale-press)"
          style={cssVars({ '--i': 2 })}
          aria-label="Open for full-time and freelance work."
        >
          <div aria-hidden className="cover-card-spotlight pointer-events-none absolute inset-0 rounded-xl" />
          <div
            aria-hidden
            className="cover-sheen pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-foreground/5 to-transparent"
          />

          <div aria-hidden className="relative flex size-2 shrink-0 items-center justify-center">
            <span className="cover-radar absolute size-4 rounded-full border border-accent/60" />
            <span className="live-dot size-2 rounded-full bg-accent" />
          </div>

          <div className="min-w-0">
            <span className="block text-caption font-medium tracking-tight text-foreground sm:text-meta">
              Open for full-time
            </span>
            <span className="block text-caption text-muted-foreground transition-colors duration-fast group-hover:text-foreground sm:text-meta">
              &amp; freelance work
            </span>
          </div>

          <ArrowUpRight
            aria-hidden
            className="link-arrow size-4 shrink-0 text-subtle-foreground group-hover:text-foreground"
          />
        </a>
      </div>
    </div>
  );
}


