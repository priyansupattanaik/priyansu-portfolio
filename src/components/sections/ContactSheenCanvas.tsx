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
`;

const HEADER_100 = `precision highp float;
varying vec2 vUv;
#define outColor gl_FragColor
`;

const FRAGMENT_BODY = `
uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform float uHover;
uniform float uPulse;
uniform vec2 uRippleOrigin;
uniform float uRippleAge;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  /* Quintic fade keeps the folds silky across cell boundaries */
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

/* Four-octave FBM: gentle octave gain for a liquid, low-contrast field */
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
  float t = uTime * 0.04;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * 2.0;

  /* Expanding coordinate-origin click ripple from Copy / Share buttons */
  float rippleMask = step(0.0001, uRippleAge) * (1.0 - smoothstep(0.75, 1.0, uRippleAge));
  vec2 rd = (uv - uRippleOrigin) * vec2(aspect, 1.0);
  float rDist = length(rd);
  float radius = uRippleAge * 1.35;
  float ring = exp(-pow((rDist - radius) * 14.0, 2.0)) * rippleMask * (1.0 - uRippleAge * 0.65);
  p += (rd / max(rDist, 1e-4)) * ring * 0.045;

  /* Slow domain-warped cobalt silk */
  vec2 warp = vec2(
    fbm(p * 0.75 + vec2(t * 0.6, -t * 0.35)),
    fbm(p * 0.75 + vec2(4.3, 1.7) - vec2(t * 0.45, t * 0.3))
  );
  float field = fbm(p * 0.9 + (warp - 0.5) * 0.85 + vec2(t * 0.35, -t * 0.25));
  float folds = 0.5 + 0.5 * sin((field * 2.4 + warp.x * 0.35) * 6.2831853 + t * 0.8);
  float crest = smoothstep(0.28, 0.92, folds);

  /* Broad studio bias toward the upper-right, keeping the copy column calm */
  float studio = smoothstep(-0.2, 1.15, uv.x * 0.65 + (1.0 - uv.y) * 0.55);

  /* Damped cursor-reactive studio highlight on the contact face */
  vec2 pd = (uv - uPointer) * vec2(aspect, 1.0);
  float pointerLight = exp(-dot(pd, pd) * 4.0) * uHover;

  vec2 centered = (uv - 0.5) * vec2(aspect, 1.0);
  float pulseField = exp(-dot(centered, centered) * 1.1) * uPulse;

  vec3 base = vec3(0.184, 0.294, 1.0);       /* #2f4bff Royal Cobalt */
  vec3 sapphire = vec3(0.106, 0.192, 0.784); /* #1b31c8 deep sapphire */
  vec3 sky = vec3(0.353, 0.471, 1.0);        /* #5a78ff sky-cobalt */
  vec3 white = vec3(1.0);

  vec3 col = mix(base, sapphire, clamp((1.0 - field) * 0.42 + (1.0 - crest) * 0.24, 0.0, 0.46));
  col = mix(col, sky, clamp(crest * (0.14 + 0.20 * studio) + pointerLight * 0.16 + pulseField * 0.14, 0.0, 0.42));
  col += white * (pow(crest, 3.0) * 0.045 * studio + pointerLight * 0.065 + pulseField * 0.05);
  col += sky * ring * 0.28 + white * ring * 0.14;

  /* Ultra-fine anti-banding film grain */
  float grain = (hash21(gl_FragCoord.xy + fract(uTime * 0.13) * 53.0) - 0.5) * 0.03;
  col += grain;

  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

type GlContext = WebGL2RenderingContext | WebGLRenderingContext;

interface GlState {
  gl: GlContext;
  program: WebGLProgram;
  buffer: WebGLBuffer;
  shaders: WebGLShader[];
  resolution: WebGLUniformLocation | null;
  time: WebGLUniformLocation | null;
  pointer: WebGLUniformLocation | null;
  hover: WebGLUniformLocation | null;
  pulse: WebGLUniformLocation | null;
  rippleOrigin: WebGLUniformLocation | null;
  rippleAge: WebGLUniformLocation | null;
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
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "low-power",
  };
  const gl2 = canvas.getContext("webgl2", attrs);
  const gl: GlContext | null = gl2 ?? canvas.getContext("webgl", attrs);
  if (!gl) return null;

  const isWebGL2 = typeof WebGL2RenderingContext !== "undefined" && gl instanceof WebGL2RenderingContext;
  const vertexSource = isWebGL2 ? VERTEX_300 : VERTEX_100;
  const fragmentSource = (isWebGL2 ? HEADER_300 : HEADER_100) + FRAGMENT_BODY;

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

  return {
    gl,
    program,
    buffer,
    shaders: [vertex, fragment],
    resolution: gl.getUniformLocation(program, "uResolution"),
    time: gl.getUniformLocation(program, "uTime"),
    pointer: gl.getUniformLocation(program, "uPointer"),
    hover: gl.getUniformLocation(program, "uHover"),
    pulse: gl.getUniformLocation(program, "uPulse"),
    rippleOrigin: gl.getUniformLocation(program, "uRippleOrigin"),
    rippleAge: gl.getUniformLocation(program, "uRippleAge"),
  };
}

