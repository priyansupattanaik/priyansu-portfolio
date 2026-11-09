# Progress

The motion rebuild is on `fix/motion-v2`. Read `docs/FINAL_REPORT_V4.md` before continuing. Status is FAIL until the rows below are green.

Done and evidenced:

- Old scrub, parallax, sticky hero, drifting grid, and velocity ticker are deleted.
- Mutation suite exit 0, M1-M9 caught. `docs/evidence/interaction/mutation-report.md`.
- Last interaction report: `docs/evidence/interaction/report.md` (also `round-4/`). A1 43/43 done, 0 forced. P1 60 fps, 0 long frames, 0 long tasks. D1 parallax 0, 12, 24, 48, 48. L1 S1 H1 H2 D1 N1 K1 R1 G1 V1 passed on Chromium at 1440.
- Covers start paused. Badge drop is 24px below 1024px. Nav brand hit area is at least 44px. `tokenMs` understands `.12s`.

Still open:

- Interaction exit 1: T1 menu click flake, Z1 resize (`span.lift-s` scrollWidth 776 at 768, note and skill-tile document jumps), Q1 over 2% against `docs/screenshots-before/`.
- Run the suite without `INTERACTION_FAST`, on Chromium and WebKit, at 320, 375, 390, 768, 1024, 1280, 1440, 1920.
- `scripts/audit.mjs` against `pnpm start`. Then knip and jscpd.
- Lighthouse mobile. Do not invent a score.
- Frame strips in `docs/evidence/interaction/strips/`.
- Do not push. Do not touch `main`. Do not restart a server on port 3000 or 3518.
