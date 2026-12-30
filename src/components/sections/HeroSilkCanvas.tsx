"use client";

import { useEffect, useRef } from "react";

const VERTEX_300 = `#version 300 es
in vec2 aPosition;
out vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const VERTEX_100 = `attribute vec2 aPosition;
varying vec2 vUv;
void main() {
  vUv = aPosition * 0.5 + 0.5;
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

const HEADER_300 = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
#define USE_DERIVATIVES 1
`;

const HEADER_100 = `precision highp float;
varying vec2 vUv;
#define outColor gl_FragColor
`;

const FRAGMENT_BODY = `
uniform vec2 uResolution;
uniform float uTime;
uniform float uDark;
uniform vec2 uPointer;
uniform float uPointerEnergy;
uniform vec2 uBadge;
uniform float uBadgeEnergy;
uniform float uScrollVel;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  /* Quintic fade keeps contour tangents smooth across cell boundaries */
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

/* Four-octave FBM: gentle octave gain keeps folds silky instead of crinkled */
float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.55;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    sum += amp * valueNoise(p);
    p = rot * p * 1.9 + vec2(11.7, 7.3);
    amp *= 0.41;
  }
  return sum;
}

void main() {
  vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float wide = smoothstep(0.92, 1.32, aspect);
  float t = uTime * 0.052;

  vec2 coord = (uv - 0.5) * vec2(aspect, 1.0) * 2.2;

  /* Damped silk ripple around the pointer and coupled badge field */
  vec2 bd = (uv - uBadge) * vec2(max(aspect, 0.9), 1.0);
  float badgeDist2 = dot(bd, bd);
  coord += (uv - uBadge) * exp(-badgeDist2 * 6.5) * (0.04 + 0.08 * uBadgeEnergy);

  vec2 pd = (uv - uPointer) * vec2(aspect, 1.0);
  float pd2 = dot(pd, pd);
  float pdist = length(pd);
  float pointerField = exp(-pd2 * 7.5) * uPointerEnergy;
  coord += (pd / (pdist + 0.06)) *
    sin(pdist * 15.0 - uTime * 0.9) * exp(-pd2 * 6.0) * 0.035 * uPointerEnergy;

  /* Calm left copy column; richness builds toward the hanging badge */
  float horizontalCalm = mix(0.09, 1.0, smoothstep(0.12, 0.48, uv.x));
  float portraitCalm = mix(0.10, 1.0, smoothstep(0.20, 0.60, uv.y));
  float spatial = mix(portraitCalm, horizontalCalm, wide);

  /* Subtle scroll-velocity shear gently bends folds when leaving #hero */
  coord.y += uScrollVel * 0.08 * (0.4 + 0.6 * spatial);

  /* Two-pass broad domain warp, then fine topographic isolines */
  vec2 warpCoord = coord * 0.72;
  vec2 warp = vec2(
    fbm(warpCoord + vec2(0.0, t * 0.65)),
    fbm(warpCoord + vec2(4.8, 1.9) - vec2(t * 0.48, 0.0))
  );
  float n = fbm(coord + (warp - 0.5) * 0.55 + vec2(t * 0.35, -t * 0.22)) * 1.5;

  float level = n * 11.0;
  float contour = abs(fract(n * 11.0) - 0.5);
#ifdef USE_DERIVATIVES
  float aa = clamp(fwidth(level), 0.001, 0.14);
#else
  float aa = clamp(50.0 / max(uResolution.y, 240.0), 0.015, 0.14);
#endif
  float clarity = 1.0 - smoothstep(0.055, 0.13, aa);
  float line = smoothstep(0.5 - aa * 1.1, 0.5 - aa * 0.2, contour) * clarity;

  /* Every fourth contour reads as a slightly stronger silk ridge */
  float majorLevel = level * 0.25;
  float majorContour = abs(fract(majorLevel) - 0.5);
#ifdef USE_DERIVATIVES
  float majorAa = clamp(fwidth(majorLevel), 0.0003, 0.055);
#else
  float majorAa = aa * 0.25;
#endif
  float majorLine = smoothstep(0.5 - majorAa * 1.6, 0.5 - majorAa * 0.3, majorContour) * clarity;

  /* Calm left copy column; richness builds toward the hanging badge */
  float focalGate = mix(smoothstep(0.16, 0.54, uv.y), smoothstep(0.34, 0.66, uv.x), wide);

  float badgeField = exp(-badgeDist2 * 5.6);
  vec2 centered = (uv - 0.5) * vec2(aspect, 1.0);
  float vignette = exp(-dot(centered, centered) * 0.65);

  float richness = spatial * vignette * (0.55 + 0.45 * badgeField);
  /* Lift daylight contours on the right focal zone; keep the left copy column calm */
  float lightFocus = 1.0 + 0.16 * smoothstep(0.38, 0.72, uv.x);
  float lightAlpha = line * richness * mix(0.096, 0.16, badgeField) * lightFocus;
  float darkAlpha = line * richness * mix(0.175, 0.275, badgeField);
  float isoAlpha = mix(lightAlpha, darkAlpha, uDark);
  isoAlpha += majorLine * richness * mix(0.015, 0.055, uDark);

  /* Royal Cobalt sheen only on focal ridges near the badge and pointer */
  float ridgeEnergy = clamp(badgeField * (0.85 + 0.65 * uBadgeEnergy) + pointerField * 1.15, 0.0, 1.5) * focalGate;
  float cobaltLight = (line * 0.72 + majorLine * 0.28) * ridgeEnergy * 0.27;
  float cobaltDark = (line * 0.72 + majorLine * 0.28) * ridgeEnergy * 0.48;
  float cobaltAlpha = min(mix(cobaltLight, cobaltDark, uDark), mix(0.28, 0.54, uDark));

  vec3 slate = mix(vec3(0.059, 0.090, 0.165), vec3(0.882, 0.922, 1.0), uDark);
  vec3 cobalt = vec3(0.184, 0.294, 1.0);
  float alpha = clamp(isoAlpha + cobaltAlpha * (1.0 - isoAlpha), 0.0, 1.0);
  vec3 premul = slate * isoAlpha * (1.0 - cobaltAlpha) + cobalt * cobaltAlpha;

  outColor = vec4(premul, alpha);
}
`;

type GlContext = WebGL2RenderingContext | WebGLRenderingContext;

interface GlState {
  gl: GlContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  shaders: WebGLShader[];
  position: number;
  resolution: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  dark: WebGLUniformLocation | null;
  pointer: WebGLUniformLocation | null;
  pointerEnergy: WebGLUniformLocation | null;
  badge: WebGLUniformLocation | null;
  badgeEnergy: WebGLUniformLocation | null;
  scrollVel: WebGLUniformLocation | null;
}

function compileShader(gl: GlContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createGlState(canvas: HTMLCanvasElement): GlState | null {
  const attrs: WebGLContextAttributes = {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  };
  const gl2 = canvas.getContext("webgl2", attrs);
  const gl: GlContext | null = gl2 ?? canvas.getContext("webgl", attrs);
  if (!gl) return null;

  const isWebGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
  const derivatives = isWebGL2 || gl.getExtension("OES_standard_derivatives") !== null;
  const vertexSource = isWebGL2 ? VERTEX_300 : VERTEX_100;
  const fragmentSource =
    (isWebGL2 ? HEADER_300 : derivatives ? "#extension GL_OES_standard_derivatives : enable\n#define USE_DERIVATIVES 1\n" : "") +
    (isWebGL2 ? "" : HEADER_100) +
    FRAGMENT_BODY;

  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  if (!vertex) return null;
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  if (!fragment) {
    gl.deleteShader(vertex);
    return null;
  }

  const program = gl.createProgram();
  const buffer = gl.createBuffer();
  if (!program || !buffer) {
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    if (program) gl.deleteProgram(program);
    if (buffer) gl.deleteBuffer(buffer);
    return null;
  }

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    gl.deleteProgram(program);
    gl.deleteBuffer(buffer);
    return null;
  }

  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
  gl.clearColor(0, 0, 0, 0);

  return {
    gl,
    program,
    buffer,
    shaders: [vertex, fragment],
    position,
    resolution: gl.getUniformLocation(program, "uResolution"),
    time: gl.getUniformLocation(program, "uTime"),
    dark: gl.getUniformLocation(program, "uDark"),
    pointer: gl.getUniformLocation(program, "uPointer"),
    pointerEnergy: gl.getUniformLocation(program, "uPointerEnergy"),
    badge: gl.getUniformLocation(program, "uBadge"),
    badgeEnergy: gl.getUniformLocation(program, "uBadgeEnergy"),
    scrollVel: gl.getUniformLocation(program, "uScrollVel"),
  };
}

function destroyGlState(state: GlState | null): void {
  if (!state) return;
  const { gl, program, buffer, shaders } = state;
  gl.deleteBuffer(buffer);
  gl.deleteProgram(program);
  shaders.forEach((shader) => gl.deleteShader(shader));
}

/** Raw WebGL2/WebGL1 slow-breathing topographic silk behind the hero copy and badge. */
export function HeroSilkCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (!canvas || !container) return;

    const hero = canvas.closest<HTMLElement>("#hero");
    const root = document.documentElement;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let state: GlState | null = null;
    let disposed = false;
    let contextLost = false;
    let intersecting = true;
    let frame = 0;
    let elapsed = 0;
    let lastNow = 0;

    let targetDark = root.getAttribute("data-theme") === "dark" ? 1 : 0;
    let dark = targetDark;

    let pointerX = 0.76;
    let pointerY = 0.42;
    let targetPointerX = pointerX;
    let targetPointerY = pointerY;
    let pointerEnergy = 0;
    let targetPointerEnergy = 0;

    let badgeX = 0.76;
    let badgeY = 0.42;
    let targetBadgeX = badgeX;
    let targetBadgeY = badgeY;
    let badgeEnergy = 0;

    let scrollVel = 0;
    let lastScrollY = window.scrollY;

    function measureBadgeUv() {
      const badgeEl = hero?.querySelector<HTMLElement>(".badge-drag");
      if (!badgeEl || !container) return;
      const atmoRect = container.getBoundingClientRect();
      if (atmoRect.width <= 0 || atmoRect.height <= 0) return;
      const badgeRect = badgeEl.getBoundingClientRect();
      if (badgeRect.width <= 0 || badgeRect.height <= 0) return;
      targetBadgeX = Math.max(0, Math.min(1, (badgeRect.left + badgeRect.width * 0.5 - atmoRect.left) / atmoRect.width));
      targetBadgeY = Math.max(0, Math.min(1, (badgeRect.top + badgeRect.height * 0.5 - atmoRect.top) / atmoRect.height));
    }

    function resize() {
      if (!canvas || !state || contextLost) return;
      measureBadgeUv();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(container!.clientWidth * dpr));
      const height = Math.max(1, Math.round(container!.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      state.gl.viewport(0, 0, width, height);
      if (motion.matches && intersecting && !document.hidden) draw(0);
    }

    function draw(dt: number) {
      if (!state || contextLost || disposed) return;
      const { gl } = state;
      if (!motion.matches) {
        const clampedDt = Math.min(dt, 50);
        elapsed += clampedDt / 1000;
        const factor = 1 - Math.pow(1 - 0.06, clampedDt / 16.667);
        pointerX += (targetPointerX - pointerX) * factor;
        pointerY += (targetPointerY - pointerY) * factor;
        pointerEnergy += (targetPointerEnergy - pointerEnergy) * (1 - Math.pow(1 - 0.08, clampedDt / 16.667));
        const badgeLerp = 1 - Math.pow(1 - 0.14, clampedDt / 16.667);
        badgeX += (targetBadgeX - badgeX) * badgeLerp;
        badgeY += (targetBadgeY - badgeY) * badgeLerp;
        badgeEnergy *= Math.pow(0.94, clampedDt / 16.667);
        if (badgeEnergy < 0.001) badgeEnergy = 0;
        scrollVel *= Math.exp(-clampedDt / 140);
        if (Math.abs(scrollVel) < 0.001) scrollVel = 0;
        dark += (targetDark - dark) * (1 - Math.exp(-clampedDt / 260));
      } else {
        dark = targetDark;
        pointerEnergy = 0;
        badgeX = targetBadgeX;
        badgeY = targetBadgeY;
        badgeEnergy = 0;
        scrollVel = 0;
      }

      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(state.resolution, canvas!.width, canvas!.height);
      gl.uniform1f(state.time, motion.matches ? 4.2 : elapsed);
      gl.uniform1f(state.dark, dark);
      gl.uniform2f(state.pointer, pointerX, pointerY);
      gl.uniform1f(state.pointerEnergy, pointerEnergy);
      gl.uniform2f(state.badge, badgeX, badgeY);
      gl.uniform1f(state.badgeEnergy, badgeEnergy);
      gl.uniform1f(state.scrollVel, scrollVel);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      const dt = lastNow ? now - lastNow : 16.667;
      lastNow = now;
      draw(dt);
    }

    function stopLoop() {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastNow = 0;
    }

    function sync() {
      if (disposed || contextLost || !state) return;
      const active = intersecting && !document.hidden && !motion.matches;
      if (active) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        stopLoop();
        if (motion.matches && intersecting && !document.hidden) draw(0);
      }
    }

    function init() {
      state = createGlState(canvas!);
      if (!state) return;
      resize();
      if (motion.matches) {
        dark = targetDark;
        draw(0);
      }
      sync();
    }

    function onPointerMove(event: Event) {
      const rect = canvas!.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const pointer = event as PointerEvent;
      targetPointerX = (pointer.clientX - rect.left) / rect.width;
      targetPointerY = (pointer.clientY - rect.top) / rect.height;
      targetPointerEnergy = 1;
    }

    function onPointerLeave() {
      targetPointerEnergy = 0;
    }

    function onBadgeMove() {
      measureBadgeUv();
      if (!motion.matches) {
        badgeEnergy = 1;
      }
    }

    function onScroll() {
      const currentY = window.scrollY;
      const dy = currentY - lastScrollY;
      lastScrollY = currentY;
      if (motion.matches) {
        scrollVel = 0;
        return;
      }
      scrollVel = Math.max(-1.0, Math.min(1.0, scrollVel + dy * 0.006));
    }

    function onThemeChange() {
      targetDark = root.getAttribute("data-theme") === "dark" ? 1 : 0;
      if (motion.matches && state && !contextLost && intersecting && !document.hidden) {
        dark = targetDark;
        draw(0);
      }
    }

    function onLost(event: Event) {
      event.preventDefault();
      contextLost = true;
      stopLoop();
      destroyGlState(state);
      state = null;
    }

    function onRestored() {
      contextLost = false;
      init();
    }

    const themeObserver = new MutationObserver(onThemeChange);
    themeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry.isIntersecting;
        sync();
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(hero ?? container);

    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", onRestored);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    (hero ?? window).addEventListener("pointermove", onPointerMove, { passive: true });
    (hero ?? window).addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("carddesk:badge-move", onBadgeMove);
    window.addEventListener("scroll", onScroll, { passive: true });

    measureBadgeUv();
    badgeX = targetBadgeX;
    badgeY = targetBadgeY;
    init();

    return () => {
      disposed = true;
      stopLoop();
      themeObserver.disconnect();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      (hero ?? window).removeEventListener("pointermove", onPointerMove);
      (hero ?? window).removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("carddesk:badge-move", onBadgeMove);
      window.removeEventListener("scroll", onScroll);
      destroyGlState(state);
      state = null;
    };
  }, []);

  return <canvas ref={canvasRef} className="hero-silk-canvas" aria-hidden="true" />;
}
