"use client";

import { useEffect, useRef } from "react";

const vertexSource = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = (position + 1.0) * 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const fragmentSource = `
precision mediump float;
uniform sampler2D image;
uniform float progress;
varying vec2 uv;
void main() {
  vec4 sampleColor = texture2D(image, uv);
  float revealed = 1.0 - smoothstep(progress, progress + 0.025, uv.x);
  gl_FragColor = vec4(sampleColor.rgb * mix(0.18, 1.0, revealed), 1.0);
}`;

export function WebGLSpectrogram({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
    if (navigator.hardwareConcurrency <= 4 || (memory !== undefined && memory <= 4)) return;

    let intersecting = false;
    let completed = false;
    let disposed = false;
    let frame = 0;
    let release: (() => void) | undefined;
    let pendingImage: HTMLImageElement | undefined;

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (pendingImage) {
        pendingImage.onload = null;
        pendingImage.onerror = null;
        pendingImage = undefined;
      }
      release?.();
      release = undefined;
      canvas!.hidden = true;
    }

    function start() {
      if (disposed || completed || release || !intersecting || document.hidden || motion.matches) return;
      const gl = canvas!.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
      if (!gl) return;
      const shaders: WebGLShader[] = [];
      const program = gl.createProgram();
      const buffer = gl.createBuffer();
      const texture = gl.createTexture();
      release = () => {
        gl.deleteTexture(texture);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        shaders.forEach(shader => gl.deleteShader(shader));
      };

      function compile(type: number, source: string) {
        const shader = gl!.createShader(type);
        if (!shader) return null;
        shaders.push(shader);
        gl!.shaderSource(shader, source);
        gl!.compileShader(shader);
        return gl!.getShaderParameter(shader, gl!.COMPILE_STATUS) ? shader : null;
      }

      const vertex = compile(gl.VERTEX_SHADER, vertexSource);
      const fragment = compile(gl.FRAGMENT_SHADER, fragmentSource);
      if (!program || !buffer || !texture || !vertex || !fragment) {
        stop();
        return;
      }
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        stop();
        return;
      }
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const position = gl.getAttribLocation(program, "position");
      gl.enableVertexAttribArray(position);
      gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(program, "image"), 0);
      const progress = gl.getUniformLocation(program, "progress");
      const image = new Image();
      pendingImage = image;
      image.onload = () => {
        pendingImage = undefined;
        if (disposed || document.hidden || motion.matches || !intersecting) {
          stop();
          return;
        }
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
        gl.viewport(0, 0, canvas!.width, canvas!.height);
        const started = performance.now();
        function draw(now: number) {
          const amount = Math.min(1, (now - started) / 480);
          gl!.uniform1f(progress, amount);
          gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
          canvas!.hidden = false;
          if (amount < 1) {
            frame = requestAnimationFrame(draw);
          } else {
            completed = true;
            stop();
          }
        }
        frame = requestAnimationFrame(draw);
      };
      image.onerror = stop;
      image.src = "/projects/forestguard-spectrogram.webp";
    }

    function sync() {
      if (document.hidden || motion.matches || !intersecting) stop();
      else start();
    }
    function onLost(event: Event) {
      event.preventDefault();
      stop();
    }
    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas.parentElement!);
    canvas.addEventListener("webglcontextlost", onLost);
    canvas.addEventListener("webglcontextrestored", sync);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", sync);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, [active]);

  return <canvas ref={canvasRef} className="forest-webgl" width={560} height={216} hidden aria-hidden="true" />;
}
