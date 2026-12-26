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

const terrain: Record<Season, { far: string; mid: string; near: string; ground: string; leaf: string }> = {
  winter: { far: "#667a91", mid: "#384d63", near: "#263c4a", ground: "#a1b2bd", leaf: "#344f59" },
  spring: { far: "#788d92", mid: "#486d66", near: "#315649", ground: "#57765a", leaf: "#64835c" },
  summer: { far: "#788a92", mid: "#536d65", near: "#344f40", ground: "#687952", leaf: "#587546" },
  autumn: { far: "#897f81", mid: "#68594f", near: "#503d35", ground: "#79604a", leaf: "#96633b" },
};

function noise(n: number) {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
}

function ridge(base: number, amplitude: number, seed: number) {
  const points = Array.from({ length: 101 }, (_, i) => {
    const x = i * 10;
    const y = base + Math.sin(i * 0.087 + seed) * amplitude
      + Math.sin(i * 0.23 + seed * 2) * amplitude * 0.33
      + Math.sin(i * 0.67 + seed) * amplitude * 0.12 + noise(i + seed * 100) * 4;
    return (i ? "L" : "M") + x + " " + y.toFixed(1);
  });
  return points.join(" ") + " L1000 760 L0 760Z";
}

// Hand-shaped peaks with small deterministic erosion offsets keep the skyline
// irregular while preserving a consistent light direction across the range.
function winterColor(season: Season, winter: string, other: string) {
  return season === "winter" ? winter : other;
}

function mountainCrest(season: Season) {
  const profiles: Record<Season, number[]> = {
    winter: [337, 311, 332, 255, 278, 219, 287, 265, 306, 235, 250, 198, 267, 242, 270],
    spring: [350, 320, 335, 285, 300, 255, 302, 284, 315, 263, 277, 240, 294, 270, 295],
    summer: [365, 348, 350, 315, 324, 296, 327, 309, 336, 292, 301, 274, 320, 302, 324],
    autumn: [345, 326, 339, 280, 292, 248, 300, 278, 311, 251, 270, 226, 286, 258, 290],
  };
  const xs = [0, 90, 168, 272, 318, 393, 465, 539, 610, 711, 755, 820, 900, 956, 1000];
  const peaks = xs.map((x, i) => [x, profiles[season][i]]);
  return Array.from({ length: 201 }, (_, i) => {
    const x = i * 5;
    let j = 0;
    while (j < peaks.length - 2 && x > peaks[j + 1][0]) j++;
    const [ax, ay] = peaks[j], [bx, by] = peaks[j + 1];
    const y = ay + (by - ay) * (x - ax) / (bx - ax)
      + (noise(i + 17) - .5) * 8 + (noise(Math.floor(i / 3) + 90) - .5) * 9;
    return [x, y] as const;
  });
}

function MountainRange({ id, season, night }: { id: string; season: Season; night: boolean }) {
  const winter = season === "winter";
  const crest = mountainCrest(season);
  const outline = crest.map(([x, y], i) => (i ? "L" : "M") + x + " " + y.toFixed(1)).join(" ")
    + " L1000 445 L0 445Z";
  return (
    <g>
      <defs><clipPath id={id + "-mountain-clip"}><path d={outline} /></clipPath></defs>
      <path d={outline} fill={"url(#" + id + "-rock)"} />
      <g clipPath={"url(#" + id + "-mountain-clip)"}>
        {[272, 393, 539, 711, 820, 956].map((x, i) =>
          <path key={x} d={"M" + x + " " + crest[Math.round(x / 5)][1] + " q-8 28 -22 46 l-8 21 -19 20 "
            + "q-10 24 -32 46 l-36 55 109 0 q-28 -35 -41 -68 "
            + "l-16 -32 -10 -39Z"} fill={"url(#" + id + "-shade)"} opacity={.32 + noise(i + 18) * .17} />)}
        {Array.from({ length: 240 }, (_, i) => {
          const x = noise(i + 700) * 1000, y = 235 + noise(i + 920) * 190;
          const length = 5 + noise(i + 1300) * 30;
          return <path key={i} d={"M" + x + " " + y + " q" + (length * .25) + " "
            + (length * .3) + " " + (length * .7) + " " + length}
            fill="none" stroke={i % 3 ? "#263d4a" : "#d3d6cf"}
            strokeWidth={.45 + noise(i + 1510) * 1.1} opacity=".22" />;
        })}
        {winter && crest.filter(([x, y]) => x % 10 === 0 && y < 300).map(([x, y], i) => {
          const length = 5 + noise(i + 6) * 19;
          return <path key={x} d={"M" + x + " " + (y + 2) + " q-2 5 -6 " + length
            + " l5 -4 3 2 5 -9Z"} fill="#d0d9d9" opacity={.14 + noise(i + 6) * .19} />;
        })}
      </g>
      <path d={outline} fill={night ? "#17243b" : "#a1b2bc"} opacity=".13" />
    </g>
  );
}

