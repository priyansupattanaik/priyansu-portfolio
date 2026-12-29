/** Screen-space layout and spring for the Work ribbon. Pure: no DOM or WebGL. */

export type RibbonRect = {
  x: number;
  y: number;
  w: number;
  h: number;
  alpha: number;
};

export type RibbonLayout = {
  gap: number;
  restW: number;
  restH: number;
  stageH: number;
  detailTop: number;
  rects: RibbonRect[];
};

export type Spring = {
  value: number;
  velocity: number;
  target: number;
};

const COUNT_FALLBACK = 5;

export function createSpring(value = 0): Spring {
  return { value, velocity: 0, target: value };
}

/** Slightly overdamped so a zoom settles without bouncing. */
export function stepSpring(spring: Spring, dt: number, reduced: boolean) {
  if (reduced) {
    spring.value = spring.target;
    spring.velocity = 0;
    return;
  }
  const stiffness = 186;
  const damping = 2 * Math.sqrt(stiffness) * 1.04;
  const delta = spring.value - spring.target;
  const accel = -stiffness * delta - damping * spring.velocity;
  spring.velocity += accel * dt;
  spring.value += spring.velocity * dt;
  if (Math.abs(spring.value - spring.target) < 0.0008 && Math.abs(spring.velocity) < 0.008) {
    spring.value = spring.target;
    spring.velocity = 0;
  }
  spring.value = Math.min(1.02, Math.max(-0.02, spring.value));
}

export function ribbonLayout(viewW: number, open: number, selected: number, count = COUNT_FALLBACK, detailH = 220): RibbonLayout {
  const safeW = Math.max(1, viewW);
  const gap = Math.max(8, Math.round(safeW * 0.01));
  const restW = (safeW - gap * (count - 1)) / count;
  const restH = restW * (10 / 16);
  const detail = Math.max(160, detailH);
  const stageH = Math.round(restH + 20 + detail);
  let focusH = stageH - 12;
  let focusW = focusH * (16 / 10);
  if (focusW > safeW - 8) {
    focusW = safeW - 8;
    focusH = focusW * (10 / 16);
  }
  const focusX = (safeW - focusW) / 2;
  const focusY = 8;
  const shown = Math.min(1, Math.max(0, open));
  const others = Math.min(1, Math.max(0, (shown - 0.12) / 0.55));
  const rects: RibbonRect[] = [];
  for (let i = 0; i < count; i++) {
    const restX = i * (restW + gap);
    const picked = i === selected;
    const dir = i < selected ? -1 : 1;
    const w = picked ? restW + (focusW - restW) * shown : restW * (1 - shown * 0.08);
    const h = picked ? restH + (focusH - restH) * shown : restH * (1 - shown * 0.08);
    const x = picked ? restX + (focusX - restX) * shown : restX + (restW - w) / 2 + dir * shown * gap;
    const y = picked ? focusY * shown : (restH - h) / 2;
    rects.push({
      x,
      y,
      w,
      h,
      alpha: picked ? 1 : 1 - others,
    });
  }
  return { gap, restW, restH, stageH, detailTop: restH + 20, rects };
}
