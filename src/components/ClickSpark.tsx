import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { REDUCED_MOTION_QUERY, useMediaQuery } from '../lib/media';

const SPARK = { color: '#ffffffff', size: 12, radius: 20, count: 12, duration: 500, extraScale: 1.2 };
const easeOut = (t: number) => t * (2 - t);

type Spark = { x: number; y: number; angle: number; start: number };

let audioCtx: AudioContext | null = null;

function playClick() {
  const Ctor =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return;
  if (!audioCtx) audioCtx = new Ctor();
  const ctx = audioCtx;
  if (ctx.state === 'suspended') void ctx.resume();
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(1800, t);
  osc.frequency.exponentialRampToValueAtTime(600, t + 0.03);
  gain.gain.setValueAtTime(0.3, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.05);
}

export default function ClickSpark({ children }: { children: ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparks = useRef<Spark[]>([]);
  const rafId = useRef<number | null>(null);
  const running = useRef(false);
  const startLoop = useRef<() => void>(() => {});
  const reduced = useMediaQuery(REDUCED_MOTION_QUERY);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    let timer: number | undefined;
    const resize = () => {
      const { width, height } = wrap.getBoundingClientRect();
      canvas.width = width;
      canvas.height = height;
    };
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(resize, 50);
    });
    ro.observe(wrap);
    resize();
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const frame = (now: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      sparks.current = sparks.current.filter((s) => {
        const elapsed = now - s.start;
        if (elapsed >= SPARK.duration) return false;
        const eased = easeOut(elapsed / SPARK.duration);
        const distance = eased * SPARK.radius * SPARK.extraScale;
        const length = SPARK.size * (1 - eased);
        const x1 = s.x + distance * Math.cos(s.angle);
        const y1 = s.y + distance * Math.sin(s.angle);
        const x2 = s.x + (distance + length) * Math.cos(s.angle);
        const y2 = s.y + (distance + length) * Math.sin(s.angle);
        ctx.strokeStyle = SPARK.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return true;
      });
      if (sparks.current.length > 0) {
        rafId.current = requestAnimationFrame(frame);
      } else {
        running.current = false;
      }
    };
    startLoop.current = () => {
      if (running.current) return;
      running.current = true;
      rafId.current = requestAnimationFrame(frame);
    };
    return () => {
      running.current = false;
      if (rafId.current !== null) cancelAnimationFrame(rafId.current);
    };
  }, []);

  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    playClick();
    if (reduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const start = performance.now();
    for (let i = 0; i < SPARK.count; i += 1) {
      sparks.current.push({ x, y, angle: (2 * Math.PI * i) / SPARK.count, start });
    }
    startLoop.current();
  };

  return (
    <div
      ref={wrapRef}
      onClick={onClick}
      style={{ position: 'relative', width: '100%', height: '100%', cursor: 'inherit', overflow: 'hidden' }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', imageRendering: 'crisp-edges', zIndex: 9999 }}
      />
      {children}
    </div>
  );
}