function Pine({ x, y, size, fill, snow }: { x: number; y: number; size: number; fill: string; snow: boolean }) {
  return (
    <g transform={"translate(" + x + " " + y + ") scale(" + size + ")"}>
      <path d="M-1 0 L-0.7 -39 L0.6 -39 L1.2 0Z" fill="#293431" />
      {Array.from({ length: 8 }, (_, i) => {
        const top = -43 + i * 4.6;
        const w = 2 + i * 1.48;
        return (
          <g key={i}>
            <path d={"M0 " + top + " Q" + (-w * 0.25) + " " + (top + 4) + " " + (-w) + " " + (top + 8)
              + " L" + (-w * 0.65) + " " + (top + 7.8) + " L" + (-w * 0.8) + " " + (top + 10)
              + " Q0 " + (top + 8) + " " + w + " " + (top + 9) + " Q" + (w * 0.38) + " " + (top + 5) + " 0 " + top + "Z"} fill={fill} />
            <path d={"M0 " + (top + 1) + " Q" + (-w * 0.3) + " " + (top + 5) + " " + (-w * 0.87) + " " + (top + 8)}
              fill="none" stroke={snow ? "#c2d1d4" : "#a1a980"} strokeOpacity={snow ? 0.55 : 0.19} strokeWidth="0.8" />
          </g>
        );
      })}
    </g>
  );
}

function Snowman({ id }: { id: string }) {
  return (
    <g transform="translate(890 644) scale(1.18)">
      <ellipse cx="5" cy="8" rx="48" ry="9" fill="#172635" opacity=".48" />
      <g stroke="#554336" strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M-16 -51 L-43 -70 L-53 -86 M-43 -70 L-56 -73 M-49 -80 L-45 -90" />
        <path d="M16 -51 L40 -67 L52 -82 M40 -67 L54 -70 M47 -76 L45 -86" />
      </g>
      <g fill={"url(#" + id + "-snowball)"} stroke="#a7bbc7" strokeWidth=".65">
        <ellipse cx="0" cy="-20" rx="28" ry="25" />
        <ellipse cx="-1" cy="-51" rx="20" ry="19" />
        <ellipse cx="-2" cy="-76" rx="15" ry="15" />
      </g>
      <path d="M-17 -64 Q-2 -58 14 -65 L15 -59 Q-1 -53 -17 -59Z" fill="#6c3933" />
      <path d="M8 -60 Q17 -52 12 -40 L20 -42 Q23 -55 14 -64Z" fill="#87493b" />
      <path d="M-16 -83 Q-13 -97 0 -98 Q10 -97 13 -84Z" fill="#3b4c58" />
      <path d="M-17 -84 Q-1 -88 13 -84 L14 -80 Q-1 -83 -16 -80Z" fill="#526775" />
      <g fill="#28313a">
        <circle cx="-8" cy="-77" r="1.7" /><circle cx="2" cy="-77" r="1.7" />
        {[-48, -39, -28, -18].map((y) => <circle key={y} cx="-2" cy={y} r="1.8" />)}
      </g>
      <path d="M-2 -73 L11 -70 L-2 -70Z" fill="#c77c39" />
      <path d="M-9 -67 Q-4 -64 1 -67" fill="none" stroke="#39434a" strokeWidth="1.2" />
    </g>
  );
}

