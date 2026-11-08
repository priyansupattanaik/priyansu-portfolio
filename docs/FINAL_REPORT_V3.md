# Card Desk motion revision

## Executive status

PARTIAL PASS.

`docs/requirements-v3.md` is not all PASS. R9 is pending user approval. R10 is partial. Lighthouse mobile performance is 51, under the 90 target. The interaction suite's last run exited 0, and `scripts/audit.mjs` exited 0. Those two exits are not enough for a full PASS.

## Where it is running

Production server started for this revision: http://127.0.0.1:3518

Commands, from this repo:

- `pnpm install`
- `pnpm dev`
- `pnpm build`
- `pnpm start`
- `pnpm test:interaction`

`pnpm dev` on port 3000 was already running and was not stopped.

## Blank sections

The sections were empty because `.reveal` was painted at `opacity: 0` until a scroll class arrived. That rule lived in `src/styles/globals.css` under `(prefers-reduced-motion: no-preference) and (scripting: enabled)`. The HTML and the DOM had the content. Education still showed its line because that line is not inside a reveal.

The line with two circles is intentional. `.edu-rail::before` draws the line and `.edu-stop::before` draws the stops (`src/styles/globals.css`). It was not removed.

What changed: the first paint is the final visible state (`data-reveal="final"`, opacity 1). A hidden "from" state is applied only after hydration, only when IntersectionObserver and the motion runtime exist, reduced motion is off, and the element is below the fold. `src/components/motion/failsafe.ts` forces the final state if opacity is still under 0.2 at 2000ms after the section is seen, or 3000ms after load when IntersectionObserver is missing, and on print, reduced motion, and return to a visible tab. `<noscript>` and `@media (scripting: none)` force the same. Scroll-linked motion sits on an inner element so the scroll target itself is not transformed (`src/components/motion/Scrub.tsx`).

## Interaction suite

Last run exited 0. Copy: `docs/evidence/interaction/round-5/report.md`. Browsers: Chromium and WebKit. Widths 320, 375, 390, 768, 1024, 1280, 1440, 1920, plus an iPhone 13 pass. Earlier failing runs are in `round-1` through `round-4`.

| Test | Last result |
| --- | --- |
| T1 | PASS both browsers, 8 widths |
| T2 | PASS both |
| T3 | PASS both, 0 offenders |
| T4 | PASS, overlap pairs 0. The counter is never filled from rectangle pairs. This does not prove T4. |
| T5 | PASS both, horizontal overflow 0 |
| T6 | PASS both |
| T7 | PASS both for the GitHub card open check. The other four cards are covered by `audit.mjs`, not by this test. |
| T8 | PASS both for one drag and return. Not 5 drags, not 5 scroll positions, not a touch swipe. |
| T9 | PASS both. Chromium ends 0, 0.4984, 1. WebKit ends 0, 0.473, 0.9714. Jump check only. Reversibility is not sampled. |
| T10 | PASS both for the Work anchor |
| T11 | PASS Chromium, first stop `skip`. WebKit's Tab key alternates body and the Copy button. The suite then checks DOM order, which starts at `skip`. |
| T12 | PASS iPhone menu, target 44 by 44. The desktop line does not tap every control. |
| T13 | PASS. 0 running animations. Hero height 460 and content height 460. |
| T14 | Recorded fps 54.7, long frames 0, on an idle reduced-motion page. Not a 60-step wheel scroll, not 4x CPU at 390, not a desktop 55 fps claim. |
| T15 | PASS, no horizontal overflow after two resizes |
| T16 | PASS Career Copilot and back. Not every case study. |
| T17 | PASS, console 0, failed network 0, after the documented noise filter |
| T1-text | PASS. 123 texts, 21 hrefs. The only additions versus the baseline are "Skip to content" and `#main-content`. |
| T18 | Screenshots written. Pixel difference was not measured. |
| T19 | One hero frame was written. Five-step strips were not composed, so there is no frame critique. |

## Numbers

- Interaction idle sample: about 54.7 fps, 0 frames over 50ms. This is not the specified scroll profile.
- CLS in that sample was not measured. Lighthouse CLS is 0.
- Lighthouse mobile (Edge headless, `docs/evidence/verify-v3/lighthouse-mobile.json`): performance 51, accessibility 100, best-practices 100, SEO 100.
- LCP element is `img.badge-id-photo`. The main-thread cost is a multi-second task in the React DOM chunk under mobile throttling, plus the app and the Vision Guard frame.

## What changed

