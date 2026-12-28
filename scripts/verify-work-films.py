"""Verify the horizontal Work row, playback, fullscreen and fallback."""
import argparse
from playwright.sync_api import sync_playwright

NAMES = ("Career Copilot", "Vision Guard AI", "AegisNode", "Prompt LAB", "Stockwise")

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://localhost:3000/")
    args = parser.parse_args()
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="no-preference")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(args.url, wait_until="domcontentloaded", timeout=60000)
        row = page.locator(".work-project-row")
        row.scroll_into_view_if_needed()
        cards = row.locator(".work-project-card")
        assert cards.count() == len(NAMES)
        for name in NAMES:
            card = row.get_by_role("article", name=name)
            card.locator("video").scroll_into_view_if_needed()
            page.wait_for_function("""name => {
              const card = [...document.querySelectorAll('.work-project-card')].find(c => c.getAttribute('aria-label') === name);
              const v = card?.querySelector('video');
              return v && v.readyState >= 2 && !v.paused && v.currentTime > 0;
            }""", arg=name, timeout=20000)
            print("PASS playback:", name)
        card = row.get_by_role("article", name=NAMES[0])
        card.get_by_role("button", name="Pause Career Copilot motion").click()
        assert card.locator("video").evaluate("(v) => v.paused")
        card.get_by_role("button", name="Play Career Copilot motion").click()
        page.wait_for_function("() => !document.querySelector('.work-project-card video').paused")
        card.get_by_role("button", name="View Career Copilot fullscreen").click()
        page.wait_for_function("document.fullscreenElement !== null")
        page.evaluate("document.exitFullscreen()")
        page.wait_for_function("document.fullscreenElement === null")
        print("PASS pause/resume and fullscreen")
        assert not errors, errors
        page.close()

        reduced = browser.new_page(viewport={"width": 1440, "height": 900}, reduced_motion="reduce")
        reduced.goto(args.url, wait_until="domcontentloaded", timeout=60000)
        reduced.locator(".work-project-row").scroll_into_view_if_needed()
        reduced.locator(".work-project-card .stage-film-poster").first.wait_for()
        assert reduced.locator(".work-project-card video").count() == 0
        reduced.get_by_role("button", name="Play Career Copilot motion").click()
        reduced.wait_for_function("() => { const v = document.querySelector('.work-project-card video'); return v && !v.paused && v.currentTime > 0; }")
        print("PASS reduced-motion poster and opt-in")
        reduced.close()

        fallback = browser.new_page(viewport={"width": 1440, "height": 900})
        fallback.route("**/projects/films/*.webm*", lambda route: route.abort())
        fallback.goto(args.url, wait_until="domcontentloaded", timeout=60000)
        fallback.locator(".work-project-row").scroll_into_view_if_needed()
        fallback.wait_for_function("""() => {
          const v = document.querySelector('.work-project-card video');
          return v?.currentSrc && new URL(v.currentSrc).pathname.endsWith('.mp4') && v.readyState >= 2;
        }""", timeout=20000)
        print("PASS MP4 fallback")
        fallback.close()
        browser.close()

if __name__ == "__main__":
    main()