function destroyGlState(state: GlState | null): void {
  if (!state) return;
  const { gl, program, buffer, shaders } = state;
  gl.deleteBuffer(buffer);
  gl.deleteProgram(program);
  shaders.forEach((shader) => gl.deleteShader(shader));
}

const REST_POINTER_X = 0.72;
const REST_POINTER_Y = 0.34;

/** Raw WebGL2/WebGL1 slow liquid-cobalt silk sheen inside the contact card. */
export function ContactSheenCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const face = canvas?.parentElement;
    if (!canvas || !face) return;

    const section = canvas.closest<HTMLElement>("#contact");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let state: GlState | null = null;
    let disposed = false;
    let intersecting = false;
    let frame = 0;
    let lastNow = 0;
    let elapsed = 0;
    let pulse = 0;
    let rippleOriginX = 0.5;
    let rippleOriginY = 0.5;
    let rippleAge = 0;

    let pointerX = REST_POINTER_X;
    let pointerY = REST_POINTER_Y;
    let targetPointerX = pointerX;
    let targetPointerY = pointerY;
    let hover = 0;
    let targetHover = 0;

    function resize() {
      if (!canvas || !state) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(face!.clientWidth * dpr));
      const height = Math.max(1, Math.round(face!.clientHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      state.gl.viewport(0, 0, width, height);
      if (motion.matches) draw(0);
    }

    function draw(dt: number) {
      if (!state || disposed) return;
      const { gl } = state;
      if (!motion.matches) {
        elapsed += Math.min(dt, 50) / 1000;
        const factor = 1 - Math.pow(1 - 0.06, Math.min(dt, 50) / 16.667);
        pointerX += (targetPointerX - pointerX) * factor;
        pointerY += (targetPointerY - pointerY) * factor;
        hover += (targetHover - hover) * factor;
        pulse *= Math.exp(-Math.min(dt, 50) / 180);
        if (pulse < 0.002) pulse = 0;
        if (rippleAge > 0 && rippleAge < 1) {
          rippleAge += Math.min(dt, 50) / 900;
          if (rippleAge >= 1) rippleAge = 0;
        }
      } else {
        pointerX = REST_POINTER_X;
        pointerY = REST_POINTER_Y;
        hover = 0;
        pulse = 0;
        rippleAge = 0;
      }

      gl.uniform2f(state.resolution, canvas!.width, canvas!.height);
      gl.uniform1f(state.time, motion.matches ? 0 : elapsed);
      gl.uniform2f(state.pointer, pointerX, pointerY);
      gl.uniform1f(state.hover, hover);
      gl.uniform1f(state.pulse, pulse);
      gl.uniform2f(state.rippleOrigin, rippleOriginX, rippleOriginY);
      gl.uniform1f(state.rippleAge, rippleAge);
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

    function release() {
      stopLoop();
      destroyGlState(state);
      state = null;
    }

    function sync() {
      if (disposed) return;
      if (!intersecting || document.hidden) {
        release();
        return;
      }
      if (!state) {
        state = createGlState(canvas!);
        if (!state) return;
        resize();
      }
      if (motion.matches) {
        stopLoop();
        draw(0);
      } else if (!frame) {
        frame = requestAnimationFrame(tick);
      }
    }

    function onPointerMove(event: Event) {
      const rect = face!.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const pointer = event as PointerEvent;
      targetPointerX = (pointer.clientX - rect.left) / rect.width;
      targetPointerY = (pointer.clientY - rect.top) / rect.height;
      targetHover = 1;
    }

    function onPointerLeave() {
      targetHover = 0;
      targetPointerX = REST_POINTER_X;
      targetPointerY = REST_POINTER_Y;
    }

    function onContactAction(event: Event) {
      if (motion.matches) return;
      pulse = 1;
      const detail = (event as CustomEvent<{ clientX?: number; clientY?: number }>).detail;
      const rect = face!.getBoundingClientRect();
      if (detail?.clientX != null && detail?.clientY != null && rect.width > 0 && rect.height > 0) {
        rippleOriginX = Math.max(0, Math.min(1, (detail.clientX - rect.left) / rect.width));
        rippleOriginY = Math.max(0, Math.min(1, (detail.clientY - rect.top) / rect.height));
      } else {
        rippleOriginX = 0.5;
        rippleOriginY = 0.5;
      }
      rippleAge = 0.001;
    }

    function onLost(event: Event) {
      event.preventDefault();
      release();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(face);
    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry.isIntersecting;
        sync();
      },
      { rootMargin: "200px", threshold: 0 },
    );
    intersectionObserver.observe(section ?? face);

    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", sync);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    window.addEventListener("carddesk:contact-action", onContactAction);
    face.addEventListener("pointermove", onPointerMove, { passive: true });
    face.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      disposed = true;
      release();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", sync);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      window.removeEventListener("carddesk:contact-action", onContactAction);
      face.removeEventListener("pointermove", onPointerMove);
      face.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="contact-sheen-canvas" aria-hidden="true" />;
}
