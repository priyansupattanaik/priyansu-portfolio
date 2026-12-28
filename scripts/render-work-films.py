"""Render the local SVG motion studies into silent, browser-compatible videos.

Requires Python Playwright, Pillow, FFmpeg and the Edge browser.
Run with --preview to inspect a contact sheet before replacing any assets.
"""
from pathlib import Path
import argparse
import io
import subprocess
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "projects" / "films"
SLUGS = ("career-copilot", "prompt-lab", "stockwise", "vision-guard-ai")
FPS, SECONDS = 30, 8

def frame(page, slug, time):
    page.evaluate("([slug, time]) => window.drawWorkFilm(slug, time)", [slug, time])
    return page.screenshot(type="png", animations="disabled")

def render(page, slug):
    mp4 = OUT / f"{slug}.rendering.mp4"
    webm = OUT / f"{slug}.rendering.webm"
    command = [
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "image2pipe", "-vcodec", "png", "-r", str(FPS), "-i", "pipe:0",
        "-map", "0:v", "-an", "-c:v", "libx264", "-threads", "4",
        "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", str(mp4),
        "-map", "0:v", "-an", "-c:v", "libvpx-vp9", "-threads", "4",
        "-row-mt", "1", "-deadline", "good", "-cpu-used", "4",
        "-crf", "30", "-b:v", "0", "-pix_fmt", "yuv420p", str(webm),
    ]
    process = subprocess.Popen(command, stdin=subprocess.PIPE)
    try:
        for index in range(FPS * SECONDS):
            process.stdin.write(frame(page, slug, index / (FPS * SECONDS)))
        process.stdin.close()
        if process.wait() != 0:
            raise RuntimeError(f"FFmpeg failed for {slug}")
    except BaseException:
        process.kill()
        process.wait()
        raise
    poster = Image.open(io.BytesIO(frame(page, slug, 0.68))).convert("RGB")
    poster.save(OUT / f"{slug}-poster.webp", quality=92, method=6)
    mp4.replace(OUT / f"{slug}.mp4")
    webm.replace(OUT / f"{slug}.webm")
    print(f"Rendered {slug}", flush=True)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--preview", action="store_true")
    args = parser.parse_args()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
        page.goto((ROOT / "scripts" / "work-films.html").as_uri())
        if args.preview:
            sheet = Image.new("RGB", (1920, 1080), "#0b0e14")
            for row, slug in enumerate(SLUGS):
                for column, time in enumerate((0.08, 0.32, 0.58, 0.85)):
                    image = Image.open(io.BytesIO(frame(page, slug, time))).resize((480, 270))
                    sheet.paste(image, (column * 480, row * 270))
            sheet.save(ROOT / "scripts" / "work-film-review.png")
        else:
            OUT.mkdir(parents=True, exist_ok=True)
            for slug in SLUGS:
                render(page, slug)
        browser.close()

if __name__ == "__main__":
    main()
