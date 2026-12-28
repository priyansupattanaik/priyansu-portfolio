// Scroll-scrubbed product films. `t` runs from 0 to clips.length.
// WebCodecs frames replace the poster as they decode. The poster stays up
// when VideoDecoder or OffscreenCanvas is missing, so the stage is never blank.

const KEEP = 40;

type ClipState = {
  blobs: Blob[];
  count: number;
  ready: boolean;
};

export type Film = {
  draw: (t: number) => boolean;
  destroy: () => void;
  progress: number;
  ready: boolean;
  error: string | null;
};

type FilmOptions = {
  clips: readonly string[];
  stills?: readonly string[];
  fit?: "cover" | "contain";
};

function workerBody(mp4boxUrl: string) {
  return `importScripts(${JSON.stringify(mp4boxUrl)});
onmessage = async (event) => {
  const { id, url, maxW } = event.data;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(res.status + " " + url);
    const buf = await res.arrayBuffer();
    buf.fileStart = 0;
    const file = MP4Box.createFile();
    const jobs = [];
    let failed = null;
    let dec = null;
    let raw = 0;
    let kept = 0;
    let stride = 1;
    let total = 0;
    let width = 0;
    let height = 0;

    file.onError = (err) => { failed = err; };
    file.onReady = (info) => {
      const tr = info.videoTracks && info.videoTracks[0];
      if (!tr) { failed = new Error("no video track"); return; }
      total = tr.nb_samples || 0;
      if (!total) { failed = new Error("empty video"); return; }
      stride = Math.max(1, Math.round(total / 32));
      let expect = 0;
      for (let n = 0; n < total; n++) if (n % stride === 0 || n === total - 1) expect++;
      const scale = Math.min(1, maxW / tr.video.width);
      width = Math.max(2, Math.round(tr.video.width * scale));
      height = Math.max(2, Math.round(tr.video.height * scale));
      postMessage({ id: id, count: expect });
      dec = new VideoDecoder({
        output: (frame) => {
          const index = raw++;
          const keep = index % stride === 0 || index === total - 1;
          if (keep) {
            const snap = new OffscreenCanvas(width, height);
            const sx = snap.getContext("2d");
            if (sx) sx.drawImage(frame, 0, 0, width, height);
            const i = kept++;
            jobs.push(snap.convertToBlob({ type: "image/jpeg", quality: 0.82 }).then((blob) => {
              postMessage({ id: id, i: i, blob: blob });
            }));
          }
          frame.close();
        },
        error: (err) => { failed = err; },
      });
      const entry = file.getTrackById(tr.id);
      const box = entry.mdia.minf.stbl.stsd.entries.map((item) => item.avcC || item.hvcC || item.vpcC || item.av1C).find(Boolean);
      const ds = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
      box.write(ds);
      const config = {
        codec: tr.codec,
        codedWidth: tr.video.width,
        codedHeight: tr.video.height,
        description: new Uint8Array(ds.buffer, 8),
      };
      try { dec.configure(Object.assign({ hardwareAcceleration: "prefer-hardware" }, config)); }
      catch (err) { dec.configure(config); }
      file.setExtractionOptions(tr.id, null, { nbSamples: 100000 });
      file.start();
    };
    file.onSamples = (_trackId, _user, samples) => {
      if (!dec) return;
      for (const sample of samples) {
        dec.decode(new EncodedVideoChunk({
          type: sample.is_sync ? "key" : "delta",
          timestamp: 1e6 * sample.cts / sample.timescale,
          duration: 1e6 * sample.duration / sample.timescale,
          data: sample.data,
        }));
      }
    };
    file.appendBuffer(buf);
    file.flush();
    if (failed) throw failed;
    if (!dec) throw new Error("decoder missing");
    await dec.flush();
    await Promise.all(jobs);
    dec.close();
    if (failed) throw failed;
    postMessage({ id: id, done: kept });
  } catch (err) {
    postMessage({ id: id, error: String(err && err.message ? err.message : err) });
  }
};`;
}

