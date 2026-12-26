"use client";

import { useId } from "react";
import "@/styles/seasonal-scene.css";
import type { Season, AtmosphereState } from "@/lib/atmosphere";
import type { OccasionId } from "@/lib/occasion-data";
import { OccasionArtwork } from "./OccasionArtwork";
import type { SolarPhase } from "@/lib/solar";

type Props = {
  season: Season;
  phase: SolarPhase;
  occasion: OccasionId | null;
  snowman: boolean;
  weather: AtmosphereState | null;
};

function noise(i: number) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function Pine({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="scene-near" d="M0 0 L-11 18 L11 18 Z" />
      <path className="scene-near" d="M0 -12 L-9 7 L9 7 Z" />
      <path className="scene-near" d="M0 -25 L-7 -5 L7 -5 Z" />
      <path className="scene-line scene-hair" d="M0 -25 L-7 -5 M0 -25 L7 -5 M0 -12 L-9 7 M0 -12 L9 7" />
      <path className="scene-snow scene-snowcap" d="M0 -25 L-4 -15 L0 -13 L4 -15 Z" />
    </g>
  );
}

function Snowman() {
  return (
    <g transform="translate(1268 112) scale(.7)" className="scene-snowman">
      <ellipse className="scene-shadow" cx="4" cy="3" rx="30" ry="5" />
      <circle className="scene-snow-solid" cx="0" cy="-14" r="17" />
      <circle className="scene-snow-solid" cx="0" cy="-38" r="12" />
      <circle className="scene-snow-solid" cx="0" cy="-55" r="8.5" />
      <path className="scene-line" d="M-11 -62 L0 -74 L11 -62 Z" />
      <path className="scene-warm-line scene-hair" d="M0 -57 L9 -55" />
      <g className="scene-line scene-hair">
        <circle cx="-3" cy="-56" r="1" />
        <circle cx="3" cy="-56" r="1" />
        <path d="M-12 -60 Q0 -66 12 -60" fill="none" />
      </g>
    </g>
  );
}

function WinterScene() {
  return (
    <g>
      <path className="scene-far" d="M0 58 C 180 36 330 66 520 52 S 860 26 1080 46 S 1310 64 1440 34 L1440 120 L0 120 Z" />
      <path className="scene-line" d="M0 58 C 180 36 330 66 520 52 S 860 26 1080 46 S 1310 64 1440 34" />
      <path className="scene-snow scene-snowcap" d="M0 58 C 180 36 330 66 520 52 S 860 26 1080 46 S 1310 64 1440 34 L1440 46 C 1310 74 1080 56 860 50 S 330 76 0 68 Z" />
      <path className="scene-mid" d="M0 88 C 200 70 360 94 560 82 S 900 62 1120 82 S 1340 92 1440 78 L1440 120 L0 120 Z" />
      <path className="scene-line scene-hair" d="M0 88 C 200 70 360 94 560 82 S 900 62 1120 82 S 1340 92 1440 78" />
      <path className="scene-near" d="M0 120 L0 106 C 260 94 460 112 720 106 S 1180 96 1440 108 L1440 120 Z" />
      {[
        [52, 108, 0.8], [84, 112, 1.05], [120, 106, 0.72], [157, 112, 0.95],
        [1378, 110, 0.85], [1408, 114, 1.1],
      ].map(([x, y, s]) => <Pine key={x} x={x} y={y} s={s} />)}
      {Array.from({ length: 10 }, (_, i) => (
        <path key={i} className="scene-line scene-frost" d={`M${64 + i * 34} ${8 + (i % 3) * 11} l11 -7 M${70 + i * 34} ${10 + (i % 3) * 11} l11 -7`} />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} className="scene-snow scene-snowdot" cx={900 + noise(i + 3) * 420} cy={8 + noise(i + 11) * 38} r={1.1 + noise(i + 5) * 1.2} />
      ))}
    </g>
  );
}

function Blossom({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} className="scene-blossom">
      {[0, 72, 144, 216, 288].map((angle) => (
        <ellipse key={angle} cx="0" cy="-5.4" rx="3.2" ry="4.6" transform={`rotate(${angle})`} />
      ))}
      <circle className="scene-blossom-core" r="2" />
    </g>
  );
}

function SpringScene() {
  return (
    <g>
      <path className="scene-far scene-soft" d="M0 76 C 240 60 430 82 640 72 S 1020 56 1240 74 S 1380 82 1440 70 L1440 120 L0 120 Z" />
      <path className="scene-mid scene-soft" d="M0 104 C 240 92 460 108 720 100 S 1180 90 1440 102 L1440 120 L0 120 Z" />
      <g className="scene-line scene-branch">
        <path d="M0 120 C 70 102 150 106 224 76 C 268 58 306 54 344 36" />
        <path d="M120 98 C 146 84 172 78 196 72" />
        <path d="M214 82 C 230 64 252 54 276 46" />
        <path d="M1440 102 C 1364 94 1284 78 1218 50" />
        <path d="M1322 86 C 1298 72 1272 64 1248 62" />
        <path d="M1262 68 C 1242 48 1220 38 1198 34" />
      </g>
      {[
        [84, 106, 0.86], [152, 96, 0.7], [226, 76, 0.9], [276, 56, 0.74], [322, 38, 0.64],
        [1338, 90, 0.82], [1276, 72, 0.74], [1220, 50, 0.86], [1178, 40, 0.64],
      ].map(([x, y, s], i) => <Blossom key={i} x={x} y={y} s={s} />)}
      {Array.from({ length: 10 }, (_, i) => {
        const x = 980 + noise(i + 14) * 400;
        const y = 12 + noise(i + 22) * 62;
        return <ellipse key={i} className="scene-blossom scene-petal" cx={x} cy={y} rx="4" ry="2.2" transform={`rotate(${18 + noise(i + 7) * 60} ${x} ${y})`} />;
      })}
    </g>
  );
}

