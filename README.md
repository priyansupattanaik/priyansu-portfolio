# Priyansu Pattanaik Portfolio — Full Stack Developer & Systems Engineer

Dark-only, Apple-inspired, ultra-minimal portfolio built with **React 18 + Vite 5 + TypeScript + Tailwind CSS** (deploy-ready for Vercel and Netlify).

## Core Architecture & Design Philosophy
- **Dark Mode Only:** True black `#000000` base with Apple-night surfaces (`#0A0A0B`), hairline borders `rgba(255, 255, 255, 0.08)`, and single system-blue accent (`#0A84FF`).
- **Typography:** Geist Display & Sans paired with Geist Mono for technical labels and meta data.
- **Interactivity:**
  - Live `Asia/Kolkata` time and metrics meta row.
  - Deep-dive architecture slide-over drawer with 5-phase execution pipelines.
  - Interactive 3D paper certificate stage.
  - Monochrome calm GitHub contribution activity graph.

## Quick start

```bash
npm install
npm run dev            # http://127.0.0.1:8080
npm run typecheck      # Type validation
npm test               # Run Vitest suite
npm run build          # Production build
```

1. Edit Personal info / Skills / Projects / Experience / Certifications / Social links / LinkedIn badge in `src/data/data.tsx`.
2. Profile photo: replace `public/profile-image/me.JPG` with the new photo (same filename, JPG).
3. Commit + push — Netlify rebuilds and deploys (~1 min).

## LinkedIn badge (official builder embed)

Footer renders the official badge from your screenshots: `platform.linkedin.com/badges/js/profile.js` + `LI-profile-badge` div (`data-vanity="priyansupattanaik"`, medium, theme follows site dark/light).
- Lazy-loads on scroll into view; glass link-card fallback if blocked/offline; `noscript` link included.
- CSP in `index.html` allows `platform.linkedin.com` (script/style/img/connect/frame) + `media.licdn.com` images.
- Badge config lives in `src/data/data.tsx` → `linkedinBadge` (vanity/size/theme/show).
