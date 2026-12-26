"use client";

import type { OccasionId } from "@/lib/occasion-data";
import type { SolarPhase } from "@/lib/solar";

type Props = { occasion: OccasionId; id: string; phase: SolarPhase };
type ArtProps = { id: string };

function n(i: number) {
  const x = Math.sin(i * 91.73 + 13.4) * 43758.5453;
  return x - Math.floor(x);
}

function Diya({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse className="scene-diya-glow" cx="0" cy="-10" rx="42" ry="40" />
      <ellipse className="scene-shadow" cx="0" cy="4" rx="31" ry="5" />
      <path className="scene-warm" d="M-24 0 Q-20 15 0 16 Q20 15 24 0 Z" />
      <ellipse className="scene-warm scene-diya-rim" cx="0" cy="0" rx="24" ry="4" />
      <ellipse className="scene-near" cx="0" cy="0" rx="17" ry="1.8" />
      <path className="scene-flame" d="M-2 -2 Q-8 -12 0 -24 Q8 -13 2 -2 Z" />
    </g>
  );
}

function Embers({ x, y, count = 8 }: { x: number; y: number; count?: number }) {
  return (
    <g>
      {Array.from({ length: count }, (_, i) => (
        <g key={i} transform={`translate(${x + (n(i + 5) - .5) * 220} ${y - n(i + 20) * 42})`}>
          <circle
            className="art-particle art-particle-rise scene-mote scene-mote-warm"
            style={{ animationDelay: -n(i + 31) * 8 + "s", animationDuration: 5 + n(i + 42) * 5 + "s" }}
            r={1 + n(i + 9) * 1.7}
          />
        </g>
      ))}
    </g>
  );
}

function Spark({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle className="scene-warm-line scene-hair" r={r * .34} />
      {Array.from({ length: 18 }, (_, i) => {
        const a = (i / 18) * Math.PI * 2;
        const d = r * (.82 + n(i + x) * .18);
        return (
          <path
            key={i}
            className="scene-warm-line scene-hair"
            d={`M${(Math.cos(a) * r * .26).toFixed(1)} ${(Math.sin(a) * r * .26).toFixed(1)} L${(Math.cos(a) * d).toFixed(1)} ${(Math.sin(a) * d).toFixed(1)}`}
          />
        );
      })}
    </g>
  );
}

function NewYear() {
  return (
    <g>
      <Spark x={1210} y={30} r={24} />
      <Spark x={1360} y={56} r={16} />
      <Spark x={1020} y={22} r={12} />
      <g className="scene-line scene-hair">
        <path d="M1022 114 V72 M1044 114 V88 M1392 114 V78 M1416 114 V88" />
        <path d="M1022 72 L1044 82 L1022 92 M1392 78 L1416 88 L1392 98" />
      </g>
      <text className="scene-year" x="1076" y="106">2027</text>
    </g>
  );
}

function Crescent({ x, y, r = 28 }: { x: number; y: number; r?: number }) {
  const ri = r * .86;
  const dx = r * .36;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle className="scene-ice scene-glow-soft" r={r * 1.7} />
      <path
        className="scene-ice"
        fillRule="evenodd"
        d={`M0 ${-r} A ${r} ${r} 0 1 0 0 ${r} A ${r} ${r} 0 1 0 0 ${-r} Z M${dx} ${-ri} A ${ri} ${ri} 0 1 0 ${dx} ${ri} A ${ri} ${ri} 0 1 0 ${dx} ${-ri} Z`}
      />
    </g>
  );
}

function Star({ x, y, s = 1, tone = "ice" }: { x: number; y: number; s?: number; tone?: "ice" | "warm" | "snow" }) {
  return (
    <path
      className={`scene-mote scene-mote-${tone} art-twinkle`}
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -9 L2.2 -2.2 L9 0 L2.2 2.2 L0 9 L-2.2 2.2 L-9 0 L-2.2 -2.2 Z"
    />
  );
}

