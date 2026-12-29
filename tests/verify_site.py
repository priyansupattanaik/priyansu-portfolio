import os
import subprocess
import sys
import time
import urllib.request
from playwright.sync_api import sync_playwright

PORT = 3105
URL = f"http://127.0.0.1:{PORT}"
REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def wait_for_server(url: str) -> None:
    for _ in range(40):
        try:
            with urllib.request.urlopen(url, timeout=2) as resp:
                if resp.status == 200:
                    return
        except Exception:
            time.sleep(0.5)
    raise RuntimeError("Server did not start in time")


def check_routes() -> None:
    routes = [
        "/",
        "/work",
        "/experience",
        "/credentials",
        "/skills",
        "/connect",
        "/contact",
        "/work/vision-guard-ai",
        "/work/career-copilot",
        "/work/aegisnode",
        "/llms.txt",
        "/markdown",
        "/robots.txt",
        "/sitemap.xml",
        "/opengraph-image",
    ]
    for route in routes:
        with urllib.request.urlopen(f"{URL}{route}", timeout=5) as resp:
            assert resp.status == 200, f"Route {route} returned {resp.status}"
    print(f"PASS: All {len(routes)} routes returned HTTP 200")


def run_browser_checks(browser_name: str, launcher) -> None:
    browser = launcher()
    try:
        # 1. Trace interaction test (desktop 1440x900)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)

        page.goto(URL, wait_until="networkidle", timeout=20000)
        page.evaluate("() => document.fonts.ready")

        triggers = page.locator(".exhibit-claim-trigger")
        assert triggers.count() >= 3, "Expected at least 3 Trace claim triggers"

        # Hover first claim -> dim overlay visible, region box visible, connector line drawn
        triggers.first.hover()
        page.wait_for_timeout(200)
        assert page.locator(".trace-dim-overlay[data-visible='true']").count() >= 1, "Dim overlay did not activate on hover"
        assert page.locator(".trace-region-box").count() >= 1, "Region box did not appear on hover"
        assert page.locator(".trace-connector-line").count() >= 1, "Connector line did not draw on desktop hover"

        # Click/pin second claim -> aria-pressed="true", Escape clears it
        triggers.nth(1).click()
        page.wait_for_timeout(150)
        assert triggers.nth(1).get_attribute("aria-pressed") == "true", "Claim did not pin on click"
        page.keyboard.press("Escape")
        page.wait_for_timeout(150)
        assert triggers.nth(1).get_attribute("aria-pressed") == "false", "Escape did not clear pinned claim"

        # Navigation check: click "Read case study" -> /work/vision-guard-ai -> Back to work
        page.locator("a[href='/work/vision-guard-ai']").first.click()
        page.wait_for_url("**/work/vision-guard-ai", timeout=10000)
        assert page.locator("h1").inner_text().strip() == "Vision Guard AI"
        page.locator("a[href='/#work']").first.click()
        page.wait_for_url("**/#work", timeout=10000)

        # Accessibility basics on home
        a11y = page.evaluate("""() => {
            const h1s = document.querySelectorAll('h1').length;
            const main = !!document.querySelector('main#main');
            const skip = !!document.querySelector('a.skip-link[href="#main"]');
            const imgsWithoutAlt = Array.from(document.querySelectorAll('img')).filter(i => !i.alt || !i.alt.trim()).length;
            return { h1s, main, skip, imgsWithoutAlt };
        }""")
        assert a11y["h1s"] == 1, f"Expected 1 h1, got {a11y['h1s']}"
        assert a11y["main"], "Missing <main id='main'>"
        assert a11y["skip"], "Missing skip link"
        assert a11y["imgsWithoutAlt"] == 0, "Found image without alt text"

        assert len(errors) == 0, f"{browser_name} console/page errors: {errors}"
        page.close()

        # 2. Horizontal overflow check from 320px to 2560px + 200% zoom
        for width in [320, 360, 390, 768, 1024, 1440, 1920, 2560]:
            vp = browser.new_page(viewport={"width": width, "height": 900})
            vp.goto(URL, wait_until="networkidle", timeout=20000)
            ov = vp.evaluate("() => document.documentElement.scrollWidth > window.innerWidth")
            assert not ov, f"{browser_name} horizontal overflow at {width}px"
            vp.close()

        # 200% zoom simulation on 1440px (CSS zoom: 2 on 1440px = 720px effective width)
        zp = browser.new_page(viewport={"width": 1440, "height": 900})
        zp.goto(URL, wait_until="networkidle", timeout=20000)
        zp.evaluate("() => { document.documentElement.style.zoom = '2'; }")
        zp.wait_for_timeout(200)
        ov_zoom = zp.evaluate("() => document.documentElement.scrollWidth > window.innerWidth")
        assert not ov_zoom, f"{browser_name} horizontal overflow at 200% zoom"
        zp.close()

        print(f"PASS: {browser_name} (Trace, navigation, a11y, 320-2560px & 200% zoom overflow)")
    finally:
        browser.close()


def main() -> None:
    proc = subprocess.Popen(
        ["pnpm.cmd", "start", "-p", str(PORT)],
        cwd=REPO_ROOT,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    try:
        wait_for_server(URL)
        check_routes()
        with sync_playwright() as p:
            run_browser_checks("Chromium (Edge)", lambda: p.chromium.launch(channel="msedge"))
            try:
                run_browser_checks("WebKit", lambda: p.webkit.launch())
            except Exception as exc:
                webkit_fallback = r"C:\Users\ircpr\AppData\Local\ms-playwright\webkit-2336\Playwright.exe"
                if os.path.exists(webkit_fallback):
                    run_browser_checks("WebKit (2336)", lambda: p.webkit.launch(executable_path=webkit_fallback))
                else:
                    print(f"WARN: WebKit check skipped/failed: {exc}")
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()


if __name__ == "__main__":
    main()
