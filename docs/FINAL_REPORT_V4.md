# Motion v2 final report

## Executive status

FAIL

The mutation suite exited 0 on its last run (9 of 9 caught). The interaction suite exited 1. `scripts/audit.mjs` was not run against this build, so it has no exit 0 evidence. PASS requires all three to exit 0 and every ledger row to pass. That bar is not met.

Last interaction run: 2026-11-09T04:48:22.832Z, Chromium, `http://127.0.0.1:52005`, report in `docs/evidence/interaction/report.md` and `docs/evidence/interaction/round-4/`.

## Commands

```
pnpm install
pnpm dev
pnpm build
pnpm start
pnpm test:interaction
pnpm test:mutation
```

No production server was left running. Start one with `pnpm build` then `pnpm start`. Do not use port 3000. That dev server belongs to another process.

## Diagnosis

B1. Section bands used oversized absolute `::before` layers (`globals.css` at the snapshot, about lines 62-74) that painted outside the section. The sticky hero (`hero-sticky`, 170svh) sat over later content. Portal hover layers and raw z-index values sat outside the token scale. Detail: `docs/evidence/diagnosis.md`.

What changed: the dot grid is a `background-image` on `html` and on paper sections. Sections are `position: relative` and `isolation: isolate`. Shadows are children with `z-index: -1` inside the card. Fixed elements are the nav and the skip link.

B2. Reveals were either left at rest or snapped to the end by the old fail-safe before a one-shot animation could run. Scroll-scrubbed scenes never played an entrance.

What changed: server HTML is visible. After hydration, below-fold reveals get `data-motion="hidden"`, then one IntersectionObserver sets `data-motion="in"`. `animationend` sets `done` and clears `will-change`. The 2s and 3s fail-safes force only `hidden` elements that are inside the viewport. Last A1 sample: 43 of 43 done, 0 forced.

B3. The sticky hero, scrub transforms, the drifting grid, and the velocity ticker changed document position as you scrolled.

What changed: those paths are deleted. The only site scroll listener is the passive badge parallax in `MotionRoot`, which also sets `data-scrolled`. It is `min(scrollY * 0.12, 48)` and it is off below 1024px and under reduced motion. Last D1 samples: 0, 12, 24, 48, 48.

## Deleted

`CoverScrub`, `DotDrift`, `MagicIndicator`, `Parallax`, `PressableSpring`, `Scrub`, `Stagger`, `VelocityMarquee`, `failsafe.ts`, `gate.ts`, and `PixelLogo3D`. The `three` dependency is gone. `motion` remains only for the badge drag and spring-back. Debug scripts `smoke-motion.mjs`, `smoke-left.mjs`, `diagnose-snapshot.mjs`, and `extra.mjs` are removed.

## Interaction summary

Chromium only. Main loop width 1440. Touch used the iPhone 13 profile. Resize checks used 320, 768, 1440, and 333 without a reload.

| Test | Result |
| --- | --- |
| A1 | PASS. 100% done, 0% forced, 43 reveals |
| L1 O1 C1 X1 S1 | PASS at 1440 |
| B1x F1 H1 H2 D1 N1 K1 R1 | PASS |
| T1 | FAIL. menu did not open on the last run (`menu false/false`). An earlier run in the same session opened and closed it |
| Z1 | FAIL. at 768, scrollWidth 776 from `span.lift-s`. Notes and a skill tile jumped after resize |
| Q1 | FAIL. ticker, work, education, certifications, and skills are over 2%. Hero and experience are exempt |
| P1 | PASS. 60 fps, 0 frames over 50ms, 0 long tasks over 120ms. Three scroll listeners are in the Next.js runtime chunk, not in site source. No non-passive wheel or touchmove listener |
| G1 V1 | PASS |

WebKit was not run. Widths 320, 375, 390, 768, 1024, 1280, and 1920 were not all in the main loop.

## Mutation summary

Last run exited 0. M1 through M9 were caught. Report: `docs/evidence/interaction/mutation-report.md`.