function Broadleaf({ x, y, size, season }: { x: number; y: number; size: number; season: Season }) {
  const colors = season === "spring" ? ["#486647", "#71885d", "#8b9b70", "#bd979c"]
    : season === "autumn" ? ["#70472d", "#925934", "#af7841", "#c29450"]
      : ["#344f37", "#4c6841", "#68814d", "#81945e"];
  const canopy = (layer: number) => {
    const points = Array.from({ length: 25 }, (_, i) => {
      const angle = i / 24 * Math.PI * 2;
      const r = 1 + (noise(i + layer * 31) - .5) * .25;
      return [Math.cos(angle) * (25 - layer * 2) * r - layer * 2,
        -45 - layer * 3 + Math.sin(angle) * (15 - layer) * r];
    });
    return points.map(([px, py], i) => (i ? "L" : "M") + px.toFixed(1) + " " + py.toFixed(1)).join(" ") + "Z";
  };
  return <g transform={"translate(" + x + " " + y + ") scale(" + size + ")"}>
    <path className="art-cast-shadow" d="M-3 0 Q-22 5 -48 4 Q-33 -1 -1 -4Z" fill="#243429" opacity=".32" />
    <path d="M-3 0 Q0 -19 -2 -39 L-11 -53 L-7 -55 L1 -42 L9 -57 L12 -54 L4 -36 L3 0Z" fill="#554232" />
    <path d="M-1 -2 Q2 -24 0 -38" stroke="#8a7155" fill="none" strokeWidth="1.2" />
    {[0, 1, 2].map((layer) => <path key={layer} d={canopy(layer)} fill={colors[layer]} />)}
    {Array.from({ length: 39 }, (_, i) => {
      const a = noise(i + 50) * Math.PI * 2, r = Math.sqrt(noise(i + 83));
      const cx = Math.cos(a) * r * 23 - 3, cy = -49 + Math.sin(a) * r * 13;
      return <path key={i} d={"M" + cx + " " + cy + " q2 -2 4 -1"}
        fill="none" stroke={colors[i % 4]} strokeWidth={1.1 + noise(i + 12) * 1.6} strokeLinecap="round" />;
    })}
    {season === "spring" && Array.from({ length: 20 }, (_, i) => <path key={i}
      d={"M" + ((noise(i + 300) - .5) * 38) + " " + (-49 + (noise(i + 400) - .5) * 23) + " l2 -1"}
      stroke="#d4a9aa" strokeWidth="2.1" strokeLinecap="round" />)}
  </g>;
}

function Water({ id, season }: { id: string; season: Season }) {
  const winter = season === "winter";
  return <g>
    <path d="M475 577 Q636 546 759 559 Q889 563 1000 538 L1000 620 Q889 617 768 602 Q640 594 475 577Z"
      fill={"url(#" + id + "-water)"} opacity=".9" />
    {Array.from({ length: 54 }, (_, i) => {
      const x = 560 + noise(i + 220) * 440, y = 565 + noise(i + 280) * 36;
      return <path key={i} d={"M" + x + " " + y + " h" + (4 + noise(i + 290) * 23)}
        stroke={winter ? "#d6e1e0" : i % 3 ? "#a8b9b7" : "#43585d"} strokeOpacity=".32" strokeWidth=".8" />;
    })}
    {!winter && [0, 1, 2].map((i) => <ellipse key={i} cx={760 + i * 90} cy={584 - i * 4}
      rx="15" ry="3" fill="none" stroke="#bdc5b8" strokeOpacity=".45" className="art-ripple"
      style={{ animationDelay: i * -1.2 + "s" }} />)}
  </g>;
}

function GroundDetails({ season }: { season: Season }) {
  return <g>
    {Array.from({ length: season === "winter" ? 80 : 56 }, (_, i) => {
      const x = 710 + noise(i + 1700) * 290, y = 620 + noise(i + 1900) * 135;
      if (season === "winter") return <path key={i} d={"M" + x + " " + y + " q4 -2 9 -1"}
        stroke={i % 2 ? "#d4dedf" : "#6d8697"} strokeOpacity=".45" strokeWidth="1" fill="none" />;
      if (season === "autumn") return <path key={i} d={"M" + x + " " + y + " q4 -3 8 0 q-4 3 -8 0Z"}
        fill={["#a8703d", "#b58a4d", "#795039"][i % 3]} opacity=".78" />;
      if (season === "spring") return <g key={i} transform={"translate(" + x + " " + y + ")"}>
        <path d="M0 0 q0 -5 2 -8" stroke="#617947" fill="none" strokeWidth="1.2" />
        <ellipse cx="2" cy="-8" rx="2.6" ry="1.7" fill={i % 2 ? "#d3a9ae" : "#d4c991"} />
      </g>;
      return <path key={i} d={"M" + x + " " + y + " q-2 -4 -4 -6 m4 6 q2 -5 4 -8"}
        stroke={i % 2 ? "#86935a" : "#4d693e"} strokeWidth="1.1" fill="none" opacity=".8" />;
    })}
  </g>;
}

