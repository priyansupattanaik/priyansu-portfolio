import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion";

const X0 = 28;
const Y0 = 48;
const DX = 28;
const DY = 34;
const SCAN_START = 16;
const SCAN_END = 28 + 5 * DX + 12;
const LOOP = 9;
const SCAN_END_T = 4.5 / LOOP;
const CARD_IN_END = (4.5 + 0.6) / LOOP;
const HOLD_END = (4.5 + 0.6 + 1.5) / LOOP;
const RESET_END = (4.5 + 0.6 + 1.5 + 0.8) / LOOP;
const LINE_DRAW = 1.2 / LOOP;

const points = Array.from({ length: 4 }, (_, row) =>
  Array.from({ length: 6 }, (_, col) => ({
    x: X0 + col * DX,
    y: Y0 + row * DY,
    col,
    row,
  })),
).flat();

const highlights = [
  { col: 1, row: 0, targetY: 108 },
  { col: 2, row: 3, targetY: 148 },
  { col: 4, row: 1, targetY: 128 },
];

const hitAt = (x: number) => ((x - SCAN_START) / (SCAN_END - SCAN_START)) * SCAN_END_T;

const HeroGraphic = () => {
  const reduced = useReducedMotion() === true;
  const rootRef = useRef<SVGSVGElement>(null);
  const progress = useMotionValue(reduced ? HOLD_END - 0.02 : 0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const sync = () => {
      const rect = node.getBoundingClientRect();
      const onScreen = rect.bottom > 0 && rect.top < window.innerHeight;
      setPlaying(onScreen && document.visibilityState === "visible");
    };
    const observer = new IntersectionObserver(sync, { threshold: 0.05 });
    observer.observe(node);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  useEffect(() => {
    if (reduced) {
      progress.set(HOLD_END - 0.02);
      return;
    }
    const safety = window.setTimeout(() => {
      if (progress.get() === 0) progress.set(HOLD_END - 0.02);
    }, 1500);
    if (!playing) return () => window.clearTimeout(safety);
    let raf = 0;
    const start = performance.now() - progress.get() * LOOP * 1000;
    const tick = (now: number) => {
      progress.set((((now - start) % (LOOP * 1000)) + LOOP * 1000) % (LOOP * 1000) / (LOOP * 1000));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(safety);
    };
  }, [playing, progress, reduced]);

  const scanX = useTransform(progress, [0, SCAN_END_T, 1], [SCAN_START, SCAN_END, SCAN_END]);
  const sceneOpacity = useTransform(progress, [0, HOLD_END, RESET_END, 1], [1, 1, 0, 0]);

  return (
    <svg ref={rootRef} viewBox="0 0 360 220" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Retrieval over a field of frames">
      <motion.g style={{ opacity: sceneOpacity }}>
        {points.map((point) => (
          <EmbeddingPoint key={`${point.col}-${point.row}`} point={point} progress={progress} />
        ))}
        {highlights.map((item) => {
          const point = points.find((entry) => entry.col === item.col && entry.row === item.row);
          if (!point) return null;
          return <RetrievalLine key={`${item.col}-${item.row}`} x1={point.x} y1={point.y} y2={item.targetY} progress={progress} />;
        })}
        <motion.line x1={scanX} x2={scanX} y1={36} y2={184} stroke="var(--tx-3)" strokeWidth={1} />
        <ResultCard progress={progress} />
      </motion.g>
    </svg>
  );
};

const EmbeddingPoint = ({
  point,
  progress,
}: {
  point: { x: number; y: number; col: number; row: number };
  progress: MotionValue<number>;
}) => {
  const marked = highlights.some((item) => item.col === point.col && item.row === point.row);
  const hit = marked ? hitAt(point.x) : null;
  const color = useTransform(progress, (value) => {
    if (hit == null) return "var(--tx-3)";
    if (value >= hit && value < RESET_END) return "var(--indigo)";
    return "var(--tx-3)";
  });
  const fillOpacity = useTransform(progress, (value) => {
    if (hit == null) return 0;
    if (value >= hit && value < RESET_END) return 1;
    return 0;
  });
  return <motion.circle cx={point.x} cy={point.y} r={3.5} strokeWidth={1.5} style={{ stroke: color, fill: color, fillOpacity }} />;
};

const RetrievalLine = ({
  x1,
  y1,
  y2,
  progress,
}: {
  x1: number;
  y1: number;
  y2: number;
  progress: MotionValue<number>;
}) => {
  const hit = hitAt(x1);
  const pathLength = useTransform(progress, (value) => {
    if (value < hit || value >= RESET_END) return 0;
    if (value >= hit + LINE_DRAW) return 1;
    return (value - hit) / LINE_DRAW;
  });
  return (
    <motion.path
      d={`M ${x1} ${y1} L 236 ${y2}`}
      fill="none"
      stroke="var(--indigo)"
      strokeWidth={1.5}
      strokeLinecap="round"
      style={{ pathLength }}
    />
  );
};

const ResultCard = ({ progress }: { progress: MotionValue<number> }) => {
  const opacity = useTransform(progress, [SCAN_END_T, CARD_IN_END, HOLD_END, RESET_END], [0, 1, 1, 0]);
  return (
    <motion.g style={{ opacity }}>
      <rect x="228" y="72" width="112" height="104" rx="12" fill="var(--white)" stroke="var(--sf-4)" />
      <rect x="240" y="88" width="72" height="6" rx="3" fill="var(--sf-4)" />
      <rect x="240" y="102" width="86" height="6" rx="3" fill="var(--sf-4)" />
      <rect x="240" y="116" width="52" height="6" rx="3" fill="var(--sf-4)" />
      <path d="M240 150 v8 M240 158 h22" fill="none" stroke="var(--indigo)" strokeWidth={1.5} strokeLinecap="round" />
    </motion.g>
  );
};

export default HeroGraphic;