function StarField({ count = 10, x = 980, spread = 420, y = 8, h = 40 }: { count?: number; x?: number; spread?: number; y?: number; h?: number }) {
  return (
    <g>
      {Array.from({ length: count }, (_, i) => (
        <Star key={i} x={x + n(i + 20) * spread} y={y + n(i + 40) * h} s={.4 + n(i + 7) * .8} />
      ))}
    </g>
  );
}

function Lantern({ id, x, y, s = 1 }: ArtProps & { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="art-hang">
        <path className="scene-line scene-hair" d="M0 -48 V-24" />
        <circle cx="0" cy="0" r="46" fill={`url(#${id}-glow-warm)`} />
        <path className="scene-lantern" d="M-16 -24 H16 L21 0 L16 24 H-16 L-21 0 Z" />
        <path className="scene-warm-line scene-hair" d="M0 -24 V24 M-21 0 H21" />
        <path className="scene-line scene-hair" d="M-15 24 H15 M0 24 V36 M-4 36 H4" />
      </g>
    </g>
  );
}

function HoliMotes() {
  const tones = ["accent", "mint", "ice", "warm"] as const;
  return (
    <g>
      {Array.from({ length: 24 }, (_, i) => (
        <circle
          key={i}
          className={`scene-mote scene-mote-${tones[i % 4]} holi-mote`}
          cx={950 + n(i + 12) * 460}
          cy={10 + n(i + 28) * 92}
          r={1.6 + n(i + 7) * 3.4}
        />
      ))}
    </g>
  );
}

function RangoliArcs() {
  return (
    <g transform="translate(1270 112)">
      {[26, 44, 62].map((r, i) => (
        <path
          key={r}
          className={i % 2 ? "scene-warm-line scene-hair" : "scene-mint-line scene-hair"}
          d={`M${-r} 0 A ${r} ${r * .62} 0 0 1 ${r} 0`}
        />
      ))}
      {Array.from({ length: 7 }, (_, i) => {
        const a = Math.PI + (i / 6) * Math.PI;
        return <circle key={i} className="scene-mote scene-mote-warm" cx={Math.cos(a) * 62} cy={Math.sin(a) * 38} r={2} />;
      })}
    </g>
  );
}

function Kite() {
  return (
    <g transform="translate(1302 40) scale(.62)">
      <g className="art-kite">
        <path className="scene-line" d="M0 -36 L24 0 L0 33 L-24 0 Z" />
        <path className="scene-warm-line scene-hair" d="M0 -36 V33 M-24 0 H24" />
        <path className="scene-warm-line scene-hair" d="M0 33 C-18 58 8 70 2 98" />
      </g>
    </g>
  );
}

function HeartOutline() {
  return (
    <g transform="translate(1292 62) scale(.6)">
      <path className="scene-warm-line" d="M0 26 C-24 10 -46 -8 -36 -29 C-28 -45 -8 -40 0 -24 C9 -42 34 -42 38 -24 C43 -7 20 11 0 26 Z" />
      <path className="scene-warm-line scene-hair" d="M-28 -24 Q-22 -34 -11 -30" />
    </g>
  );
}

function Clover() {
  return (
    <g transform="translate(1304 72) scale(.62)">
      {[0, 120, 240].map((a) => (
        <path key={a} transform={`rotate(${a})`} className="scene-green-line" d="M0 0 C-26 -10 -28 -44 0 -46 C28 -44 26 -10 0 0 Z" />
      ))}
      <path className="scene-line scene-hair" d="M0 0 Q6 30 -6 60" />
    </g>
  );
}

function BlossomBranch() {
  return (
    <g>
      <g className="scene-line scene-branch">
        <path d="M1440 104 C 1370 94 1296 78 1230 50" />
        <path d="M1336 86 C 1310 72 1284 64 1258 62" />
        <path d="M1272 68 C 1250 48 1230 38 1206 34" />
      </g>
      {[[1362, 92, .8], [1300, 78, .72], [1244, 58, .86], [1204, 46, .64], [1262, 66, .58]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} className="scene-blossom">
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse key={angle} cx="0" cy="-5.4" rx="3.2" ry="4.6" transform={`rotate(${angle})`} />
          ))}
          <circle className="scene-blossom-core" r="2" />
        </g>
      ))}
    </g>
  );
}

