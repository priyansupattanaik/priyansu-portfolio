import base64
import functools
import http.server
import os
import socketserver
import subprocess
import sys
import threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.abspath(os.path.join(ROOT, "..", "..", "public", "projects", "3d"))
SCRATCH_DIR = r"C:\Users\ircpr\.gemini\antigravity\brain\28353479-f9c4-4297-8117-783452b349ad\scratch"
os.makedirs(OUT_DIR, exist_ok=True)
os.makedirs(SCRATCH_DIR, exist_ok=True)

SCENES = [
    "career-copilot",
    "vision-guard-ai",
    "aegisnode",
    "prompt-lab",
    "stockwise",
]
TOTAL_FRAMES = 360
POSTER_FRAME = 90


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "application/javascript",
        ".mjs": "application/javascript",
        ".html": "text/html",
    }

    def log_message(self, format, *args):
        pass


def start_server():
    handler = functools.partial(QuietHandler, directory=ROOT)
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def render_all():
    httpd, port = start_server()
    try:
        with sync_playwright() as p:
            try:
                browser = p.chromium.launch(
                    headless=True,
                    args=["--use-gl=angle", "--use-angle=swiftshader"],
                )
            except Exception:
                browser = p.chromium.launch(
                    channel="msedge",
                    headless=True,
                    args=["--use-gl=angle", "--use-angle=swiftshader"],
                )

            ctx = browser.new_context(viewport={"width": 1280, "height": 800})
            page = ctx.new_page()
            page.on("console", lambda msg: print(f"[browser {msg.type}] {msg.text}", flush=True))
            page.on("pageerror", lambda err: print(f"[pageerror] {err}", flush=True))
            page.on("requestfailed", lambda req: print(f"[reqfailed] {req.url} -> {req.failure}", flush=True))
            page.on("response", lambda res: print(f"[http {res.status}] {res.url}", flush=True) if res.status >= 400 else None)

            for slug in SCENES:
                print(f"Rendering {slug} ({TOTAL_FRAMES} frames)...", flush=True)
                page.goto(f"http://127.0.0.1:{port}/renderer.html?scene={slug}", wait_until="networkidle")
                page.wait_for_function("() => window.__RENDERER_READY__ === true", timeout=15000)

                mp4_path = os.path.join(OUT_DIR, f"{slug}.mp4")
                webm_path = os.path.join(OUT_DIR, f"{slug}.webm")
                poster_path = os.path.join(OUT_DIR, f"{slug}-poster.webp")

                # Pipe JPEG frames directly to ffmpeg for H.264 MP4
                proc = subprocess.Popen(
                    [
                        "ffmpeg",
                        "-y",
                        "-f", "image2pipe",
                        "-vcodec", "mjpeg",
                        "-r", "60",
                        "-i", "-",
                        "-an",
                        "-c:v", "libx264",
                        "-pix_fmt", "yuv420p",
                        "-crf", "22",
                        "-preset", "medium",
                        "-movflags", "+faststart",
                        mp4_path,
                    ],
                    stdin=subprocess.PIPE,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.PIPE,
                )

                for frame in range(TOTAL_FRAMES):
                    data_url = page.evaluate(
                        f"""() => {{
                            window.renderFrame({frame}, {TOTAL_FRAMES});
                            return document.querySelector('canvas').toDataURL('image/jpeg', 0.96);
                        }}"""
                    )
                    jpg_bytes = base64.b64decode(data_url.split(",", 1)[1])
                    proc.stdin.write(jpg_bytes)

                    if frame % 90 == 0:
                        print(f"  {slug}: frame {frame}/{TOTAL_FRAMES}", flush=True)

                    if frame == POSTER_FRAME:
                        poster_url = page.evaluate(
                            "() => document.querySelector('canvas').toDataURL('image/png')"
                        )
                        png_bytes = base64.b64decode(poster_url.split(",", 1)[1])
                        tmp_png = os.path.join(SCRATCH_DIR, f"{slug}-poster.png")
                        with open(tmp_png, "wb") as f:
                            f.write(png_bytes)
                        subprocess.run(
                            [
                                "ffmpeg",
                                "-y",
                                "-i", tmp_png,
                                "-c:v", "libwebp",
                                "-quality", "86",
                                poster_path,
                            ],
                            check=True,
                            stdout=subprocess.DEVNULL,
                            stderr=subprocess.DEVNULL,
                        )

                proc.stdin.close()
                stderr_out = proc.stderr.read().decode("utf-8", errors="ignore")
                ret = proc.wait()
                if ret != 0:
                    raise RuntimeError(f"ffmpeg mp4 failed for {slug}: {stderr_out}")

                # Encode VP9 WebM from the MP4
                subprocess.run(
                    [
                        "ffmpeg",
                        "-y",
                        "-i", mp4_path,
                        "-an",
                        "-c:v", "libvpx-vp9",
                        "-crf", "30",
                        "-b:v", "0",
                        "-row-mt", "1",
                        webm_path,
                    ],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )

                mp4_kb = os.path.getsize(mp4_path) // 1024
                webm_kb = os.path.getsize(webm_path) // 1024
                webp_kb = os.path.getsize(poster_path) // 1024
                print(
                    f"  Done {slug}: mp4={mp4_kb}KB, webm={webm_kb}KB, poster={webp_kb}KB",
                    flush=True,
                )

            # Build 5-panel contact sheet for visual verification
            poster_inputs = [os.path.join(SCRATCH_DIR, f"{s}-poster.png") for s in SCENES]
            sheet_path = os.path.join(SCRATCH_DIR, "contact-sheet-3d.png")
            subprocess.run(
                [
                    "ffmpeg",
                    "-y",
                    *[arg for p in poster_inputs for arg in ("-i", p)],
                    "-filter_complex",
                    "[0:v][1:v][2:v][3:v][4:v]hstack=inputs=5,scale=1920:-1",
                    sheet_path,
                ],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            print(f"Contact sheet saved to {sheet_path}", flush=True)
            browser.close()
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    render_all()
