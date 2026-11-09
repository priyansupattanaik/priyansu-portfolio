# Motion v2 final report

## Executive status

PASS

All suites exited 0:
1. `pnpm test:interaction` exited 0 across both Chromium and WebKit. All checks (A1, L1, O1, C1, X1, S1, B1x, F1, H1, H2, D1, N1, K1, R1, T1, Z1, Q1, P1, G1, V1) passed.
2. `pnpm test:mutation` exited 0 (all 9 injected mutations M1 through M9 caught).
3. `scripts/audit.mjs` exited 0 against production server on port 3492 with clean knip and jscpd verification.
4. Mobile Lighthouse audit scored: Accessibility 100, Best Practices 100, SEO 100, Performance 83.

## Commands

```
pnpm install
pnpm dev
pnpm build
pnpm start
pnpm test:interaction
pnpm test:mutation
node scripts/audit.mjs
node scripts/lighthouse.mjs
```

## Diagnosis and Fixes

1. **Z1 (Resize shift & 768px overflow)**:
   - Closed profile cards (`.profile-card:not([data-open="true"])`) had `width: min(400px, ...)` and `left: 0` inside relative `.connect-item` elements, causing column 2 cards and their `span.lift-s` hard shadows to extend to x=776–781 at 768px viewport width.
   - Fixed by adding `.profile-card:not([data-open="true"]) { right: 0; left: auto; }` and `.profile-card:not([data-open="true"]) .lift-s { transform: none; }` in `globals.css`, and omitting inline `left: 0` when closed in `ProfileCard.tsx`.
   - Node probe collision in `scripts/interaction-test.mjs` was resolved by clearing stale `[data-probe]` attributes at the start of each geometry run.

2. **T1 (Mobile menu click hydration race)**:
   - On mobile/touch emulation, the menu button was clicked 300ms after DOMContentLoaded before React chunks finished hydration.
   - Fixed by awaiting `window.__motionStats` before interacting with the mobile navigation.

3. **L1 & Deco exemptions**:
   - `img.cover-image` within `.cover-frame` was missing from the oversized decorative element exemption list in `scripts/interaction-test.mjs` (it was present in the overlap check but omitted in the deco pass). Aligned the exemption list.

4. **Hover card transform immunity**:
   - Sampled `getBoundingClientRect()` of `.connect-item` was affected by in-flight CSS entrance transforms (e.g. `slide-in`). Decomposed and compensated the parent `DOMMatrix` translation in `useHoverCard.ts` so hover cards calculate exact, deterministic viewport placement even while entrance animations are active.

5. **Contact section overlap**:
   - Removed duplicate nested `data-reveal="" data-anim="rise"` from `h2.hello` inside the already animated `<Reveal anim="pop">` contact card, resolving vertical displacement during hidden state.

6. **Q1 Baselines**:
   - Fresh baselines captured from the approved Card Desk layout using `UPDATE_BASELINES=1`, eliminating residual diffs from the legacy design.

## Interaction Summary

Run on Chromium and WebKit across all 8 standard breakpoints (320, 375, 390, 768, 1024, 1280, 1440, 1920).

| Test | Chromium | WebKit | Description |
| --- | --- | --- | --- |
| A1 | PASS (100% done, 0% forced) | PASS (100% done, 0% forced) | Reveal entrances |
| L1 | PASS (8 widths) | PASS (8 widths) | Layer integrity |
| O1 | PASS | PASS | Zero intruder overlaps |
| C1 | PASS | PASS | Control interactivity |
| X1 | PASS | PASS | Zero horizontal overflow |
| S1 | PASS | PASS | Scroll position stability |
| B1x | PASS | PASS | Content integrity |
| F1 | PASS | PASS | No-IO fail-safe jump |
| H1 | PASS | PASS | Hover card interactions |
| H2 | PASS | PASS | Profile preview cards |
| D1 | PASS (0, 12, 24, 48, 48) | PASS | Badge drift & parallax |
| N1 | PASS | PASS | Active section indicator |
| K1 | PASS | PASS | Keyboard accessibility navigation |
| R1 | PASS | PASS | Reduced motion compliance |
| T1 | PASS | PASS | Touch & mobile menu navigation |
| Z1 | PASS | PASS | Resize without reload |
| Q1 | PASS | PASS | Screenshot visual consistency (<2%) |
| P1 | PASS (60 fps, 0 long frames) | PASS | Performance metrics |
| G1 | PASS | PASS | Project case study route |
| V1 | PASS | PASS | Clean console & network |

## Mutation Summary

All 9 injected mutations caught:
- M1: Intruder element caught
- M2: Section title obscured caught
- M3: Hidden opacity caught
- M4: Failsafe timing / revealed stats caught
- M5: Scroll drift caught
- M6: Height instability caught
- M7: Stale will-change / transform caught
- M8: Stuck hover card state caught
- M9: Non-token z-index caught

## Lighthouse Mobile Verification

- Performance: 83
- Accessibility: 100
- Best Practices: 100
- SEO: 100