function SeasonalWind({ season }: { season: Season }) {
  if (season === "summer" || season === "winter") return null;
  return <g>
    {Array.from({ length: 17 }, (_, i) => {
      const x = 610 + noise(i + 800) * 390, y = 340 + noise(i + 880) * 250;
      return <g key={i} transform={"translate(" + x + " " + y + ")"}>
        <path className="art-leaf" style={{ animationDelay: i * -.63 + "s", animationDuration: (7 + noise(i + 20) * 5) + "s" }}
          d="M0 0 Q-5 -5 0 -9 Q5 -5 0 0Z" fill={season === "spring" ? "#d2a6ac" : i % 2 ? "#aa7543" : "#c39653"}
          opacity=".65" />
      </g>;
    })}
  </g>;
}

function Courtyard({ id, night }: { id: string; night: boolean }) {
  return <g>
    <path d="M0 418 L0 335 Q145 317 290 340 T600 331 Q780 306 1000 320 L1000 475Z"
      fill={night ? "#3b3437" : "#91766a"} />
    <g fill={"url(#" + id + "-wall)"}>
      <path d="M685 420 V286 L1000 260 V440Z" />
      <path d="M674 286 L1000 252 V268 L674 301Z" />
    </g>
    {[731, 815, 899, 983].map((x, i) => <g key={x} transform={"translate(" + x + " " + (414 - i * 4) + ")"}>
      <path d="M-28 0 V-66 Q-28 -88 0 -107 Q28 -88 28 -66 V0Z"
        fill="#3b2c29" stroke="#b39476" strokeOpacity=".58" strokeWidth="2" />
      <path d="M-23 0 V-65 Q-23 -85 0 -100 Q23 -85 23 -65 V0Z"
        fill={night ? "#211f29" : "#554a45"} stroke="#b39476" strokeOpacity=".55" strokeWidth="2" />
      <path d="M-18 0 V-60 Q-18 -77 0 -89 Q18 -77 18 -60 V0"
        fill="none" stroke="#1e1c23" strokeOpacity=".55" strokeWidth="4" />
      {night && <path d="M-15 -2 V-58 Q0 -76 15 -58 V-2Z" fill="#ba8248" opacity=".3" />}
    </g>)}
    <g stroke="#b39171" strokeOpacity=".38" fill="none">
      <path d="M683 305 L1000 274 M683 311 L1000 280 M685 421 L1000 440" strokeWidth="2" />
      {Array.from({ length: 37 }, (_, i) => <path key={i}
        d={"M" + (690 + i * 9) + " " + (300 - i * .85) + " l3 -4 3 3"} strokeWidth="1" />)}
    </g>
    <path d="M0 425 Q460 404 685 417 L1000 435 V760 H0Z" fill={"url(#" + id + "-courtyard)"} />
    {Array.from({ length: 14 }, (_, i) => {
      const x = -420 + i * 125;
      return <path key={i} d={"M" + x + " 760 L" + (710 + (x - 710) * .18) + " 430"}
        stroke="#302522" strokeOpacity=".17" strokeWidth="1.4" fill="none" />;
    })}
    {[0, 1, 2, 3, 4].map((i) => {
      const y = 480 + i * i * 9;
      return <g key={i}>
        <path d={"M0 " + y + " Q510 " + (y - 18) + " 1000 " + (y + 9)
          + " l0 5 Q510 " + (y - 13) + " 0 " + (y + 5) + "Z"} fill="#312a2a" opacity=".45" />
        <path d={"M0 " + (y - 1) + " Q510 " + (y - 19) + " 1000 " + (y + 8)}
          stroke="#c7a783" strokeOpacity=".28" fill="none" />
      </g>;
    })}
  </g>;
}

