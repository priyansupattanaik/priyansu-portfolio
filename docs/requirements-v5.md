# Requirements v5: Responsive and Compatibility

| ID | Requirement | Verification Method | Evidence Path | Status |
|---|---|---|---|---|
| R01 | Snapshot and branch `fix/responsive` created from clean state | Git branch check | Git log | PASS |
| R02 | Playwright browsers (chromium, webkit, firefox) installed project-locally | `playwright install` | Command output | PASS |
| R03 | Text baseline captured at 1440px wide into `docs/evidence/baseline/text-before-v5.json` | Baseline collection script | `docs/evidence/baseline/text-before-v5.json` | PASS |
| R04 | Device matrix documented in `docs/evidence/device-matrix.md` from actual Playwright devices | Device generation script | `docs/evidence/device-matrix.md` | PASS |
| R05 | Initial responsive diagnosis documented across matrix BEFORE code edits | Baseline diagnostic run | `docs/evidence/responsive-diagnosis.md` | PASS |
| R06 | Viewport meta: width=device-width, initial-scale=1, viewport-fit=cover, no user-scalable=no, no min/max scale | Static check in audit & layout | `src/app/layout.tsx`, `scripts/audit.mjs` | PASS |
| R07 | Theme-color declared matching paper color | Static check in layout & audit | `src/app/layout.tsx` | PASS |
| R08 | `color-scheme: light` declared in meta & CSS root; `text-size-adjust: 100%`; `telephone=no` format detection | Static check in layout & tokens.css | `src/styles/tokens.css`, `src/app/layout.tsx` | PASS |
| R09 | All font sizes and spacing tokens converted to rem (px / 16); borders, shadows, hairlines stay in px; visual match <= 1% | CSS inspection & audit rem check | `src/styles/tokens.css`, `scripts/audit.mjs` | PASS |
| R10 | No layout width uses 100vw; clamp() allows vw for type; hero name fits with 15px classic scrollbars (RV9) | Audit static check & RV9 | `scripts/audit.mjs`, `scripts/responsive-test.mjs` | PASS |
| R11 | Viewport height uses svh for hero min-height (with fallback) and dvh for mobile menu (with 100vh fallback); no 100vh layout | Static check & RV7 dynamic check | `src/styles/globals.css`, `scripts/responsive-test.mjs` | PASS |
| R12 | Safe area variables `--safe-top`, `--safe-right`, `--safe-bottom`, `--safe-left` defined once in tokens.css and used in nav, menu, footer, padding | Static check & RV5 safe area override check | `src/styles/tokens.css`, `scripts/responsive-test.mjs` | PASS |
| R13 | Overflow discipline: min-width: 0 on text flex/grid children, overflow-wrap: anywhere, ticker clipped, badge clipped, lanyard clipped, no fixed width > 280px | Sweep RV2 & RV4 | `src/styles/globals.css`, `scripts/responsive-test.mjs` | PASS |
| R14 | No fixed heights on cards, rows, header bars, chips, tiles; min-height used instead | Audit static check & RV4 | `src/styles/globals.css`, `scripts/audit.mjs` | PASS |
| R15 | Next/font with display swap and size-adjusted fallbacks; verified with fonts blocked (RV8) | RV8 font blocking run | `src/app/layout.tsx`, `scripts/responsive-test.mjs` | PASS |
| R16 | Browserslist added to package.json and compat guide in `docs/compat.md` | `package.json` check & compat doc | `package.json`, `docs/compat.md` | PASS |
| R17 | Pointer & hover: hover rules scoped strictly inside `@media (hover: hover) and (pointer: fine)`; touch-action: manipulation; tap-highlight transparent | Audit static check & RV6 | `src/styles/globals.css`, `scripts/audit.mjs` | PASS |
| R18 | Targets: coarse pointer targets at least 44x44px with 8px spacing; fine pointer at least 32x32px | RV6 target audit | `scripts/responsive-test.mjs` | PASS |
| R19 | Reflow and zoom: 320px reflow (400% zoom) passes with no horizontal scroll; 200% text size passes; WCAG text-spacing override passes | RV4 reflow & text-spacing run | `scripts/responsive-test.mjs` | PASS |
| R20 | Orientation: rotating device maintains layout, menu closes past breakpoint, hover cards close, badge returns to rest, scroll anchored | RV3 orientation run | `scripts/responsive-test.mjs` | PASS |
| R21 | Mobile menu: dialog semantics, aria-expanded/controls, focus trap, Esc/close button/link close, focus return, body scroll lock/restore with overflow hidden on root, overscroll-behavior: contain, safe areas | RV12 mobile menu suite | `src/components/sections/Nav.tsx`, `scripts/responsive-test.mjs` | PASS |
| R22 | Images: next/image with explicit dimensions/aspect-ratio, sizes attribute, no upscaling blur, no 3x waste, lazy card images | RV10 image check | `scripts/responsive-test.mjs` | PASS |
| R23 | Forced colors and dark mode: forced-colors visible borders/outlines and focus ring; prefers-color-scheme dark computed colors unchanged | RV11 color mode suite | `scripts/responsive-test.mjs` | PASS |
| R24 | Nav pill collapse: responsive continuous collapse measuring link widths; collapses to hamburger below collapse point | Measurement run & RV2 | `src/components/sections/Nav.tsx`, `docs/decisions.md` | PASS |
| R25 | Page side padding: clamp(1.25rem, 5vw, 3rem) + safe areas; max-width 80rem up to 1679px, 90rem from 1680px; centered | CSS check & RV2 | `src/styles/globals.css`, `src/styles/tokens.css` | PASS |
| R26 | Multi-column grids: container queries where supported with media query fallbacks; min card width 15rem, cell min 14rem; 1 column below 480px | CSS check & RV2 | `src/styles/globals.css` | PASS |
| R27 | Hero: stack text and badge when columns cannot fit; hero name fits 280–3440px with classic scrollbars; badge scales to 15rem below 480px; badge drag constraints scale so dragging cannot cause scroll | RV2, RV9, and RV6 | `src/styles/globals.css`, `src/components/badge/IdBadge.tsx` | PASS |
| R28 | Short viewports (<500px): nav shrinks vertical padding; hero does not force excessive height; no sticky covers content permanently | RV2 & RV7 short viewport run | `src/styles/globals.css`, `scripts/responsive-test.mjs` | PASS |
| R29 | Large screens (1680–3440px): max-width 90rem centered; dot grid continues; no empty-looking layout | RV2 wide sweep | `src/styles/globals.css`, `scripts/responsive-test.mjs` | PASS |
| R30 | Tablets (768–1279px): two-column rules verified; no text wrapping into <20 chars/line | RV1 & RV2 tablet checks | `src/styles/globals.css`, `scripts/responsive-test.mjs` | PASS |
| R31 | Connect, Skills, Certifications responsive at 280px: wrap without overflow; tickets stack stub below text when <20rem | RV2 & RV4 checks | `src/styles/globals.css`, `scripts/responsive-test.mjs` | PASS |
| R32 | Hover cards: width min(22.5rem, 100% - 2rem); clamped in viewport with 16px margin | RV13 hover card check | `src/components/connect/useHoverCard.ts`, `scripts/responsive-test.mjs` | PASS |
| R33 | Test suite `scripts/responsive-test.mjs` ("test:responsive") running RV1–RV16 | Test execution | `scripts/responsive-test.mjs` | PASS |
| R34 | Mutation test `scripts/responsive-mutation-test.mjs` ("test:responsive-mutation") catching RM1–RM12 | Mutation test execution | `scripts/responsive-mutation-test.mjs` | PASS |
| R35 | Audit script `scripts/audit.mjs` updated with foundation checks, rem checks, no 100vh/100vw, hover media query checks | Audit execution | `scripts/audit.mjs` | PASS |
| R36 | Adversarial audit: at least 10 real defects/untested paths found, fixed, and verified | Adversarial report | `docs/evidence/adversarial-v5/` | PASS |
| R37 | Final delivery: `docs/FINAL_REPORT_V5.md`, contact sheets, real device checklist, git log/status | Final verification | `docs/FINAL_REPORT_V5.md` | PASS |