function Pot() {
  return (
    <g transform="translate(1288 110) scale(.82)">
      <ellipse className="scene-shadow" cx="0" cy="5" rx="34" ry="5" />
      <path className="scene-line" d="M-17 -32 Q-14 -24 -24 -14 Q-34 4 0 6 Q34 4 24 -14 Q14 -24 17 -32 Z" />
      <path className="scene-warm-line scene-hair" d="M-22 -8 Q0 0 22 -8" />
      <g className="scene-line scene-hair art-twinkle">
        <path d="M-7 -38 Q-11 -50 -5 -58 M7 -38 Q11 -50 5 -58" />
      </g>
    </g>
  );
}

function Globe() {
  return (
    <g transform="translate(1288 62) scale(.62)">
      <circle className="scene-ice-line" r="42" />
      <path className="scene-ice-line scene-hair" d="M-42 0 H42 M0 -42 C -22 -14 -22 14 0 42 M0 -42 C 22 -14 22 14 0 42" />
      <path className="scene-ice-line scene-hair" d="M-34 -20 Q0 -8 34 -20 M-34 20 Q0 8 34 20" />
    </g>
  );
}

function Lotus() {
  return (
    <g transform="translate(1290 108) scale(.72)">
      <path className="scene-line scene-hair" d="M-46 6 Q0 16 46 6" />
      {[-58, -36, -16, 0, 16, 36, 58].map((a, i) => (
        <path key={a} transform={`rotate(${a})`} className="scene-blossom-line" d="M0 0 Q-14 -14 0 -36 Q14 -14 0 0 Z" />
      ))}
    </g>
  );
}

function Wheel() {
  return (
    <g transform="translate(1284 66) scale(.64)">
      <circle className="scene-warm-line" r="46" />
      <circle className="scene-warm-line scene-hair" r="30" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} className="scene-warm-line scene-hair" d="M0 0 V-46" transform={`rotate(${i * 45})`} />
      ))}
      <circle className="scene-mote scene-mote-warm" r="4" />
    </g>
  );
}

function Arch() {
  return (
    <g transform="translate(1290 114) scale(.6)">
      <path className="scene-line" d="M-58 0 V-64 Q-58 -96 0 -128 Q58 -96 58 -64 V0" />
      <path className="scene-line scene-hair" d="M-42 0 V-62 Q-42 -88 0 -112 Q42 -88 42 -62 V0" />
      <path className="scene-warm-line scene-hair" d="M0 -128 V-144" />
    </g>
  );
}

function CrossHairline() {
  return (
    <g transform="translate(1288 66) scale(.6)">
      <path className="scene-line" d="M0 -72 V72 M-36 -30 H36" />
      <ellipse className="scene-shadow" cx="0" cy="72" rx="34" ry="4" />
    </g>
  );
}

function EggArcs() {
  return (
    <g transform="translate(1278 114) scale(.62)">
      {[-32, 0, 32].map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path className="scene-line" d="M0 -42 C-14 -40 -20 -14 -18 -2 C-14 16 14 16 18 -2 C20 -14 14 -40 0 -42 Z" />
          <path className="scene-warm-line scene-hair" d="M-15 -12 Q0 -6 15 -12 M-12 -22 Q0 -16 12 -22" />
          <circle className={i % 2 ? "scene-mote scene-mote-warm" : "scene-mote scene-mote-mint"} cx="0" cy="-2" r="2.4" />
        </g>
      ))}
    </g>
  );
}

