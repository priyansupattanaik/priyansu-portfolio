# Redesign State — "Show the evidence"

- **Branch:** `redesign/show-the-evidence`
- **Worktree:** `D:\My Creations\priyansu-portfolio-redesign` (original `D:\My Creations\priyansu-portfolio` left untouched)
- **Current Phase:** Phase 1 — Audit (completing baseline capture)

## Phase 1 Audit Summary

### Baseline Checks (`D:\My Creations\priyansu-portfolio-redesign`)
- `pnpm lint`: passed (0 warnings)
- `pnpm typecheck`: passed
- `pnpm build`: passed (22 static/dynamic routes)

### Routes That Must Survive
- `/` (Home page)
- `/work`, `/experience`, `/credentials`, `/skills`, `/connect`, `/contact` (existing section routes via `src/app/[section]/page.tsx`)
- `/llms.txt`, `/markdown`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`
- `/opengraph-image`, `/icon`, `/apple-icon`, `/pwa-icon/192`, `/pwa-icon/512`
- `/_not-found`
- **New routes to add:** `/work/career-copilot`, `/work/vision-guard-ai`, `/work/aegisnode`

### Links That Must Survive
- Email: `mailto:priyansupattanaikwork@gmail.com`
- Resume: `/Priyansu_Pattanaik_CV.pdf`
- Socials: LinkedIn, GitHub, X, Wellfound, Medium
- Project repos & live URLs:
  - Career Copilot: `https://github.com/priyansupattanaik/career-copilot`, `https://careercopilotai.vercel.app/`
  - Vision Guard AI: `https://github.com/priyansupattanaik/visionguard-VideoRAG`
  - AegisNode: `https://github.com/priyansupattanaik/aegis-node`, `https://npm-aegisnode.vercel.app/`
  - Prompt LAB: `https://github.com/priyansupattanaik/promptLAB`
  - Stockwise: `https://github.com/priyansupattanaik/stockwise`
- Certification verify URLs: Great Learning (`ZSBQSHNX`), Google Cloud (`F7L29BV6YLSS`), Udemy (`UC-505e4d47-72a9-4ad7-8a6f-c757efeba1c7`)

### Metadata & Accessibility That Must Survive
- `metadataBase`, `title`, `description`, `canonical`, `robots`, `icons`, `openGraph`, `twitter`, JSON-LD (`Person`, `WebSite`, `ProfilePage`)
- Skip link (`#main`), `<main id="main" tabIndex={-1}>`, semantic landmarks, keyboard navigation, `prefers-reduced-motion`, `<noscript>` visibility, WCAG AA contrast, 44px touch targets
