# Verify v3 commands

- `pnpm exec eslint src --max-warnings 0` exited 0.
- `pnpm build` exited 0 (Next.js 16.4.5, TypeScript step included).
- `node scripts/audit.mjs` with `AUDIT_URL=http://127.0.0.1:3518` printed `audit passed`. `docs/evidence/verify/audit.json` has `fails` length 0. knip and jscpd printed OK.
- `node scripts/interaction-test.mjs` exited 0. Copy: `docs/evidence/interaction/round-5/report.md`.
- Lighthouse mobile, Edge headless, `docs/evidence/verify-v3/lighthouse-mobile.json`: performance 51, accessibility 100, best-practices 100, seo 100.
- External links: `docs/evidence/verify-v3/links.txt`.