export function createFilm(canvas: HTMLCanvasElement, options: FilmOptions): Film {
  const { clips, stills = [], fit = "contain" } = options;
  const context = canvas.getContext("2d");
  const clip: ClipState[] = clips.map(() => ({ blobs: [], count: 0, ready: false }));
  const pics = stills.map((src) => {
    const image = new Image();
    image.decoding = "async";
    image.src = src;
    return image;
  });
  const bitmaps = new Map<number, ImageBitmap>();
  const loading = new Set<number>();
  let dead = false;
  let last = 0;
  let dir = 1;
  let worker: Worker | null = null;
  let workerUrl: string | null = null;

  const film: Film = {
    progress: 0,
    ready: false,
    error: null,
    draw,
    destroy,
  };

  const supported = "VideoDecoder" in window && "OffscreenCanvas" in window;
  if (context && supported) {
    const mp4boxUrl = new URL("/vendor/mp4box.all.min.js", window.location.href).href;
    workerUrl = URL.createObjectURL(new Blob([workerBody(mp4boxUrl)], { type: "text/javascript" }));
    worker = new Worker(workerUrl);
    const maxW = window.innerWidth < 900 ? 960 : 1280;
    const next = (id: number) => {
      if (dead || !worker) return;
      if (id < clips.length) {
        const url = new URL(clips[id], window.location.href).href;
        worker.postMessage({ id, url, maxW });
        return;
      }
      film.ready = true;
      worker.terminate();
      worker = null;
    };
    worker.onmessage = (event: MessageEvent<{
      id: number;
      count?: number;
      i?: number;
      blob?: Blob;
      done?: number;
      error?: string;
    }>) => {
      if (dead) return;
      const data = event.data;
      const current = clip[data.id];
      if (!current) return;
      if (typeof data.count === "number") current.count = data.count;
      if (data.blob && typeof data.i === "number") current.blobs[data.i] = data.blob;
      if (data.error) {
        film.error = data.error;
        current.ready = true;
        next(data.id + 1);
      }
      if (typeof data.done === "number") {
        current.count = data.done;
        current.ready = true;
        next(data.id + 1);
      }
      const sum = clip.reduce((total, item) => {
        if (item.ready) return total + 1;
        if (!item.count) return total;
        const have = item.blobs.reduce((n, blob) => n + (blob ? 1 : 0), 0);
        return total + have / item.count;
      }, 0);
      film.progress = sum / clips.length;
      canvas.dataset.filmProgress = film.progress.toFixed(3);
    };
    next(0);
  } else if (!supported) {
    film.error = "WebCodecs missing: showing stills";
  }

  function keyOf(k: number, i: number) {
    return k * 1e5 + i;
  }

  function position(key: number) {
    const k = Math.floor(key / 1e5);
    const span = Math.max(1, clip[k].count - 1);
    return k + (key % 1e5) / span;
  }

  function trim() {
    if (bitmaps.size <= KEEP) return;
    const ranked = [...bitmaps.keys()].sort((a, b) => Math.abs(position(b) - last) - Math.abs(position(a) - last));
    for (const key of ranked.slice(0, bitmaps.size - KEEP)) {
      bitmaps.get(key)?.close();
      bitmaps.delete(key);
    }
  }

  function get(k: number, i: number) {
    if (i < 0 || i >= clip[k].count) return;
    const key = keyOf(k, i);
    const cached = bitmaps.get(key);
    if (cached) {
      bitmaps.delete(key);
      bitmaps.set(key, cached);
      return cached;
    }
    const blob = clip[k].blobs[i];
    if (!blob || loading.has(key) || dead) return;
    loading.add(key);
    createImageBitmap(blob).then((bitmap) => {
      loading.delete(key);
      if (dead) {
        bitmap.close();
        return;
      }
      bitmaps.set(key, bitmap);
      trim();
    }).catch(() => {
      loading.delete(key);
    });
  }

  function sourceSize(image: CanvasImageSource) {
    if ("naturalWidth" in image && image.naturalWidth) {
      return { width: image.naturalWidth, height: image.naturalHeight };
    }
    if ("displayWidth" in image) return { width: image.displayWidth, height: image.displayHeight };
    const width = "width" in image ? Number(image.width) : 0;
    const height = "height" in image ? Number(image.height) : 0;
    return { width, height };
  }

  function paint(image: CanvasImageSource, mode: "cover" | "contain", alpha: number) {
    if (!context) return false;
    const { width: iw, height: ih } = sourceSize(image);
    if (!iw || !ih) return false;
    const width = canvas.width;
    const height = canvas.height;
    const scale = mode === "contain" ? Math.min(width / iw, height / ih) : Math.max(width / iw, height / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    context.globalAlpha = alpha;
    context.drawImage(image, (width - dw) / 2, (height - dh) / 2, dw, dh);
    context.globalAlpha = 1;
    return true;
  }

  function draw(t: number) {
    if (!context || dead) return false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = canvas.clientWidth;
    const cssH = canvas.clientHeight;
    if (cssW < 2 || cssH < 2) return false;
    const width = Math.round(cssW * dpr);
    const height = Math.round(cssH * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const clamped = Math.min(clips.length, Math.max(0, t));
    if (clamped !== last) dir = clamped > last ? 1 : -1;
    last = clamped;
    const unit = clamped >= clips.length ? clips.length - 1e-4 : clamped;
    const k = Math.min(clips.length - 1, Math.floor(unit));
    const current = clip[k];
    const span = Math.max(1, current.count - 1);
    const x = (unit - k) * span;
    const i = Math.min(Math.max(0, current.count - 1), Math.floor(x));
    const mix = x - Math.floor(x);
    context.fillStyle = "#171d28";
    context.fillRect(0, 0, width, height);
    const poster = pics[k];
    if (poster?.complete) paint(poster, "cover", 1);
    if (current.count > 0) {
      for (let step = 1; step <= 6; step += 1) {
        const ahead = i + step * dir;
        if (ahead >= 0 && ahead < current.count) get(k, ahead);
      }
      let frame = get(k, i);
      for (let step = 1; !frame && step < 12; step += 1) {
        frame = bitmaps.get(keyOf(k, i - step)) || bitmaps.get(keyOf(k, i + step));
      }
      if (frame) {
        paint(frame, fit, 1);
        const next = mix > 0.01 && i + 1 < current.count ? get(k, i + 1) : undefined;
        if (next) paint(next, fit, mix);
        canvas.dataset.filmFrame = "decoded";
        return true;
      }
    }
    canvas.dataset.filmFrame = poster?.complete ? "poster" : "pending";
    return Boolean(poster?.complete && poster.naturalWidth);
  }

  function destroy() {
    dead = true;
    worker?.terminate();
    worker = null;
    if (workerUrl) URL.revokeObjectURL(workerUrl);
    workerUrl = null;
    for (const bitmap of bitmaps.values()) bitmap.close();
    bitmaps.clear();
    loading.clear();
  }

  return film;
}