function SummerScene() {
  return (
    <g>
      <circle className="scene-warm scene-sun" cx="1180" cy="70" r="24" />
      {[30, 48, 66, 84].map((r) => (
        <path key={r} className="scene-warm-line scene-arc" d={`M${1180 - r} 92 A ${r} ${r} 0 0 1 ${1180 + r} 92`} />
      ))}
      <path className="scene-line" d="M0 92 L1440 92" />
      <path className="scene-far scene-soft" d="M0 102 C 260 88 470 106 720 100 S 1160 86 1440 98 L1440 120 L0 120 Z" />
      <path className="scene-mid scene-soft" d="M0 114 C 300 104 560 116 860 108 S 1260 102 1440 112 L1440 120 L0 120 Z" />
      {Array.from({ length: 16 }, (_, i) => (
        <path key={i} className="scene-warm-line scene-hair" d={`M${930 + i * 29} ${100 + (i % 3) * 5} h${10 + (i % 4) * 6}`} />
      ))}
    </g>
  );
}

function AutumnScene() {
  return (
    <g>
      <path className="scene-far" d="M0 58 L140 20 L252 46 L372 10 L510 44 L640 22 L780 50 L920 26 L1060 52 L1196 14 L1320 46 L1440 30 L1440 120 L0 120 Z" />
      <path className="scene-line scene-hair" d="M0 58 L140 20 L252 46 L372 10 L510 44 L640 22 L780 50 L920 26 L1060 52 L1196 14 L1320 46 L1440 30" />
      <path className="scene-mid" d="M0 86 C 220 72 430 92 660 80 S 1080 66 1440 82 L1440 120 L0 120 Z" />
      <path className="scene-line scene-hair" d="M0 86 C 220 72 430 92 660 80 S 1080 66 1440 82" />
      <path className="scene-near" d="M0 120 L0 106 C 300 94 580 112 860 102 S 1240 96 1440 106 L1440 120 Z" />
      {Array.from({ length: 26 }, (_, i) => {
        const x = i < 14 ? 30 + noise(i + 41) * 300 : 980 + noise(i + 41) * 430;
        const y = 10 + noise(i + 63) * 78;
        const rot = noise(i + 5) * 180;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <path className={i % 3 === 0 ? "scene-leaf scene-leaf-a" : i % 3 === 1 ? "scene-leaf scene-leaf-b" : "scene-leaf scene-leaf-c"} d="M0 0 Q-6 -5 0 -13 Q6 -5 0 0 Z" />
          </g>
        );
      })}
    </g>
  );
}

function WeatherHints({ weather }: { weather: AtmosphereState | null }) {
  if (weather === "rain") {
    return (
      <g className="scene-weather">
        {Array.from({ length: 22 }, (_, i) => (
          <path key={i} className="scene-line scene-rain" d={`M${900 + noise(i + 52) * 500} ${6 + noise(i + 77) * 70} l-5 14`} />
        ))}
      </g>
    );
  }
  if (weather === "snow") {
    return (
      <g className="scene-weather">
        {Array.from({ length: 20 }, (_, i) => (
          <circle key={i} className="scene-snow scene-snowdot" cx={900 + noise(i + 52) * 500} cy={6 + noise(i + 77) * 70} r={1 + noise(i + 31) * 1.4} />
        ))}
      </g>
    );
  }
  return null;
}

export function SeasonalBackdrop({ season, phase, occasion, snowman, weather }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const night = phase === "night" || phase === "twilight";
  return (
    <div className="seasonal-backdrop" data-phase={night ? "night" : "day"} aria-hidden="true">
      <svg className="seasonal-backdrop-art" viewBox="0 0 1440 120" preserveAspectRatio="xMaxYMax slice">
        <defs>
          <radialGradient id={id + "-glow-warm"}>
            <stop stopColor="var(--scene-flame)" stopOpacity=".62" />
            <stop offset=".45" stopColor="var(--scene-warm)" stopOpacity=".2" />
            <stop offset="1" stopColor="var(--scene-warm)" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={id + "-glow-ice"}>
            <stop stopColor="var(--scene-ice)" stopOpacity=".5" />
            <stop offset=".5" stopColor="var(--scene-ice)" stopOpacity=".14" />
            <stop offset="1" stopColor="var(--scene-ice)" stopOpacity="0" />
          </radialGradient>
        </defs>
        {season === "winter" && <WinterScene />}
        {season === "spring" && <SpringScene />}
        {season === "summer" && <SummerScene />}
        {season === "autumn" && <AutumnScene />}
        {snowman && season === "winter" && <Snowman />}
        {occasion && <OccasionArtwork occasion={occasion} id={id} phase={phase} />}
        <WeatherHints weather={weather} />
      </svg>
    </div>
  );
}