export function SeasonalBackdrop({ season, phase, occasion, snowman, weather }: Props) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const t = terrain[season];
  const night = phase === "night" || phase === "twilight";
  const warm = phase === "dawn" || phase === "golden" || phase === "dusk";
  const courtyard = occasion !== null && ["diwali", "ugadi", "rama-navami", "rath-yatra", "janmashtami",
    "ganesh-chaturthi", "navratri", "dussehra", "pongal", "onam", "vaisakhi", "raksha-bandhan"].includes(occasion);
  const daySkies: Record<Season, string[]> = {
    winter: ["#456582", "#829cad", "#c1cbd0"],
    spring: ["#496f89", "#88a8b4", "#c0c9b6"],
    summer: ["#356481", "#759eb3", "#c3c5ac"],
    autumn: ["#536477", "#9a8982", "#c9a992"],
  };
  const sky = night ? ["#10192e", "#28344e", "#53566a"] : weather === "rain"
    ? ["#364655", "#596c76", "#82949a"] : warm
      ? ["#414b64", "#a77765", "#d3a07d"] : daySkies[season];
  return (
    <div className="seasonal-backdrop" aria-hidden="true">
      <svg className="seasonal-backdrop-art" viewBox="0 0 1000 760" preserveAspectRatio="xMaxYMid slice">
        <defs>
          <linearGradient id={id + "-sky"} x2="0" y2="1"><stop stopColor={sky[0]} /><stop offset=".64" stopColor={sky[1]} /><stop offset="1" stopColor={sky[2]} /></linearGradient>
          <linearGradient id={id + "-shade"} x2=".8" y2="1"><stop stopColor="#253846" stopOpacity=".8" /><stop offset="1" stopColor="#253846" stopOpacity="0" /></linearGradient>
          <linearGradient id={id + "-wall"} x1="0" y1="0" x2=".85" y2="1">
            <stop stopColor="#b18a65" /><stop offset=".28" stopColor="#87654d" />
            <stop offset=".7" stopColor="#60483b" /><stop offset="1" stopColor="#3d3030" />
          </linearGradient>
          <linearGradient id={id + "-courtyard"} x2=".12" y2="1"><stop stopColor="#6e5140" /><stop offset=".5" stopColor="#89664c" /><stop offset="1" stopColor="#493a34" /></linearGradient>
          <linearGradient id={id + "-rock"} x1=".9" y1="0" x2=".3" y2="1">
            <stop stopColor={winterColor(season, "#a6b5be", "#a69e87")} />
            <stop offset=".42" stopColor={t.far} /><stop offset="1" stopColor={t.mid} />
          </linearGradient>
          <linearGradient id={id + "-hill"} x1=".1" y1="0" x2=".8" y2="1">
            <stop stopColor={t.far} /><stop offset=".38" stopColor={t.mid} /><stop offset="1" stopColor={t.near} />
          </linearGradient>
          <linearGradient id={id + "-nearhill"} x1=".85" y1="0" x2=".18" y2="1">
            <stop stopColor={t.mid} /><stop offset=".42" stopColor={t.near} /><stop offset=".74" stopColor={t.mid} />
            <stop offset="1" stopColor={t.near} />
          </linearGradient>
          <linearGradient id={id + "-water"} x2=".15" y2="1">
            <stop stopColor={night ? "#35475a" : "#728e9b"} />
            <stop offset=".45" stopColor={night ? "#293c50" : "#a2b4b6"} />
            <stop offset="1" stopColor={t.near} />
          </linearGradient>
          <linearGradient id={id + "-ground"} x1=".2" y1="0" x2=".75" y2="1">
            <stop stopColor={t.near} /><stop offset=".22" stopColor={t.ground} />
            <stop offset=".53" stopColor={t.mid} /><stop offset=".77" stopColor={t.ground} />
            <stop offset="1" stopColor={t.near} />
          </linearGradient>
          <radialGradient id={id + "-sun"}><stop stopColor="#f7db9b" stopOpacity=".75" /><stop offset=".22" stopColor="#eab778" stopOpacity=".25" /><stop offset="1" stopColor="#eab778" stopOpacity="0" /></radialGradient>
          <radialGradient id={id + "-glow"}><stop stopColor="#ffd48a" stopOpacity=".68" /><stop offset=".22" stopColor="#e5a14d" stopOpacity=".26" /><stop offset="1" stopColor="#e5a14d" stopOpacity="0" /></radialGradient>
          <radialGradient id={id + "-pool"}><stop stopColor="#f9b55d" stopOpacity=".72" />
            <stop offset=".32" stopColor="#e78e3c" stopOpacity=".32" /><stop offset="1" stopColor="#e78e3c" stopOpacity="0" /></radialGradient>
          <radialGradient id={id + "-snowball"} cx=".28" cy=".22" r=".85"><stop stopColor="#e0e6e5" /><stop offset=".45" stopColor="#bdccd0" /><stop offset=".82" stopColor="#8299a7" /><stop offset="1" stopColor="#607988" /></radialGradient>
          <linearGradient id={id + "-clay"} x2=".35" y2="1"><stop stopColor="#cf9255" /><stop offset=".5" stopColor="#a16035" /><stop offset="1" stopColor="#533526" /></linearGradient>
          <g id={id + "-distant-pine"}><Pine x={0} y={0} size={1} fill={t.leaf} snow={season === "winter"} /></g>
          <filter id={id + "-shadow"} x="-30%" y="-50%" width="160%" height="200%"><feGaussianBlur stdDeviation="1.5" /></filter>
          <filter id={id + "-relief"} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency=".018 .07" numOctaves="3" seed="8" result="height" />
            <feDiffuseLighting in="height" surfaceScale="2.5" diffuseConstant=".8" lightingColor="#ffffff">
              <feDistantLight azimuth={phase === "dawn" ? 30 : phase === "golden" || phase === "dusk" ? 145 : 65} elevation="42" />
            </feDiffuseLighting>
          </filter>
          <filter id={id + "-grain"} x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".52" numOctaves="3" stitchTiles="stitch" /></filter>
          <filter id={id + "-powder"} x="-20%" y="-30%" width="140%" height="160%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="3" seed="7" result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="24" /><feGaussianBlur stdDeviation="3" /></filter>
          <filter id={id + "-cloud"} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="11" /></filter>
        </defs>
        <rect width="1000" height="760" fill={"url(#" + id + "-sky)"} />
        {!night && <g><circle cx="820" cy={warm ? 300 : 125} r="150" fill={"url(#" + id + "-sun)"} />
          <circle cx="820" cy={warm ? 300 : 125} r="11" fill="#eac58c" opacity=".72" /></g>}
        {night && Array.from({ length: 95 }, (_, i) => <circle key={i} cx={noise(i + 5) * 1000}
          cy={noise(i + 222) * 345} r={.35 + noise(i + 12) * .85} fill="#d1d8df" opacity={.25 + noise(i + 40) * .5} />)}
        <g fill={night ? "#687086" : "#d1c1af"} opacity={night ? ".08" : ".18"} filter={"url(#" + id + "-cloud)"}>
          {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={190 + i * 242} cy={95 + noise(i + 3) * 135} rx={90 + i * 8} ry={6 + i * 2} />)}
        </g>
        {!courtyard && <>
        <MountainRange id={id} season={season} night={night} />
        <path d={ridge(380, 24, 2)} fill={t.far} opacity=".78" />
        <path d={ridge(402, 35, 6)} fill={"url(#" + id + "-hill)"} />
        <path d={ridge(461, 27, 11)} fill={"url(#" + id + "-nearhill)"} />
        {Array.from({ length: 95 }, (_, i) => {
          const x = noise(i + 312) * 1000, y = 461 + Math.sin(x * .014 + 2) * 18 + noise(i + 71) * 17;
          return <use key={i} href={"#" + id + "-distant-pine"}
            transform={"translate(" + x + " " + y + ") scale(" + (.18 + noise(i + 15) * .33) + ")"} />;
        })}
        <path d={ridge(533, 18, 3)} fill={"url(#" + id + "-ground)"} />
        <path d={ridge(533, 18, 3)} filter={"url(#" + id + "-relief)"} opacity=".16" style={{ mixBlendMode: "soft-light" }} />
        {Array.from({ length: 150 }, (_, i) => {
          const x = noise(i + 510) * 1000, y = 553 + noise(i + 610) * 207;
          return <path key={i} d={"M" + x + " " + y + " l" + (3 + noise(i + 7) * 18) + " -1"}
            stroke={i % 2 ? "#d1c8b5" : "#222b30"} strokeWidth=".7" opacity=".16" />;
        })}
        <Water id={id} season={season} />
        {season !== "winter" && Array.from({ length: 18 }, (_, i) => <Broadleaf key={i}
          x={i * 31 - 12} y={558 + noise(i + 60) * 36} size={.65 + noise(i + 15) * 1.15} season={season} />)}
        {season === "winter" && Array.from({ length: 13 }, (_, i) => <Pine key={i} x={i * 22 - 15} y={575 + noise(i + 22) * 34}
          size={.7 + noise(i + 30) * 1.4} fill={t.near} snow={season === "winter"} />)}
        <GroundDetails season={season} />
        </>}
        {courtyard && <Courtyard id={id} night={night} />}
        {snowman && !courtyard && <Snowman id={id} />}
        {occasion && <OccasionArtwork occasion={occasion} id={id} phase={phase} />}
        {!courtyard && <SeasonalWind season={season} />}
        <rect width="1000" height="760" filter={"url(#" + id + "-grain)"} opacity=".045" style={{ mixBlendMode: "soft-light" }} />
        {night && <rect width="1000" height="760" fill="#142039" opacity=".2" />}
      </svg>
    </div>
  );
}

