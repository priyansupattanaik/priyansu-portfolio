"""Check the horizontal project row at representative viewport sizes."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

SIZES = (
    (320, 568), (360, 800), (390, 844), (430, 932), (600, 900),
    (768, 1024), (820, 1180), (844, 390), (1024, 768),
    (1280, 800), (1440, 900), (1920, 1080), (2560, 1440),
)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000/")
    parser.add_argument("--screenshots", type=Path)
    args = parser.parse_args()
    if args.screenshots:
        args.screenshots.mkdir(parents=True, exist_ok=True)
    failures = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        for width, height in SIZES:
            page = browser.new_page(viewport={"width": width, "height": height},
                                    is_mobile=width < 600, has_touch=width < 600)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            try:
                page.goto(args.url, wait_until="domcontentloaded", timeout=60000)
                row = page.locator(".work-project-row")
                row.scroll_into_view_if_needed()
                result = row.evaluate("""el => {
                  const cards = [...el.querySelectorAll('.work-project-card')];
                  const rect = el.getBoundingClientRect();
                  return {
                    count: cards.length, width: el.clientWidth, scroll: el.scrollWidth,
                    viewport: innerWidth, document: document.documentElement.scrollWidth,
                    tops: cards.map(c => Math.round(c.getBoundingClientRect().top)),
                    mediaAligned: cards.map(c => {
                      const scene = c.querySelector('.project-stage-scene').getBoundingClientRect();
                      const media = c.querySelector('.work-project-media').getBoundingClientRect();
                      return Math.abs(scene.left - media.left) < 1 && Math.abs(scene.width - media.width) < 1;
                    }),
                    mediaRatios: cards.map(c => {
                      const r = c.querySelector('.project-stage-scene').getBoundingClientRect();
                      return r.width / r.height;
                    }),
                    rowRight: rect.right
                  };
                }""")
                assert result["count"] == 5, result
                assert result["document"] <= result["viewport"] + 1, result
                assert max(result["tops"]) - min(result["tops"]) <= 1, result
                assert all(abs(r - 16/9) < 0.03 for r in result["mediaRatios"]), result
                assert all(result["mediaAligned"]), result
                if width >= 1100:
                    assert result["scroll"] <= result["width"] + 1, result
                else:
                    assert result["scroll"] > result["width"], result
                    row.evaluate("(el) => { el.scrollLeft = el.scrollWidth; }")
                    page.wait_for_function("""() => {
                      const row = document.querySelector('.work-project-row');
                      const last = row.lastElementChild.getBoundingClientRect();
                      return last.right <= row.getBoundingClientRect().right + 2;
                    }""", polling=100)
                if args.screenshots:
                    row.evaluate("(el) => { el.scrollLeft = 0; }")
                    page.wait_for_timeout(500)
                    page.locator(".work-showcase").screenshot(path=str(args.screenshots / f"work-{width}x{height}.png"))
                assert not errors, errors
                print(f"PASS {width}x{height}")
            except Exception as error:
                failures.append(f"{width}x{height}: {error}")
                print("FAIL", failures[-1])
            finally:
                page.close()
        browser.close()
    if failures:
        raise SystemExit("\n".join(failures))

if __name__ == "__main__":
    main()
