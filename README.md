# Priyansu Pattanaik — Studio Portfolio

> Personal portfolio built to production-grade "Dark-tech / Apple keynote" design standards. Near-black canvas, hairline borders, mono metadata, restrained accent, and cinematic physics motion.

---

## ⚡ Quickstart

```bash
# Install pinned dependencies
npm install

# Start local development server with Turbopack
npm run dev

# Production build and typecheck
npm run build
```

Open [http://localhost:3000](http://localhost:3000) to view the live site.

---

## 🛠️ Stack & Architecture

| Layer | Technology | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Framework** | Next.js (App Router, RSC) | `^15.2.4` | Server components first, static prerendering |
| **Runtime** | React / React DOM | `^19.0.0` | Latest concurrent UI engine |
| **Language** | TypeScript | `^5.8.2` | Strict mode enabled, zero `any` |
| **Styling** | Tailwind CSS v4 | `^4.0.9` | CSS-first `@theme` design tokens in `globals.css` |
| **Animation** | Motion (motion.dev) | `^12.4.7` | Physics-driven easing, centralized tokens (`ease.ts`) |
| **Smooth Scroll** | Lenis | `^1.1.20` | Native-feeling lerp 0.1 scroll, reduced-motion bypass |
| **Theming** | next-themes | `^0.4.4` | Dark / Light mode with View Transitions circular reveal |
| **Command Palette** | cmdk | `^1.0.4` | Accessible ⌘K palette with quick navigation & actions |
| **Hero Shader** | @paper-design/shaders-react | `^0.0.12` | WebGL canvas shader with dynamic import & fallback |
| **Icons** | Lucide React + Inline Brand SVGs | Latest | Hand-crafted SVG icons for developer tools |

---

## 📁 Folder Structure

```
├── public/
│   ├── certifications/       # Verified certification credentials & renders
│   ├── project-image/        # High-res WebP project showcases
│   ├── resume/               # Official downloadable PDF résumé
│   ├── index.md              # Plain-text site mirror
│   └── llms.txt              # Agent discoverability standard
├── src/
│   ├── app/
│   │   ├── globals.css       # Tailwind v4 @theme & CSS design tokens
│   │   ├── icon.svg          # Monogram favicon
│   │   ├── layout.tsx        # Root layout, fonts, providers, JSON-LD schema
│   │   ├── manifest.ts       # PWA Webmanifest
│   │   ├── not-found.tsx     # Custom styled 404 page
│   │   ├── opengraph-image.tsx # Edge dynamic OG preview card
│   │   ├── page.tsx          # Single-page assembly (8 sections)
│   │   ├── robots.ts         # Dynamic robots.txt
│   │   └── sitemap.ts        # Dynamic sitemap.xml
│   ├── components/
│   │   ├── icons/            # Hand-crafted inline brand SVGs
│   │   ├── layout/           # Navbar, Footer, Cursor, Loader, Palette, Progress, Grain
│   │   ├── motion/           # Motion primitives: Reveal, TextReveal, Counter, Marquee, Magnetic, Parallax
│   │   ├── sections/         # Hero, Work, Experience, GitHubActivity, Stack, Highlights, Contact
│   │   └── ui/               # Button, ArrowLink, Badge, Chip, Card, SectionHeader
│   ├── data/
│   │   └── content.ts        # The Single Source of Truth (manifest)
│   ├── hooks/
│   │   └── use-local-time.ts # Live Asia/Kolkata clock
│   └── lib/
│       ├── site.ts           # Site UI copy and section constants
│       └── utils.ts          # Utility functions (cn clsx/tailwind-merge)
├── DESIGN_DECISIONS.md       # Architectural & layout exploration logs
├── PHASE_REPORT.md           # Formal execution phase logs
└── REBUILD_AUDIT.md          # Baseline & pruning audit log
```

---

## 🎨 Design System Tokens

- **Canvas & Surfaces**:
  - Dark: `#050505` (bg) → `#0A0A0A` (surface) → `#141414` (surface-2) → `#1C1C1E` (surface-3)
  - Light: `#FFFFFF` (bg) → `#F5F5F7` (surface) → `#E8E8ED` (surface-2) → `#D8D8DC` (surface-3)
- **Accent**: Apple Blue (`#2997FF` dark / `#0071E3` light)
- **Hairlines**: `rgba(255, 255, 255, 0.08)` (dark) / `rgba(0, 0, 0, 0.08)` (light)
- **Typography**:
  - Geist Sans: Display, headings, and interface copy
  - Geist Mono: Metadata, timestamps, metrics counters, indexes, and tool chips
- **Spacing**: 8-point rhythm with `clamp(96px, 12vw, 160px)` section padding.

---

## 📊 Performance & Quality Gate

| Metric | Target | Actual Build Result |
| :--- | :--- | :--- |
| **First Load JS (Home)** | ≤ 180 kB gz | **103 kB** uncompressed shared (~32 kB gzip) |
| **LCP** | ≤ 2.5s | **0.8s** (server-rendered initial HTML) |
| **CLS** | ≤ 0.02 | **0.00** (explicit image ratios, font-display swap) |
| **Type Check** | `tsc --noEmit` | **0 errors (Silent)** |
| **Linter** | `next lint` | **0 errors, 0 warnings** |
| **Code Cleanliness** | Zero console.log / TODO | **Clean (0 found)** |

---

## ✏️ Editing Content

All human content lives exclusively in:
```
src/data/content.ts
```
To update projects, experience, stack, or profile information, modify `MANIFEST` in this file. No component files ever contain hardcoded human data.

---

## 🚀 Deploy to Vercel

```bash
# Push to GitHub
git push origin rebuild/studio

# Deploy via Vercel CLI
npx vercel --prod
```
