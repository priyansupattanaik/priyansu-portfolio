const STORAGE_KEY = "sfx";

type AudioContextCtor = typeof AudioContext;

let audioCtx: AudioContext | null = null;
const listeners = new Set<() => void>();
let cleanupExternalListeners: (() => void) | null = null;

function isReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function readStoredSfx(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(STORAGE_KEY) === "on";
  } catch {
    return false;
  }
}

function notify(): void {
  listeners.forEach((cb) => cb());
}

function attachExternalListeners(): void {
  if (typeof window === "undefined" || cleanupExternalListeners) return;

  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      notify();
    }
  };

  const mq =
    typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
  const onMotionChange = () => notify();

  window.addEventListener("storage", onStorage);
  mq?.addEventListener("change", onMotionChange);

  cleanupExternalListeners = () => {
    window.removeEventListener("storage", onStorage);
    mq?.removeEventListener("change", onMotionChange);
    cleanupExternalListeners = null;
  };
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined" || !isSoundEnabled()) return null;

  if (audioCtx && audioCtx.state === "closed") {
    audioCtx = null;
  }

  let ctx = audioCtx;
  if (!ctx) {
    const win = window as Window & {
      AudioContext?: AudioContextCtor;
      webkitAudioContext?: AudioContextCtor;
    };
    const Ctor = win.AudioContext ?? win.webkitAudioContext;
    if (!Ctor) return null;
    try {
      ctx = new Ctor();
      audioCtx = ctx;
    } catch {
      return null;
    }
  }

  if (ctx.state === "suspended") {
    void ctx.resume().catch(() => {});
  }

  return ctx;
}

export function isSoundEnabled(): boolean {
  return readStoredSfx() && !isReducedMotion();
}

export function subscribeSound(cb: () => void): () => void {
  listeners.add(cb);
  if (listeners.size === 1) {
    attachExternalListeners();
  }
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0) {
      cleanupExternalListeners?.();
    }
  };
}

export function toggleSound(): boolean {
  const next = !readStoredSfx();
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
    } catch {
      /* storage unavailable: state still updates for subscribers */
    }
  }
  notify();
  const enabled = next && !isReducedMotion();
  if (enabled) {
    playTick();
  }
  return enabled;
}

/** Crisp ~18ms high-passed relay click. */
export function playTick(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(1900, now);
    osc.frequency.exponentialRampToValueAtTime(850, now + 0.018);

    filter.type = "highpass";
    filter.frequency.setValueAtTime(1400, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.002);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.018);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.02);
  } catch {
    /* ignore audio scheduling errors */
  }
}

/** Soft ~32ms low-mid switch thock. */
export function playThock(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(92, now + 0.032);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(680, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.035);
  } catch {
    /* ignore audio scheduling errors */
  }
}

/** Subtle dual-detent mechanical snap. */
export function playFlip(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.setValueAtTime(750, now);
    filter.connect(ctx.destination);

    const scheduleDetent = (offset: number, fStart: number, fEnd: number, dur: number, peak: number) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(fStart, t);
      osc.frequency.exponentialRampToValueAtTime(fEnd, t + dur);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(gain);
      gain.connect(filter);

      osc.start(t);
      osc.stop(t + dur + 0.004);
    };

    scheduleDetent(0, 1450, 680, 0.012, 0.055);
    scheduleDetent(0.018, 960, 420, 0.016, 0.07);
  } catch {
    /* ignore audio scheduling errors */
  }
}

/** Clean 2-note muted harmonic ping. */
export function playConfirm(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(2400, now);
    filter.connect(ctx.destination);

    const scheduleNote = (offset: number, freq: number, dur: number, peak: number) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(peak, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(gain);
      gain.connect(filter);

      osc.start(t);
      osc.stop(t + dur + 0.005);
    };

    scheduleNote(0, 587.33, 0.11, 0.05);
    scheduleNote(0.055, 880, 0.14, 0.055);
  } catch {
    /* ignore audio scheduling errors */
  }
}