function Menorah() {
  return (
    <g transform="translate(1286 114) scale(.6)">
      <path className="scene-line" d="M0 0 V-72 M-32 0 V-64 M-16 0 V-76 M16 0 V-76 M32 0 V-64 M-44 0 H44" />
      {[-32, -16, 0, 16, 32].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i === 0 || i === 4 ? -64 : -76})`}>
          <path className="scene-flame scene-flame-sm" d="M0 0 Q-6 -7 0 -14 Q6 -7 0 0 Z" />
        </g>
      ))}
    </g>
  );
}

function ThreadArc() {
  return (
    <g transform="translate(1290 74) scale(.68)">
      <path className="scene-warm-line" d="M-64 12 Q0 -16 64 10" />
      <circle className="scene-warm-line" r="11" />
      <circle className="scene-mote scene-mote-warm" r="4" />
    </g>
  );
}

function FluteLine() {
  return (
    <g transform="translate(1180 80) rotate(-18) scale(.72)">
      <path className="scene-line" d="M0 0 H170" />
      {[34, 58, 82, 106, 130].map((x) => <circle key={x} className="scene-line scene-hair" cx={x} cy="0" r="3" />)}
    </g>
  );
}

function SunArcsSmall() {
  return (
    <g>
      <circle className="scene-warm scene-sun" cx="1280" cy="96" r="18" />
      {[26, 42, 58].map((r) => (
        <path key={r} className="scene-warm-line scene-arc" d={`M${1280 - r} 110 A ${r} ${r} 0 0 1 ${1280 + r} 110`} />
      ))}
    </g>
  );
}

function LeavesHarvest() {
  return (
    <g>
      {Array.from({ length: 12 }, (_, i) => {
        const x = 1000 + n(i + 8) * 380;
        const y = 8 + n(i + 24) * 82;
        const rot = n(i + 3) * 180;
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <path className={i % 2 ? "scene-leaf scene-leaf-b" : "scene-leaf scene-leaf-c"} d="M0 0 Q-6 -5 0 -13 Q6 -5 0 0 Z" />
          </g>
        );
      })}
    </g>
  );
}

function HalloweenMist() {
  return (
    <g>
      {[56, 72, 88, 102].map((y, i) => (
        <path
          key={y}
          className={`scene-mist scene-mist-${i + 1}`}
          d={`M900 ${y} C 1040 ${y - 9} 1140 ${y + 8} 1280 ${y - 4} S 1380 ${y + 5} 1440 ${y - 2} L1440 ${y + 14} C 1320 ${y + 20} 1180 ${y + 7} 1040 ${y + 15} S 940 ${y + 10} 900 ${y + 12} Z`}
        />
      ))}
      <Crescent x={1362} y={30} r={14} />
      {[[1180, 30, .6], [1220, 42, .44], [1120, 40, .36]].map(([x, y, s]) => (
        <path
          key={x}
          className="scene-line scene-hair"
          transform={`translate(${x} ${y}) scale(${s})`}
          d="M-18 0 Q-9 -12 0 -3 Q9 -12 18 0 Q9 -4 0 3 Q-9 -4 -18 0 Z"
        />
      ))}
    </g>
  );
}

function ChristmasScene({ night }: { night: boolean }) {
  return (
    <g>
      <StarField count={night ? 16 : 10} x={982} spread={420} y={6} h={36} />
      <path className="scene-far scene-soft" d="M1000 120 L1120 44 L1182 80 L1254 26 L1348 84 L1440 50 L1440 120 Z" />
      <path className="scene-line scene-hair" d="M1000 120 L1120 44 L1182 80 L1254 26 L1348 84 L1440 50" />
      <path className="scene-snow scene-snowcap" d="M1254 26 L1232 48 L1254 40 L1276 50 Z M1120 44 L1104 60 L1120 54 L1136 62 Z" />
      <path className="scene-snow scene-snowcap" d="M1120 44 L1098 62 L1120 56 L1142 64 Z" />
      <g className="scene-line scene-hair">
        <path d="M1046 116 L1058 86 L1070 116 Z M1052 98 L1058 86 L1064 98" />
      </g>
      <path className="scene-line scene-hair" d="M1374 116 L1386 88 L1398 116 Z M1380 100 L1386 88 L1392 100" />
    </g>
  );
}

function NationalHairline({ chakra = false }: { chakra?: boolean }) {
  return (
    <g>
      <path className="scene-line" d="M1262 6 V114" />
      <path className="scene-flag-saffron-line" d="M1264 18 C 1302 12 1344 26 1388 18 C 1408 14 1424 15 1440 18" />
      <path className="scene-flag-snow-line" d="M1264 34 C 1302 28 1344 42 1388 34 C 1408 30 1424 31 1440 34" />
      <path className="scene-flag-green-line" d="M1264 50 C 1302 44 1344 58 1388 50 C 1408 46 1424 47 1440 50" />
      {chakra ? (
        <g className="scene-line scene-hair" transform="translate(1304 34)">
          <circle r="11" />
          {Array.from({ length: 8 }, (_, i) => (
            <path key={i} d="M0 0 V-9.5" transform={`rotate(${i * 45})`} />
          ))}
        </g>
      ) : null}
      <circle className="scene-mote scene-mote-warm" cx="1262" cy="6" r="3" />
    </g>
  );
}

function FestivalObjects({ occasion, id, phase }: Props) {
  const night = phase === "night" || phase === "twilight";
  switch (occasion) {
    case "new-year":
      return <NewYear />;
    case "republic-day":
      return <NationalHairline chakra />;
    case "independence-day":
      return <NationalHairline />;
    case "makar-sankranti":
      return <Kite />;
    case "pongal":
      return <><Pot /><SunArcsSmall /></>;
    case "vasant-panchami":
      return <BlossomBranch />;
    case "lunar-new-year":
      return (
        <>
          <Lantern id={id} x={1112} y={64} s={.62} />
          <Lantern id={id} x={1232} y={56} s={.78} />
          <Lantern id={id} x={1360} y={66} s={.6} />
        </>
      );
    case "valentine":
      return <HeartOutline />;
    case "maha-shivaratri":
      return <><Crescent x={1332} y={36} r={20} /><Diya x={1208} y={112} s={.82} /></>;
    case "ramadan":
      return <><Crescent x={1334} y={36} r={22} /><Lantern id={id} x={1212} y={58} s={.72} /></>;
    case "holi":
      return <><HoliMotes /><RangoliArcs /></>;
    case "eid":
      return <><Crescent x={1330} y={38} r={24} /><StarField count={12} /></>;
    case "eid-al-adha":
      return <><Crescent x={1330} y={38} r={22} /><StarField count={8} /><Arch /></>;
    case "st-patricks-day":
      return <Clover />;
    case "ugadi":
      return <><BlossomBranch /><Pot /></>;
    case "rama-navami":
      return <><BlossomBranch /><Diya x={1158} y={112} s={.78} /></>;
    case "mahavir-jayanti":
      return <><Lotus /><Diya x={1148} y={112} s={.74} /></>;
    case "good-friday":
      return <CrossHairline />;
    case "easter":
      return <EggArcs />;
    case "vaisakhi":
      return <><SunArcsSmall /><BlossomBranch /></>;
    case "vishu":
      return <><BlossomBranch /><Diya x={1158} y={112} s={.78} /></>;
    case "bihu":
      return <><SunArcsSmall /><Pot /></>;
    case "earth-day":
      return <Globe />;
    case "buddha-purnima":
      return <><Lotus /><Crescent x={1352} y={30} r={14} /></>;
    case "mothers-day":
      return <BlossomBranch />;
    case "fathers-day":
      return <Arch />;
    case "rath-yatra":
      return <Wheel />;
    case "onam":
      return <><RangoliArcs /><Diya x={1156} y={112} s={.78} /></>;
    case "raksha-bandhan":
      return <ThreadArc />;
    case "janmashtami":
      return <><Pot /><FluteLine /></>;
    case "ganesh-chaturthi":
      return <><Arch /><Diya x={1162} y={112} s={.76} /></>;
    case "navratri":
      return (
        <>
          <Diya x={1092} y={113} s={.74} />
          <Diya x={1220} y={113} s={.86} />
          <Diya x={1352} y={113} s={.74} />
        </>
      );
    case "dussehra":
      return <><RangoliArcs /><Diya x={1156} y={112} s={.78} /></>;
    case "diwali":
      return (
        <>
          <Embers x={1240} y={56} count={10} />
          <Diya x={1052} y={113} s={.74} />
          <Diya x={1168} y={113} s={.94} />
          <Diya x={1288} y={113} s={.82} />
          <Diya x={1392} y={113} s={.66} />
        </>
      );
    case "halloween":
      return <HalloweenMist />;
    case "guru-nanak-jayanti":
      return <><Arch /><Diya x={1158} y={112} s={.76} /></>;
    case "thanksgiving":
      return <><LeavesHarvest /><SunArcsSmall /></>;
    case "hanukkah":
      return <Menorah />;
    case "christmas":
      return <ChristmasScene night={night} />;
    default:
      return null;
  }
}

type DriftKind = "spark" | "petal" | "leaf" | "powder" | "glint" | "snow";
type MoteTone = "warm" | "ice" | "accent" | "mint" | "blossom";

const drift: Record<OccasionId, { kind: DriftKind; tone: MoteTone }> = {
  "new-year": { kind: "spark", tone: "warm" },
  "republic-day": { kind: "glint", tone: "ice" },
  "independence-day": { kind: "glint", tone: "warm" },
  "makar-sankranti": { kind: "glint", tone: "warm" },
  pongal: { kind: "glint", tone: "warm" },
  "vasant-panchami": { kind: "petal", tone: "blossom" },
  "lunar-new-year": { kind: "spark", tone: "warm" },
  valentine: { kind: "petal", tone: "blossom" },
  "maha-shivaratri": { kind: "glint", tone: "ice" },
  ramadan: { kind: "glint", tone: "warm" },
  holi: { kind: "powder", tone: "accent" },
  eid: { kind: "glint", tone: "ice" },
  "eid-al-adha": { kind: "glint", tone: "ice" },
  "st-patricks-day": { kind: "leaf", tone: "mint" },
  ugadi: { kind: "leaf", tone: "mint" },
  "rama-navami": { kind: "petal", tone: "warm" },
  "mahavir-jayanti": { kind: "petal", tone: "blossom" },
  "good-friday": { kind: "glint", tone: "ice" },
  easter: { kind: "petal", tone: "blossom" },
  vaisakhi: { kind: "petal", tone: "warm" },
  vishu: { kind: "petal", tone: "warm" },
  bihu: { kind: "leaf", tone: "mint" },
  "earth-day": { kind: "leaf", tone: "mint" },
  "buddha-purnima": { kind: "petal", tone: "blossom" },
  "mothers-day": { kind: "petal", tone: "blossom" },
  "fathers-day": { kind: "glint", tone: "ice" },
  "rath-yatra": { kind: "glint", tone: "warm" },
  onam: { kind: "petal", tone: "warm" },
  "raksha-bandhan": { kind: "spark", tone: "warm" },
  janmashtami: { kind: "glint", tone: "ice" },
  "ganesh-chaturthi": { kind: "petal", tone: "warm" },
  navratri: { kind: "spark", tone: "warm" },
  dussehra: { kind: "petal", tone: "warm" },
  diwali: { kind: "spark", tone: "warm" },
  halloween: { kind: "leaf", tone: "warm" },
  "guru-nanak-jayanti": { kind: "glint", tone: "warm" },
  thanksgiving: { kind: "leaf", tone: "warm" },
  hanukkah: { kind: "spark", tone: "warm" },
  christmas: { kind: "snow", tone: "ice" },
};

function OccasionDrift({ occasion }: { occasion: OccasionId }) {
  const { kind, tone } = drift[occasion];
  return (
    <g>
      {Array.from({ length: 16 }, (_, i) => {
        const x = 900 + n(i + 230) * 520;
        const y = 6 + n(i + 260) * 92;
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g
              className={`art-particle art-particle-${kind} scene-mote scene-mote-${tone}`}
              style={{ animationDelay: -n(i + 30) * 9 + "s", animationDuration: 5 + n(i + 50) * 6 + "s" }}
            >
              {kind === "leaf" || kind === "petal"
                ? <path d="M0 0 Q-5 -4 0 -9 Q5 -4 0 0 Z" />
                : <circle r={kind === "powder" ? 1.2 + n(i) * 2 : .8 + n(i) * 1.4} />}
            </g>
          </g>
        );
      })}
    </g>
  );
}

export function OccasionArtwork(props: Props) {
  return <><FestivalObjects {...props} /><OccasionDrift occasion={props.occasion} /></>;
}