M5 is caught only because the stability probe dispatches a `scroll` event. `scrollTo` does not run listeners before that same `page.evaluate` returns. The 1px limit is unchanged.

## Numbers

- Entrances played: 100% done, 0% forced (43 elements).
- FPS: 60 on a fresh desktop page while wheeling. An earlier sample on a page that had already been resized scored 48 and 51.
- CLS: the 1440 stability pass did not record a CLS over 0.02.
- Lighthouse: not run on this build. No score is claimed.

## Deviations pending approval

See `docs/deviations.md`. The short list: no `contain: paint` (it clips the hard shadow); hero and experience are Q1 exemptions; narrow screens drop the badge 24px instead of 120px so it does not cover the buttons; the resize check is not the full eight-width matrix; WebKit keyboard walking was not used; frame strips were not captured.

## Adversarial notes

A separate subagent was not started. The search was the interaction failures plus a read of `MotionRoot`, the cover iframes, the hero grid, the nav hit area, and the hover-card timer.

Fixed from that search:

1. Vision Guard and Prompt LAB loops ran while the iframe was off screen. They now start paused and run only after a play message.
2. The badge drop of 120px covered the hero buttons at 320px. Below 1024px the drop is 24px.
3. The nav brand link was 46 by 32. Its hit box is now at least 44 by 44. The mark stays 46 by 32.
4. Hover cards opened on a 0.12ms timer because `getComputedStyle` returns `.12s`. `tokenMs` now treats bare seconds as seconds.
5. Hover cards at 390px were placed 1px inside the 16px margin. The extra pixel in the clamp is gone.

Still open, and not given a new mutation yet:

6. Resize without reload moves experience notes and can grow `scrollWidth` by 8px via a hard shadow.
7. Q1 baselines have the fixed nav baked into the section pixels.
8. The phone menu click does not open on every fresh page.
9. Next.js injects scroll listeners the site does not own.
10. Frame strips and a WebKit pass were not produced.

## Decisions

Recorded in `docs/decisions.md`. Experience renders the four strings already stored in `src/content/experience.ts`. The dot grid is a background. One passive scroll listener is shared by the badge and `data-scrolled`. `scroll-behavior` is `auto`.

## Only Priyansu can supply

- A look at the Q1 diffs. The before files are in `docs/screenshots-before/`. The skills plate at 390 includes the nav pill over the AI card.
- Frame-strip judgement. `docs/evidence/interaction/strips/` was not filled.
- Any real card photos that are still missing under the social and project image paths. None were invented.
- Whether the 24px mobile badge drop is acceptable. The 120px drop covered the buttons.

## Two-minute spot check

1. Scroll the whole page slowly and confirm every section animates in once and nothing is blank.
2. Confirm nothing sits on top of text at any scroll position.
3. Scroll up and down and confirm nothing drifts.
4. Hover each social row quickly. At most one card stays open, and it closes after the pointer leaves.
5. Drag the badge. It should spring back, and the page should still scroll if you swipe it on a phone.
6. Turn on reduced motion. Entrances, the ticker, and the badge sway should sit still, and the content should stay visible.
7. Tab once. The first stop is "Skip to content", and it moves focus to `main`.
8. Open a project, then go back. The new page should fade in, and the home scroll position should return on back.
9. At a phone width, open and close the menu. Connect rows should navigate, not pop a hover card.
10. Resize the window while you are halfway down. Confirm the notes and skill tiles do not jump. This is the open Z1 case.

## Strips to open first

None were written. Open `docs/screenshots-before/skills-390.png` first if you want to see why Q1 cannot match that file. The nav pill is inside the section shot.

## Git

Branch `fix/motion-v2`. The commit that contains this report is the newest commit on that branch after this run. Previous commits:

- 14b1ee9 Revise Card Desk with visible-by-default motion.
- b74c530 Revise Card Desk with visible-by-default motion.
- dd42bd7 snapshot before motion

`docs/DEPLOY.md` does not exist, so deploy steps were not changed. Nothing was pushed. `main` was not touched.
