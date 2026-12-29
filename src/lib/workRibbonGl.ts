/** One WebGL2 context draws every Work film plane. Textures upload once. */

export type RibbonGl = {
  resize: (cssW: number, cssH: number) => void;
  draw: (rects: { x: number; y: number; w: number; h: number; alpha: number }[], tilt: number) => void;
  lost: () => boolean;
  dispose: () => void;
};

const VERT = `#version 300 es
layout(location=0) in vec2 aCorner;
uniform vec4 uRect;
uniform vec2 uView;
uniform float uTilt;
out vec2 vUv;
void main() {
  vec2 size = uRect.zw;
  vec2 local = aCorner * size;
  float bend = (aCorner.x - 0.5) * uTilt * size.x;
  vec2 px = uRect.xy + local + vec2(0.0, bend * (1.0 - aCorner.y));
  vec2 clip = vec2((px.x / uView.x) * 2.0 - 1.0, 1.0 - (px.y / uView.y) * 2.0);
  gl_Position = vec4(clip, 0.0, 1.0);
  vUv = aCorner;
}`;

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uSize;
uniform float uAlpha;
uniform float uRadius;
uniform float uAspect;
out vec4 outColor;
void main() {
  vec2 halfSize = uSize * 0.5;
  vec2 p = vUv * uSize - halfSize;
  float rad = min(uRadius, min(halfSize.x, halfSize.y) - 1.0);
  vec2 box = abs(p) - (halfSize - vec2(rad));
  float dist = length(max(box, 0.0)) + min(max(box.x, box.y), 0.0) - rad;
  float mask = 1.0 - smoothstep(-0.8, 0.9, dist);
  if (mask <= 0.0) discard;
  float quadAspect = uSize.x / max(uSize.y, 1.0);
  float aspect = max(uAspect, 0.01);
  vec2 uv = vUv;
  if (quadAspect > aspect) {
    float span = aspect / quadAspect;
    uv.x = (vUv.x - 0.5) * span + 0.5;
  } else {
    float span = quadAspect / aspect;
    uv.y = (vUv.y - 0.5) * span + 0.5;
  }
  vec4 tex = texture(uTex, uv);
  outColor = vec4(tex.rgb, tex.a * mask * uAlpha);
}`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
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

function solidTexture(gl: WebGL2RenderingContext, r: number, g: number, b: number) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

function uploadImage(gl: WebGL2RenderingContext, tex: WebGLTexture, image: HTMLImageElement | HTMLCanvasElement) {
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}

async function loadImage(url: string) {
  const image = new Image();
  image.decoding = "async";
  const ready = new Promise<HTMLImageElement>((resolve, reject) => {
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(url));
  });
  image.src = url;
  return ready;
}

function visionPlate() {
  const plate = document.createElement("canvas");
  plate.width = 1280;
  plate.height = 800;
  const ctx = plate.getContext("2d");
  if (!ctx) return plate;
  ctx.fillStyle = "#101820";
  ctx.fillRect(0, 0, plate.width, plate.height);
  ctx.strokeStyle = "#b7d9f2";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  const marks: [number, number, number, number][] = [
    [430, 210, 1, 1],
    [850, 210, -1, 1],
    [430, 590, 1, -1],
    [850, 590, -1, -1],
  ];
  for (const [x, y, sx, sy] of marks) {
    ctx.beginPath();
    ctx.moveTo(x + sx * 120, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + sy * 120);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(640, 400, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(640, 400, 10, 0, Math.PI * 2);
  ctx.fillStyle = "#b7d9f2";
  ctx.fill();
  return plate;
}

async function loadPlate(url: string) {
  if (url.includes("vision-guard")) return visionPlate();
  return loadImage(url);
}

export async function createRibbonGl(
  canvas: HTMLCanvasElement,
  urls: string[],
  onPlate?: (index: number) => void,
): Promise<RibbonGl | null> {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: false,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const vert = compile(gl, gl.VERTEX_SHADER, VERT);
  const frag = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  if (!vert || !frag) return null;
  const program = gl.createProgram();
  if (!program) return null;
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(program);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const uniforms = {
    rect: gl.getUniformLocation(program, "uRect"),
    view: gl.getUniformLocation(program, "uView"),
    tilt: gl.getUniformLocation(program, "uTilt"),
    size: gl.getUniformLocation(program, "uSize"),
    alpha: gl.getUniformLocation(program, "uAlpha"),
    radius: gl.getUniformLocation(program, "uRadius"),
    aspect: gl.getUniformLocation(program, "uAspect"),
    tex: gl.getUniformLocation(program, "uTex"),
  };
  const textures = urls.map((_, index) => solidTexture(gl, 16 + index * 8, 22, 32));
  const aspects = urls.map((url) => (url.includes("vision-guard") ? 1280 / 800 : 16 / 9));
  let dead = false;
  const onLost = (event: Event) => {
    event.preventDefault();
    dead = true;
  };
  canvas.addEventListener("webglcontextlost", onLost);

  void Promise.all(urls.map(async (url, index) => {
    try {
      const image = await loadPlate(url);
      if (dead) return;
      const tex = textures[index];
      const width = image instanceof HTMLCanvasElement ? image.width : image.naturalWidth;
      const height = image instanceof HTMLCanvasElement ? image.height : image.naturalHeight;
      if (width > 0 && height > 0) aspects[index] = width / height;
      if (tex) uploadImage(gl, tex, image);
      onPlate?.(index);
    } catch {
      /* Keep the flat fallback color. */
    }
  }));

  let viewW = 1;
  let viewH = 1;
  let dpr = 1;

  return {
    resize(cssW: number, cssH: number) {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(cssW * dpr));
      const h = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      }
      viewW = cssW;
      viewH = cssH;
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(rects, tilt) {
      if (dead) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uniforms.view, viewW, viewH);
      gl.uniform1i(uniforms.tex, 0);
      const order = rects.map((_, index) => index).sort((a, b) => rects[a].alpha - rects[b].alpha);
      for (const index of order) {
        const rect = rects[index];
        const tex = textures[index];
        if (!rect || !tex || rect.w < 1 || rect.h < 1) continue;
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform4f(uniforms.rect, rect.x, rect.y, rect.w, rect.h);
        gl.uniform2f(uniforms.size, rect.w, rect.h);
        gl.uniform1f(uniforms.alpha, rect.alpha);
        gl.uniform1f(uniforms.radius, 12);
        gl.uniform1f(uniforms.aspect, aspects[index] ?? 16 / 9);
        gl.uniform1f(uniforms.tilt, index === order[order.length - 1] ? tilt : 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
    },
    lost: () => dead,
    dispose() {
      canvas.removeEventListener("webglcontextlost", onLost);
      for (const tex of textures) gl.deleteTexture(tex);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vert);
      gl.deleteShader(frag);
    },
  };
}
