# Progress

The motion rebuild is on `fix/motion-v2`. Status is PASS. All suites exit 0.

Done and evidenced:

- Old scrub, parallax, sticky hero, drifting grid, and velocity ticker are deleted.
- Mutation suite exit 0, M1-M9 caught. `docs/evidence/interaction/mutation-report.md`.
- Interaction suite exit 0 across Chromium and WebKit at 320, 375, 390, 768, 1024, 1280, 1440, 1920: `docs/evidence/interaction/report.md`.
  - A1: 100% done, 0 forced.
  - P1: 60 fps, 0 long frames, 0 long tasks.
  - D1: parallax 0, 12, 24, 48, 48.
  - T1: mobile menu open/close and touch targets pass.
  - Z1: resize across 320, 768, 1440, 333 without reload passes with zero horizontal overflow and zero layout jump.
  - Q1: visual consistency within 2% of baseline.
- `scripts/audit.mjs` against `pnpm start`: passed (zero overlaps across 8 breakpoints, previews pass, routes 200, knip clean, jscpd clean).
- Lighthouse mobile: Accessibility 100, Best Practices 100, SEO 100, Performance 83 (`docs/evidence/verify/lighthouse.json`).
- Covers start paused. Badge drop is 24px below 1024px. Nav brand hit area is at least 44px. `tokenMs` understands `.12s`.
- Hover card position immunity against in-flight entrance transforms implemented.
- Contact section internal heading overlap resolved.