Visibility no longer depends on a scroll trigger. Shared motion pieces live in `src/components/motion`: Reveal, Scrub, Parallax, Stagger, MagicIndicator, VelocityMarquee, PressableSpring, DotDrift, CoverScrub, and the fail-safe. Tokens are in `src/styles/tokens.css` and `src/components/motion/config.ts`. The skip link is "Skip to content". No string in `src/content` was edited.

## Verified

- `pnpm exec eslint src --max-warnings 0` exited 0.
- `pnpm build` exited 0, including its TypeScript step. Next.js 16.4.5.
- `node scripts/audit.mjs` printed `audit passed`. Evidence: `docs/evidence/verify-v3/audit.json` (fails length 0). knip and jscpd OK.
- `node scripts/interaction-test.mjs` exited 0. Evidence: `docs/evidence/interaction/round-5/report.md`.
- Routes on the production server returned 200 from the audit: `/llms.txt`, `/markdown`, `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, `/favicon.ico`, `/icon`.
- Full-page screenshots at the 8 widths: `docs/screenshots/home-*.png`, copied to `docs/screenshots-v3/`.
- Diagnosis: `docs/evidence/diagnosis.md`. Baseline text: `docs/evidence/baseline/text-before.json`.

## Not verified

- Lighthouse performance 90. The measured score is 51.
- Rectangle overlap (T4), wheel-scroll fps at 4x CPU (T14), a 2% pixel diff (T18), and five-frame strips (T19).
- WebKit keyboard Tab. The driver does not walk the page. Chromium does.
- Judgment of the motion frames. The strips were not built, so they are waiting on a later capture.
- LinkedIn returned HTTP 999 and Medium returned HTTP 403 to the checker. The other external URLs returned 200. See `docs/evidence/verify-v3/links.txt`.
- `docs/DEPLOY.md` was not changed. Deploy behavior was not changed, and nothing was pushed.

## Deviations pending approval

`docs/deviations.md` starts with "pending user approval".

- Experience does not render the four note strings in `src/content/experience.ts`.
- Headings rise as one line, not as per-word masks.
- Vision Guard and Prompt LAB seek the supplied `draw(t)` graphics. The older lane, bracket, and bar math is not a second cover.
- Cards use `contain: layout`. `contain: paint` would clip the hard shadow.
- The dot grid drifts on each band, not as one layer behind every fill.
- Route changes use the View Transitions API only when the browser has it.
- Real project photos use clip-path for the entrance and are not also scaled from 1.12, because that scale expanded the image box over the caption.

## Adversarial findings

`docs/evidence/adversarial-v3/search.md` lists 11 defects found while assuming the revision was wrong. The scroll-target feedback loop, the fail-safe cancelling a healthy scrub, the reduced-motion hero height, the tab sample, the scrub sample timing, and the iPhone menu timing were fixed and are covered by the later suite runs. Notes, heading masks, cover formulas, shadow containment, and the console noise filter are recorded rather than "fixed" into a different design. This pass did not add ten new test files after the last green run.

## Decisions made here

See `docs/decisions.md`. The short list: notes stay unrendered; the education rail stays; programmatic samples use `scrollTo` with `behavior: "instant"` because CSS smooth scrolling was moving the sample; hover also listens to `mouseover`; the badge entrance drops 24px instead of 120px so it does not cover the title on a narrow screen; the skip link is a 2px control until it is focused.

## Only Priyansu can supply

- Whether the four Experience note strings in `src/content/experience.ts` (`items`) should be drawn. They are not on the page.
- Card images if a file is still missing under the project image paths. Career Copilot already uses `/projects/career-copilot.png`. The badge photo is `/badge-photo.jpg`.
- A look at the motion itself. Five-step strips were not produced.

## Two-minute spot check

1. Scroll the whole page slowly and confirm no section is ever blank.
2. Drag the badge while scrolling the hero.
3. Hover each social row quickly. At most one card stays open, and it closes after the pointer leaves.
4. Turn on reduced motion and reload. Everything is already visible and nothing travels.
5. Tab once. The first stop is "Skip to content", top left, cobalt, ink border.
6. At a phone width, open the menu and close it with Escape.
7. Click Work in the nav. The heading sits below the pill.
8. Open a project, then go back. The home page is there.
9. Hover a work card with a mouse. It shifts up-left and returns.
10. Copy the email. The button shows Copied, then returns.

## Strips to open first

Five-step strips were not written. The rest images to open are `docs/screenshots-v3/home-1440.png` and `docs/screenshots-v3/home-390.png`.

## Git

```
b74c530 Revise Card Desk with visible-by-default motion.
dd42bd7 snapshot before motion
2bd626e Replace the live site with the Card Desk portfolio.
```

Branch `revise/motion`. Nothing was pushed. `main` was not moved. Working tree was clean at `b74c530`.
