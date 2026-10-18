# Portfolio Rebuild Brief: Priyansu Pattanaik

> Paste this whole document as the first message to the coding agent (Grok or Antigravity). It is the full specification. Do not substitute your own taste where this document already decides something. Where it says "verify", check the real repository before you act. Where it says "stop and ask", stop and ask the user.

---

## 0. How to read this brief

- **MUST / MUST NOT** are hard requirements. **SHOULD** means "do this unless it breaks a MUST; if it does, explain why in your report."
- All paths are relative to the repository root (the folder that contains `package.json`).
- Every number in this brief is a token. If you need a value the brief does not define, do not invent one. Use the nearest token and record it in your final report under "Token gaps".
- `src/content/*.ts` is the only source of truth for biographical content. Never paraphrase, shorten, "improve", re-order, or add to it. UI copy (section titles, button labels, hints) is defined in this brief and must be used exactly as written.
- This brief was written after reading every file in the current repository, running `knip`, `jscpd`, `tsc`, and `eslint` on it, and studying the inspiration sites and libraries listed in §3 and §4. The findings are written in, so you do not need to rediscover them. You still have to re-verify them (§11.1).

---

## 1. Role and objective

**Role:** You are a senior design engineer. You care about typography, spacing rhythm, motion restraint, accessibility, and performance, and you ship clean, typed, minimal code.

**Objective:** Rebuild the personal portfolio of **Priyansu Pattanaik** (AI Engineer, fresher/intern level, job-hunting) from scratch on the existing Next.js stack. The result must:

1. Read as a carefully designed, editorial, developer-grade single page: a narrow column, hairline grid rails, quiet type, one accent color, and almost no decoration.
2. Let a recruiter get name, role, summary, contact links, experience, and projects within the first two scrolls on a phone.
3. Support light and dark themes (system default plus a manual toggle).
4. Score ≥ 95 in all four Lighthouse categories on mobile and desktop.
5. Leave the codebase smaller and cleaner than it is today: no unused dependencies, files, or exports, no duplicate code, no stray artifacts.

**Non-goals (MUST NOT build):** blog, CMS, i18n, analytics, GitHub contribution graph, testimonials, a cursor that replaces the system pointer, sound effects, page transitions between routes, scroll-jacking, particle effects, loading screens, cookie banners. Approved motion exceptions live in §9.7.

---

## 2. Non-negotiable quality bar

1. **Content fidelity:** every string in `src/content/*.ts` appears on the page exactly as stored (see the §8 mapping). The one exception is `siteConfig.phone`, which is not rendered in the UI (the same as today).
2. **Tokens only:** no raw hex/rgb/oklch, px, ms, or cubic-bezier values in components. All values come from `src/styles/tokens.css` through the Tailwind theme (§6). Raw values are allowed only in `src/styles/*.css`, in `src/config/design-tokens.ts` (the TS mirror for OG images and the shader), and in `src/app/{icon,apple-icon,opengraph-image}.tsx`, which must import from `design-tokens.ts`.
3. **4px grid:** every margin, padding, gap, width, height, and inset is a multiple of 4px. The only exception is the 1px hairline (`border`, `h-px`, `w-px`).
4. **One curve logic for radii** (§6.5): structural surfaces are square, and interactive or floating elements follow the radius scale and the nested-radius rule.
5. **No layout shift:** CLS < 0.02. Fonts come from `next/font`, images have explicit dimensions, and the shader cover has a fixed height.
6. **WCAG 2.2 AA** throughout (§10).
7. **No console errors or warnings** in dev or prod, including hydration warnings.
8. **`npm run check` passes** (typecheck, lint, knip, jscpd, and build) with zero findings.
9. **No horizontal scroll** at any width from 320px to 1920px.

---

## 3. Inspiration study: what to borrow, from where

These sites were studied from their live HTML/CSS (and from source where public). Borrow only the traits marked **Borrow**. Do not copy content, logos, or distinctive illustrations.

| Site | What it does | Borrow | Do not borrow |
|---|---|---|---|
| **chanhdai.com** (open source: `github.com/ncdai/chanhdai.com`) | Single column `md:max-w-3xl` (768px), outer page gutter `px-2` (8px). Every section is a `Panel` with `border-x` rails plus `screen-line-top/bottom` utilities: pseudo-elements `w-[200vw] left-[-100vw] h-px bg-line` that run hairlines across the whole viewport. Diagonal-stripe separators between panels (`stripe-divider`: `repeating-linear-gradient(315deg, line 0 1px, transparent 0 50%)`, `bg-size 10px`, `h-8`). Sticky header `h-14` with solid `bg-background`, inside the same bordered column. Geist Sans plus Geist Mono (`ss11`, `zero`, `tnum` mono features). Zinc OKLCH palette for light and dark, with `--line = color-mix(border 64%, background)`. Panel title `text-3xl font-medium tracking-tight`. Experience rows: icon tile, title, `dl` of period / duration with vertical separators, then tags. Avatar border drawn as an inset ring overlay (`inset-ring-1 inset-ring-foreground/10`). `scroll-mt` on every `[id]`. Thin custom scrollbar. `extend-touch-target` utility. ⌘K command menu. | Column width, rails, full-bleed hairlines, stripe separators, panel/header anatomy, icon-tile + `dl` meta rows, inset-ring avatar border, mono font features, scroll margin, touch-target utility. **This is the primary reference.** | Handwritten notes, sponsors, ads, the component registry, the GitHub graph, the duck follower, sounds. |
| **sahilcodex.vercel.app** | Column `md:max-w-[715px]` with `px-2` on mobile. Decorative side rails: absolutely positioned `border-r` / `border-l` strips just outside the column (`neutral-200`, dark `neutral-800`). Sticky header (dark bg `#050505`). Pixel display font for the logo. Geist. ⌘K search trigger with kbd chips. Mobile: a fixed bottom search pill (`fixed inset-x-0 bottom-6 md:hidden`). Dot-pattern fill (`radial-gradient(1px)` on a 10px grid with a mask). | Confirms the narrow-column-with-rails pattern and the kbd-chip search trigger. | Pixel font, Mac-keyboard showcase, a fixed bottom pill (it covers content on small screens). |
| **ashishgogula.in** | Column `max-w-4xl` with inner `px-5 sm:px-8 md:px-10`. Geist plus Geist Mono. Entrance reveals use `transition-[filter,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none` (blur-to-sharp). List rows bleed their hover background past the text column (`-mx-3 px-3 py-2 rounded-lg hover:bg-muted/60`). Machine-readable extras: `llms.txt`, markdown endpoints. Copy-email button next to the email address. | Copy-email affordance, the `llms.txt` idea (already present here), and a short opacity-led entrance with a strong ease-out. | Warm palette (`#f4f2ef` / `#111110` neutrals, orange brand `#f04e15`). It breaks this project's cold-palette rule. Blur on large text (cost). |
| **ashutoshx7.me** | Geist, Geist Mono, and a dotted display font (Doto). Zinc palette for light and dark. A visible construction grid: vertical rules at 30% / 70% (md+), horizontal rules at fixed offsets, and 2×2px dots at the intersections. Sticky right-side section index on lg with a growing line indicator. Small radii (2/4/6/10px). Easing `cubic-bezier(0.33,1,0.68,1)`, 200–300ms. ⌘K palette. Project status labels (Live / Building). | The construction-grid feeling (we get it from rails and full-bleed hairlines), small radii, and the project status badge. | The 30%-offset layout (it wastes width on mobile), the dotted display font, metric-heavy experience cards. |
| **manixh.vercel.app** (source/docs: `github.com/ig-imanish/manixh`, `cli/templates/DESIGN.md`) | Vite SPA. The HTML ships only "Just a second babe…" until JS loads, so there is no crawlable content. DESIGN.md: 700px container, Figtree plus JetBrains Mono, dark only (`#0b0d0e`), `1px #444` borders, radius 2–6px, dashed timeline borders, many accent colors (green/red/amber status). | Confirms the ~700px column and border-first cards. | The loading screen and client-only rendering (an SEO and LCP failure), multiple accent colors, heavy composite shadows. |

**Shared traits across all five (the design consensus this brief adopts):** a single narrow column of 700–900px, Geist-family type (4 of 5), a neutral palette with one accent, hairline borders instead of shadows, mono metadata, small radii, a ⌘K command menu (4 of 5), a sticky minimal header, and short ease-out motion of 200–500ms.

---

## 4. Library and skill decisions

Every repository named by the user is listed here with an exact decision. Do not install anything not listed as "Install" or "Use".

| Repository | Status found | Decision | Exactly how |
|---|---|---|---|
| `madebymustafa/design-taste` | Exists. 24 agent skills. | **Use** (already installed in `.agents/skills/`: `design-taste`, `dark-tech`, `taste-accessibility`, `taste-code-craft`, `taste-color`, `taste-design-review`, `taste-design-system`, `taste-motion`, `taste-typography`, `taste-ux-copy`, `taste-web-performance`). **Install one more:** `taste-code-review`. | Run `git clone --depth 1 https://github.com/madebymustafa/design-taste.git /tmp/design-taste && cp -R /tmp/design-taste/skills/taste-code-review .agents/skills/`. Read `design-taste` before writing UI, and run its pre-flight checklist before every checkpoint. Use the craft skills as review checklists. **Conflict rule:** where `dark-tech` disagrees with this brief (it forbids gradients, allows 6–10px panel radii, picks indigo/violet/emerald accents, and says body 14–15px), **this brief wins**. The shader cover is the single permitted gradient. |
| `marvkr/better-design` | Exists. Skill plus MCP server. | **Use the skill for review only** (already installed at `.agents/skills/better-design/`). | Optional MCP: `npx better-design` (the README says no account is needed for the installer). If MCP tools are available, call `get-ui-principle` for `spacing`, `hierarchy`, `typography`, and `motion` before building, and `get-review-rules` for `accessibility` and `visual-design` at every checkpoint. **MUST NOT** call `resolve-design-system` or install any `better-design.com/registry/*` component. They require shadcn and would override our tokens. If MCP is unavailable, skip it. Do not block on it. |
| `superdesigndev/superdesign` | Exists, but its README says it is the archived 2025 IDE extension and is no longer maintained. The successor is `superdesigndev/superdesign-skill` (needs `@superdesign/cli` and `superdesign login`, an external account). | **Do not use** in this build. | The design is fully specified here. Install the successor skill only if the user explicitly asks for alternative mockups. |
| `paper-design/shaders` | Exists. Zero-dependency canvas shaders. The README says "pin your dependency – breaking changes under 0.0.x". | **Use** (already a dependency, `@paper-design/shaders-react@0.0.81`, pinned exactly). | Only `MeshGradient`, only in the profile cover band (§8.3), lazy-loaded (§12.3). Measured: ~8.6 KB gzip for `MeshGradient` alone. |
| `DavidHDev/canvas-ui` | Exists. WebGL/WebGPU effects drawn over live DOM via the experimental HTML-in-canvas API. License: MIT + Commons Clause. | **Do not use.** | Full-page GPU overlays conflict with the performance budget and with restraint. Installation also requires shadcn init. |
| `ui-layouts/ui-layouts` | Redirects (HTTP 301) to `ui-layouts/uilayouts`. Creative component library (R3F blob, sparkles, image mousetrail…). | **Do not use.** | Effects conflict with restraint. The `useMediaQuery` idea in its README is replaced by our `useSyncExternalStore` hook (§7). |
| `Hyperiux-Immersive/Hyperiux` | **Not found (404)**. Neither the org nor the repo exists. The closest match on GitHub search is `Hyperiux-Immersion-Labs/hyperiux-components` ("Hyperiux Vault", CLI `npx hyperiux add <effect>`, GSAP/Three.js, free plus Pro). It is not confirmed to be the intended repo. | **Do not use.** | It would add GSAP/Three.js and paywalled effects. |
| `ibelick/motion-primitives` | Exists. Components install with `npx motion-primitives@latest add <name>`. They import `motion/react` and `cn` from `@/lib/utils`. | **Do not install.** | Every primitive needs the `motion` runtime (measured 31–45 KB gzip), which this build removes (§5). Reveal stays CSS plus `RevealObserver` (§9.2). Magnetic hover and the card spotlight are the token-driven effects in §9.7. They do not use the `motion` package. |
| `ui-layouts/cursify` | Exists. Cursor-effect components, copy-paste (needs `motion clsx tailwind-merge`). | **Do not use.** | Do not replace the system pointer. The approved glow is the CSS cursor in §9.7, and it stays off on touch. |
| `akaieuan/trickle` | **Not found (404).** The same author has `akaieuan/trickle-UI-kit` (tricklekit.dev): pure-CSS text animations, mostly RSC, installed via `npx shadcn@latest add https://tricklekit.dev/r/<name>.json`. | **Do not install.** | The one entrance we need is 5 lines of CSS (§9.3), and installing would require shadcn init. Its principle (CSS keyframes, zero runtime, SSR-safe) is the principle this brief follows. |

---

## 5. Tech stack: exact versions

All versions are pinned exactly (no `^` or `~`). They were verified as the current registry versions.

**Keep (dependencies):**

| Package | Version | Used for |
|---|---|---|
| `next` | `16.4.2` | App Router, `next/font`, `next/image`, `next/og` |
| `react` / `react-dom` | `19.3.1` | |
| `@paper-design/shaders-react` | `0.0.81` | `MeshGradient` cover only |
| `cmdk` | `1.1.1` | Command menu. Use its built-in `Command.Dialog` (Radix dialog: focus trap, Esc, aria-modal) |
| `lucide-react` | `1.58.0` | Icons. Brand icons (GitHub, LinkedIn) are not in lucide v1, so they stay custom SVG |
| `clsx` | `2.1.1` | `cn()` |
| `tailwind-merge` | `3.7.0` | `cn()` |

**Keep (devDependencies):** `@tailwindcss/postcss 4.3.3`, `tailwindcss 4.3.3`, `postcss 8.5.30`, `typescript 5.9.3` (do not move to TS 7), `@types/node 24.19.2`, `@types/react 19.3.0`, `@types/react-dom 19.3.0`, `eslint-config-next 16.4.2`, `knip 6.41.0`, `jscpd 5.4.1`.

**Change:** `eslint` `9.20.1` → `9.39.5`. npm marks 9.20.1 as deprecated ("no longer supported"). `eslint-config-next@16.4.2` peer-requires `eslint >=9`.

**Remove:** `motion` (`14.3.0`). Reason: after this redesign nothing needs physics, gestures, or layout animation. Every animation is a CSS transition or keyframe (including a spring curve expressed as CSS `linear()`, §9.1), which saves 31–45 KB gzip of client JS. **MUST NOT** re-add it.

**Do not add:** shadcn/ui, Radix packages directly, next-themes, framer-motion, GSAP, three, date-fns, prettier, any UI kit, any analytics.

**Runtime:** Node `>=20.9.0` (from Next 16's `engines`).

### 5.1 Final `package.json`

```json
{
  "name": "priyansu-portfolio",
  "version": "2.0.0",
  "private": true,
  "engines": { "node": ">=20.9.0" },
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "knip": "knip",
    "dup": "jscpd",
    "check": "npm run typecheck && npm run lint && npm run knip && npm run dup && npm run build"
  },
  "dependencies": {
    "@paper-design/shaders-react": "0.0.81",
    "clsx": "2.1.1",
    "cmdk": "1.1.1",
    "lucide-react": "1.58.0",
    "next": "16.4.2",
    "react": "19.3.1",
    "react-dom": "19.3.1",
    "tailwind-merge": "3.7.0"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "4.3.3",
    "@types/node": "24.19.2",
    "@types/react": "19.3.0",
    "@types/react-dom": "19.3.0",
    "eslint": "9.39.5",
    "eslint-config-next": "16.4.2",
    "jscpd": "5.4.1",
    "knip": "6.41.0",
    "postcss": "8.5.30",
    "tailwindcss": "4.3.3",
    "typescript": "5.9.3"
  }
}
```

### 5.2 Config files (exact)

`knip.json`. This exact config was tested on the current repo. Next's knip plugin finds the App Router entries by itself, and including `.css` lets knip see the Tailwind import.

```json
{
  "$schema": "https://unpkg.com/knip@6/schema.json",
  "project": ["src/**/*.{ts,tsx,css}"],
  "ignoreExportsUsedInFile": false
}
```

`.jscpd.json`:

```json
{
  "path": ["src"],
  "minTokens": 40,
  "minLines": 5,
  "threshold": 0,
  "reporters": ["console"],
  "gitignore": true
}
```

`tsconfig.json`: keep the current file and change only these points:
- `"allowJs": false` (there are no JS sources after cleanup).
- Add `"noUncheckedIndexedAccess": true`, `"noUnusedLocals": true`, `"noUnusedParameters": true`, `"noFallthroughCasesInSwitch": true`, `"noImplicitOverride": true`, and `"forceConsistentCasingInFileNames": true`.
- Keep `"strict": true`, the `@/*` → `./src/*` path, the `next` plugin, and `"exclude": ["node_modules", ".agents"]`.

`eslint.config.mjs`:

```js
import nextConfig from 'eslint-config-next';

export default [
  { ignores: ['.agents/**', '.next/**', 'node_modules/**', 'docs/**', 'public/**', 'next-env.d.ts'] },
  ...nextConfig,
];
```

`next.config.ts`:

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
};

export default nextConfig;
```

`postcss.config.mjs`: unchanged.

`.gitignore` (create or replace):

```
node_modules/
.next/
out/
next-env.d.ts
*.tsbuildinfo
.env*.local
.vercel
.DS_Store
npm-debug.log*
# audit outputs are never committed
lh-*.json
lighthouse-*.json
/reports/
```

---

## 6. Design system: exact tokens

### 6.1 Direction in one line

"A quiet technical notebook": a 768px column ruled by hairlines, Geist type, cool neutrals, one blue accent, mono metadata, and motion you only notice when you look for it.

### 6.2 Color (cold palette only: no red, orange, yellow, green, or warm grey anywhere)

Hue 264 for neutrals (a cool zinc-blue grey), hue 250–258 for the accent. Hex values were computed from the OKLCH values (sRGB, in gamut). Contrast ratios were computed with the WCAG 2.x formula.

| Token | Light (OKLCH / hex) | Dark (OKLCH / hex) | Role |
|---|---|---|---|
| `--background` | `oklch(1 0 0)` `#FFFFFF` | `oklch(0.155 0.004 264)` `#0B0C0E` | Page |
| `--surface` | `oklch(0.985 0.002 264)` `#F9FAFB` | `oklch(0.185 0.005 264)` `#121315` | Tags, icon tiles, kbd |
| `--surface-2` | `oklch(0.967 0.003 264)` `#F3F4F6` | `oklch(0.215 0.006 264)` `#18191C` | Hover fill, selected menu item |
| `--line` | `oklch(0.94 0.004 264)` `#EAEBEE` | `oklch(0.235 0.006 264)` `#1D1E21` | Hairlines, rails, stripes |
| `--border` | `oklch(0.905 0.006 264)` `#DDE0E4` | `oklch(0.28 0.007 264)` `#27292C` | Control borders |
| `--border-strong` | `oklch(0.85 0.008 264)` `#CBCED3` | `oklch(0.36 0.008 264)` `#3B3D41` | Hovered control borders |
| `--foreground` | `oklch(0.18 0.008 264)` `#101215` | `oklch(0.97 0.003 264)` `#F4F5F7` | Headings, primary text |
| `--muted-foreground` | `oklch(0.46 0.014 264)` `#545860` | `oklch(0.735 0.012 264)` `#A5A9B1` | Body text |
| `--subtle-foreground` | `oklch(0.54 0.014 264)` `#6A6F77` | `oklch(0.64 0.012 264)` `#888C94` | Meta, captions, labels |
| `--accent` | `oklch(0.53 0.19 258)` `#0B66D6` | `oklch(0.72 0.14 250)` `#59AAF8` | Focus ring, live badge, selection |
| `--accent-hover` | `oklch(0.46 0.17 258)` `#0052B4` | `oklch(0.78 0.1 250)` `#85BCF5` | Accent hover |
| `--accent-foreground` | `oklch(1 0 0)` `#FFFFFF` | `oklch(0.155 0.004 264)` `#0B0C0E` | Text on accent fill |
| `--cover-1` | `oklch(1 0 0)` `#FFFFFF` | `oklch(0.155 0.004 264)` `#0B0C0E` | Shader/fallback stop 1 |
| `--cover-2` | `oklch(0.965 0.012 255)` `#EEF4FC` | `oklch(0.22 0.04 255)` `#0D1B2D` | Stop 2 |
| `--cover-3` | `oklch(0.91 0.035 255)` `#D2E3F9` | `oklch(0.32 0.09 255)` `#0C335F` | Stop 3 |
| `--cover-4` | `oklch(0.8 0.08 255)` `#9BC1F1` | `oklch(0.5 0.15 255)` `#1762B6` | Stop 4 |

**Contrast (text token vs. background / surface / surface-2):**
- Light: foreground 18.76 / 17.95 / 17.05; muted 7.14 / 6.83 / 6.49; subtle 5.06 / 4.84 / 4.59; accent 5.40 / 5.17 / 4.91; accent-foreground on accent 5.40.
- Dark: foreground 17.94 / 17.04 / 16.11; muted 8.30 / 7.89 / 7.46; subtle 5.80 / 5.51 / 5.21; accent 7.95 / 7.55 / 7.14; accent-foreground on accent 7.95.
- Every text pairing passes AA (≥ 4.5:1). `--line`, `--border`, and `--border-strong` are decorative separators (1.3–1.8:1). No control relies on its border alone to be identified, because every control has a text or icon label. The focus ring uses `--accent` (≥ 4.9:1).

**Usage budget:** at least 90% of pixels are neutral. Accent is used only for the focus ring, the "Live" badge, text selection, and the cover. Body text is `--muted-foreground`, never `--foreground`. Text-selection color is `color-mix(in oklab, var(--accent) 24%, transparent)`.

### 6.3 Typography

**Fonts:** Geist Sans and Geist Mono via `next/font/google` (`Geist`, `Geist_Mono`), with `subsets: ['latin']`, `display: 'swap'`, variable weights (omit `weight`), CSS variables `--font-geist-sans` and `--font-geist-mono`, and `preload: true` for both (both appear above the fold). There are no other families.

Mono font features: `font-feature-settings: "ss11" 1, "zero" 1, "tnum" 1` (from chanhdai). Apply `tabular-nums` only to dates, durations, and counts, never to body text.

**Scale.** Every line height is a multiple of 4px. The base is 16px = 1rem.

| Token (Tailwind class) | Size | Line height | Letter spacing | Weight | Family | Used for |
|---|---|---|---|---|---|---|
| `text-display` | 2rem / 32px | 2.5rem / 40px | -0.03em | 500 | sans | h1 (<768px) |
| `text-display-lg` | 2.5rem / 40px | 3rem / 48px | -0.03em | 500 | sans | h1 (≥768px) |
| `text-heading` | 1.5rem / 24px | 2rem / 32px | -0.02em | 500 | sans | h2 (<768px) |
| `text-heading-lg` | 1.75rem / 28px | 2.25rem / 36px | -0.02em | 500 | sans | h2 (≥768px) |
| `text-title` | 1rem / 16px | 1.5rem / 24px | -0.01em | 500 | sans | h3, item titles |
| `text-body-lg` | 1rem / 16px | 1.5rem / 24px | 0 | 400 | sans | Hero summary |
| `text-body` | 0.9375rem / 15px | 1.5rem / 24px | 0 | 400 | sans | Paragraphs, bullets |
| `text-meta` | 0.875rem / 14px | 1.25rem / 20px | 0 | 400 | sans | Nav, buttons, meta rows, subtitles |
| `text-caption` | 0.75rem / 12px | 1rem / 16px | 0 | 400 | mono | Tags, kbd, badges, counts |
| `text-label` | 0.75rem / 12px | 1rem / 16px | 0.06em | 400 | mono | Skill group labels, menu group headings (always paired with `uppercase`) |

Rules:
- The minimum rendered size is 12px.
- Use only weights 400 and 500 (no 600, 700, or synthetic bold), and set `font-synthesis-weight: none`.
- Headings use `text-wrap: balance`, and paragraphs and list items use `text-wrap: pretty`.
- Cap paragraph width with `max-w-(--measure)`, where `--measure: 65ch`.
- Keep `antialiased` and `text-rendering: optimizeLegibility`.

### 6.4 Spacing (4px grid)

Tailwind's default `--spacing: 0.25rem` (4px) stays. **Allowed multipliers only:** `0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 16, 20, 24, 28, 30` (0–120px). `px` is allowed only for hairlines. Half steps (`0.5`, `1.5`, `2.5`, `3.5`) are **forbidden**.

Layout constants (in `tokens.css`):

| Token | Value | Meaning |
|---|---|---|
| `--container-page` | `48rem` (768px) | Column max width (`max-w-page`) |
| `--page-gutter` | `0.5rem` (8px) | Outer gutter at all widths (`px-2`) |
| `--panel-padding` | `1rem` (16px) | Inner panel padding (`p-4`) |
| `--header-height` | `3.5rem` (56px) | Sticky header |
| `--separator-height` | `2rem` (32px) | Stripe separator |
| `--cover-height` | `8rem` (128px) | Cover band <640px |
| `--cover-height-lg` | `10rem` (160px) | Cover band ≥640px |
| `--label-col` | `11rem` (176px) | Skills label column |
| `--measure` | `65ch` | Paragraph measure |
| `--dialog-width` | `35rem` (560px) | Command menu |
| `--dialog-offset-top` | `20vh` | Command menu top offset |

Vertical rhythm:
- In-panel item padding: `p-4`.
- Title to body: `gap-2` (8px). Between body blocks: `gap-3` (12px).
- Between tags: `gap-2`. Between list bullets: `space-y-2`.
- Between panels: the 32px stripe separator. Panels have no vertical margins; the rhythm comes from the separators.

### 6.5 Radius: one curve logic

Every radius is circular. There is no `corner-shape: squircle` (delete it). The rule has three parts:

1. **Structural surfaces are square (0):** panels, header, footer, separators, cover band, list rows.
2. **Interactive and floating elements use the scale below.**
3. **Nested-radius rule:** `inner = max(outer − inset, --radius-xs)`, where `inset` is the padding between the outer and inner edges. Example: the command dialog is `--radius-xl` (16px) with `p-2` (8px), so its items are `--radius-md` (8px).

| Token | Value | Used by |
|---|---|---|
| `--radius-xs` | 4px | kbd, inline-link focus ring |
| `--radius-sm` | 6px | Tags, icon tiles |
| `--radius-md` | 8px | Buttons, icon buttons, menu items, input |
| `--radius-lg` | 12px | (reserved for popovers) |
| `--radius-xl` | 16px | Command dialog |
| `--radius-full` | 9999px | Avatar, status badge, status dot |

### 6.6 Borders, shadows, focus

- **Border width:** 1px everywhere (`border`). The 1px hairline is the only non-4px value allowed.
- **Shadows:** none on the page. There is one token only, `--shadow-overlay`, for the command dialog:
  - Light: `0 16px 48px -12px oklch(0.18 0.008 264 / 0.18), 0 4px 12px -4px oklch(0.18 0.008 264 / 0.08)`.
  - Dark: `0 16px 48px -12px oklch(0 0 0 / 0.6), 0 0 0 1px oklch(1 0 0 / 0.04)`.
- **Focus ring:** `outline: 2px solid var(--accent); outline-offset: 2px;` on `:focus-visible` only, set globally. Do not remove it anywhere. Under `@media (forced-colors: active)` it becomes `outline-color: Highlight`.

### 6.7 Breakpoints

Use the Tailwind defaults only: `sm` 40rem (640px), `md` 48rem (768px), `lg` 64rem (1024px). This design uses only `sm` and `md`. At ≥768px the column stays 768px wide and centered, and the rails and full-bleed hairlines continue to the viewport edges. Nothing else changes at 1024, 1440, or 1920.

### 6.8 `src/styles/tokens.css` (exact)

```css
:root {
  --background: oklch(1 0 0);
  --surface: oklch(0.985 0.002 264);
  --surface-2: oklch(0.967 0.003 264);
  --line: oklch(0.94 0.004 264);
  --border: oklch(0.905 0.006 264);
  --border-strong: oklch(0.85 0.008 264);
  --foreground: oklch(0.18 0.008 264);
  --muted-foreground: oklch(0.46 0.014 264);
  --subtle-foreground: oklch(0.54 0.014 264);
  --accent: oklch(0.53 0.19 258);
  --accent-hover: oklch(0.46 0.17 258);
  --accent-foreground: oklch(1 0 0);
  --cover-1: oklch(1 0 0);
  --cover-2: oklch(0.965 0.012 255);
  --cover-3: oklch(0.91 0.035 255);
  --cover-4: oklch(0.8 0.08 255);
  --selection: color-mix(in oklab, var(--accent) 24%, transparent);
  --shadow-overlay: 0 16px 48px -12px oklch(0.18 0.008 264 / 0.18), 0 4px 12px -4px oklch(0.18 0.008 264 / 0.08);

  --container-page: 48rem;
  --page-gutter: 0.5rem;
  --panel-padding: 1rem;
  --header-height: 3.5rem;
  --separator-height: 2rem;
  --cover-height: 8rem;
  --cover-height-lg: 10rem;
  --label-col: 11rem;
  --measure: 65ch;
  --dialog-width: 35rem;
  --dialog-offset-top: 20vh;

  --duration-fast: 120ms;
  --duration-base: 200ms;
  --duration-fade: 160ms;
  --duration-exit: 120ms;
  --duration-overlay: 400ms;
  --duration-reveal: 400ms;
  --duration-enter: 480ms;
  --duration-cover: 600ms;
  --duration-pulse: 2000ms;
  --stagger-hero: 60ms;
  --stagger-list: 40ms;
  --distance-enter: 0.5rem;
  --scale-overlay: 0.98;
  --scale-press: 0.98;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-spring: var(--ease-out);
}

@supports (transition-timing-function: linear(0, 1)) {
  :root {
    /* Damped spring sampled to linear(): stiffness 400, damping 32, mass 1 (zeta 0.8, settles ~400ms, ~1.5% overshoot) */
    --ease-spring: linear(0 0%, 0.047 4.2%, 0.156 8.3%, 0.293 12.5%, 0.434 16.7%, 0.565 20.8%, 0.679 25%, 0.773 29.2%, 0.848 33.3%, 0.905 37.5%, 0.946 41.7%, 0.975 45.8%, 0.994 50%, 1.006 54.2%, 1.012 58.3%, 1.015 62.5%, 1.015 66.7%, 1.014 70.8%, 1.012 75%, 1.010 79.2%, 1.008 83.3%, 1.006 87.5%, 1.004 91.7%, 1.003 95.8%, 1 100%);
  }
}

.dark {
  --background: oklch(0.155 0.004 264);
  --surface: oklch(0.185 0.005 264);
  --surface-2: oklch(0.215 0.006 264);
  --line: oklch(0.235 0.006 264);
  --border: oklch(0.28 0.007 264);
  --border-strong: oklch(0.36 0.008 264);
  --foreground: oklch(0.97 0.003 264);
  --muted-foreground: oklch(0.735 0.012 264);
  --subtle-foreground: oklch(0.64 0.012 264);
  --accent: oklch(0.72 0.14 250);
  --accent-hover: oklch(0.78 0.1 250);
  --accent-foreground: oklch(0.155 0.004 264);
  --cover-1: oklch(0.155 0.004 264);
  --cover-2: oklch(0.22 0.04 255);
  --cover-3: oklch(0.32 0.09 255);
  --cover-4: oklch(0.5 0.15 255);
  --shadow-overlay: 0 16px 48px -12px oklch(0 0 0 / 0.6), 0 0 0 1px oklch(1 0 0 / 0.04);
}
```

### 6.9 `src/app/globals.css` (exact)

```css
@import "tailwindcss";
@import "../styles/tokens.css";
@import "../styles/base.css";
@import "../styles/utilities.css";
@import "../styles/animations.css";

@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
  --color-*: initial;
  --color-background: var(--background);
  --color-surface: var(--surface);
  --color-surface-2: var(--surface-2);
  --color-line: var(--line);
  --color-border: var(--border);
  --color-border-strong: var(--border-strong);
  --color-foreground: var(--foreground);
  --color-muted-foreground: var(--muted-foreground);
  --color-subtle-foreground: var(--subtle-foreground);
  --color-accent: var(--accent);
  --color-accent-hover: var(--accent-hover);
  --color-accent-foreground: var(--accent-foreground);

  --font-*: initial;
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, "SFMono-Regular", monospace;
  --default-mono-font-feature-settings: "ss11" 1, "zero" 1, "tnum" 1;

  --text-*: initial;
  --text-display: 2rem;
  --text-display--line-height: 2.5rem;
  --text-display--letter-spacing: -0.03em;
  --text-display--font-weight: 500;
  --text-display-lg: 2.5rem;
  --text-display-lg--line-height: 3rem;
  --text-display-lg--letter-spacing: -0.03em;
  --text-display-lg--font-weight: 500;
  --text-heading: 1.5rem;
  --text-heading--line-height: 2rem;
  --text-heading--letter-spacing: -0.02em;
  --text-heading--font-weight: 500;
  --text-heading-lg: 1.75rem;
  --text-heading-lg--line-height: 2.25rem;
  --text-heading-lg--letter-spacing: -0.02em;
  --text-heading-lg--font-weight: 500;
  --text-title: 1rem;
  --text-title--line-height: 1.5rem;
  --text-title--letter-spacing: -0.01em;
  --text-title--font-weight: 500;
  --text-body-lg: 1rem;
  --text-body-lg--line-height: 1.5rem;
  --text-body: 0.9375rem;
  --text-body--line-height: 1.5rem;
  --text-meta: 0.875rem;
  --text-meta--line-height: 1.25rem;
  --text-caption: 0.75rem;
  --text-caption--line-height: 1rem;
  --text-label: 0.75rem;
  --text-label--line-height: 1rem;
  --text-label--letter-spacing: 0.06em;

  --radius-*: initial;
  --radius-xs: 4px;
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-full: 9999px;

  --shadow-*: initial;
  --shadow-overlay: var(--shadow-overlay);

  --container-page: var(--container-page);

  --ease-*: initial;
  --ease-out: var(--ease-out);
  --ease-in: var(--ease-in);
  --ease-in-out: var(--ease-in-out);
  --ease-spring: var(--ease-spring);
}
```

`text-label` sets size, line height, and tracking only. Always pair it with the `uppercase` class (`text-label uppercase`).

### 6.10 `src/styles/base.css` (behavior to implement)

- `html`: `color-scheme: light`; `html.dark`: `color-scheme: dark`; `background-color: var(--background)`; `color: var(--foreground)`; `font-family: var(--font-sans)`; `-webkit-font-smoothing: antialiased`; `text-rendering: optimizeLegibility`; `font-synthesis-weight: none`.
- `@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }`.
- `*, ::before, ::after { border-color: var(--line); }`.
- `::selection { background: var(--selection); color: var(--foreground); }`.
- `:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }`, plus `@media (forced-colors: active) { :focus-visible { outline-color: Highlight; } }`.
- `[id] { scroll-margin-top: calc(var(--header-height) + var(--separator-height)); }`.
- `h1, h2, h3 { text-wrap: balance; }` and `p, li { text-wrap: pretty; }`.
- Scrollbar: `* { scrollbar-width: thin; scrollbar-color: var(--border) transparent; }`.
- `.theme-switching, .theme-switching * { transition: none !important; }` (applied for exactly one animation frame during a theme toggle).
- `@media print`: hide `[data-print-hidden]` (header, cover, theme toggle, command trigger), force the light token values, and remove the rails.

### 6.11 `src/styles/utilities.css` (exact names; ported from chanhdai, with an attribution comment at the top)

- `@utility screen-line-top`: `position: relative`; `&::before { content: ""; position: absolute; top: 0; left: -100vw; width: 200vw; height: 1px; background: var(--line); z-index: -1; }`.
- `@utility screen-line-bottom`: the same, using `::after` and `bottom: 0`.
- `@utility stripe-separator`: `position: relative; height: var(--separator-height);` plus a full-bleed `&::before` (`left: -100vw; width: 200vw; height: 100%; z-index: -1`) with `background-image: repeating-linear-gradient(315deg, var(--line) 0, var(--line) 1px, transparent 0, transparent 50%); background-size: 10px 10px;`. (10px is the stripe pattern period, a decorative texture value allowed in CSS only.)
- `@utility extend-touch-target`: `@media (pointer: coarse) { position: relative; &::after { content: ""; position: absolute; inset: -0.5rem; } }`. This gives icon buttons a 52px touch area.
- `@utility link-underline`: `text-decoration-line: underline; text-decoration-color: var(--border-strong); text-decoration-thickness: 1px; text-underline-offset: 4px; transition: text-decoration-color var(--duration-fast) var(--ease-out), color var(--duration-fast) var(--ease-out);` and `&:hover { text-decoration-color: currentColor; color: var(--foreground); }`.
- `.cover-fallback`: `background: radial-gradient(120% 140% at 85% 0%, var(--cover-4) 0%, var(--cover-3) 30%, var(--cover-2) 60%, var(--cover-1) 100%);`.
- `.cover-mask`: `mask-image: linear-gradient(to bottom, #000 40%, transparent);`.

---

## 7. Folder architecture (feature-based; exact; every file listed)

Create exactly these files. Delete everything else under `src/` that is not listed here (§11 lists what goes). Use kebab-case file names and PascalCase component exports. Use named exports everywhere, except the default exports Next requires in `app/`.

```
.
├── AGENTS.md                         # agent rules for this repo (§14.3)
├── .agents/skills/…                  # existing skills + taste-code-review (§4); never imported by app code
├── docs/
│   ├── CONTENT-SOURCE.md             # keep; reconcile with src/content (§11.4)
│   └── DESIGN-TOKENS.md              # REWRITE to mirror §6 exactly
├── public/
│   ├── Priyansu_Pattanaik_CV.pdf     # must exist (pre-flight §14.1)
│   └── avatar.png                    # optional; if absent use the monogram fallback
├── src/
│   ├── app/
│   │   ├── layout.tsx                # fonts, ThemeScript, metadata/viewport, SkipLink, header, footer, RevealObserver
│   │   ├── page.tsx                  # composes the feature sections + separators (§8.2)
│   │   ├── not-found.tsx
│   │   ├── globals.css               # §6.9
│   │   ├── icon.tsx                  # 32×32 "P" tile
│   │   ├── apple-icon.tsx            # 180×180 "P" tile
│   │   ├── opengraph-image.tsx       # 1200×630 (§13.3)
│   │   ├── robots.ts
│   │   ├── sitemap.ts
│   │   └── llms.txt/route.ts         # keep; plain-text summary built from src/content
│   ├── config/
│   │   ├── navigation.ts             # SECTIONS: single source for nav, command menu, active-section
│   │   └── design-tokens.ts          # TS mirror of colors needed by OG/icon/shader (hex), with "keep in sync with tokens.css" comment
│   ├── content/                      # UNCHANGED data files (types tightened only, §11.4)
│   │   ├── site.ts
│   │   ├── experience.ts
│   │   ├── projects.ts
│   │   ├── skills.ts
│   │   ├── education.ts
│   │   └── certifications.ts
│   ├── types/
│   │   └── content.ts
│   ├── styles/
│   │   ├── tokens.css                # §6.8
│   │   ├── base.css                  # §6.10
│   │   ├── utilities.css             # §6.11
│   │   └── animations.css            # §9
│   ├── lib/
│   │   ├── utils.ts                  # cn() (renamed from lib/cn.ts)
│   │   ├── metadata.ts               # the ONE metadata + viewport source (§13)
│   │   ├── json-ld.ts                # ProfilePage + Person builder, with "<" escaping
│   │   ├── highlight.ts              # splitHighlights(text, terms) → segments (§8.6)
│   │   └── format.ts                 # uniqueTags(), getProjectLink(), external-URL helpers
│   ├── hooks/
│   │   ├── use-media-query.ts        # useSyncExternalStore-based; the only matchMedia reader
│   │   ├── use-theme.ts              # reads and toggles the .dark class + localStorage
│   │   └── use-active-section.ts     # one IntersectionObserver over SECTIONS ids
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx            # Button + buttonVariants (link or button, size md|icon, variant primary|secondary|ghost)
│   │   │   ├── copy-button.tsx       # copies a string; Copy→Check icon swap; aria-live status
│   │   │   ├── entry.tsx             # shared row: icon tile + title + subtitle + MetaList + children
│   │   │   ├── external-link.tsx     # <a target=_blank rel="noopener noreferrer"> + sr-only "(opens in new tab)"
│   │   │   ├── icon-tile.tsx         # 32×32 bordered tile holding a lucide icon
│   │   │   ├── kbd.tsx
│   │   │   ├── meta-list.tsx         # <dl> of meta items separated by vertical hairlines
│   │   │   ├── status-badge.tsx      # "Live" badge with pulsing dot
│   │   │   └── tag.tsx
│   │   ├── icons/
│   │   │   └── brand-icons.tsx       # GitHubIcon, LinkedInIcon built on one shared BrandIcon (no clone)
│   │   ├── layout/
│   │   │   ├── panel.tsx             # Panel, PanelHeader, PanelTitle, PanelContent
│   │   │   ├── site-header.tsx
│   │   │   ├── desktop-nav.tsx       # client; md+ only; aria-current from useActiveSection
│   │   │   ├── site-footer.tsx
│   │   │   ├── skip-link.tsx
│   │   │   └── stripe-separator.tsx
│   │   ├── motion/
│   │   │   └── reveal-observer.tsx   # client; the single IntersectionObserver for [data-reveal]
│   │   └── theme/
│   │       ├── theme-script.tsx      # inline blocking script in <head>
│   │       └── theme-toggle.tsx      # client
│   └── features/
│       ├── profile/
│       │   ├── profile-header.tsx    # cover band + avatar + h1 + role + summary (section #top)
│       │   ├── profile-cover.tsx     # client; static fallback + lazy shader mount
│       │   ├── profile-shader.tsx    # client; MeshGradient (dynamically imported, ssr:false)
│       │   ├── profile-avatar.tsx
│       │   └── profile-links.tsx     # Email (+copy), GitHub, LinkedIn, Resume
│       ├── about/about-section.tsx
│       ├── experience/experience-section.tsx
│       ├── projects/
│       │   ├── projects-section.tsx
│       │   └── project-item.tsx
│       ├── skills/skills-section.tsx
│       ├── education/education-section.tsx
│       ├── certifications/certifications-section.tsx
│       ├── contact/contact-section.tsx
│       └── command-menu/
│           ├── command-menu-trigger.tsx   # client; button + ⌘K/Ctrl K listener; lazy-mounts the dialog
│           └── command-menu.tsx           # client; cmdk Command.Dialog (dynamically imported)
├── eslint.config.mjs  ├── knip.json  ├── .jscpd.json  ├── next.config.ts
├── postcss.config.mjs ├── tsconfig.json ├── package.json ├── package-lock.json
└── .gitignore  └── README.md (short: stack, scripts, structure)
```

Server/client rule: everything is a Server Component by default. `'use client'` is limited to `desktop-nav`, `theme-toggle`, `reveal-observer`, `copy-button`, `profile-cover`, `profile-shader`, `command-menu-trigger`, `command-menu`, `header-logo`, `quote-carousel`, the three hooks, and the components in `src/components/motion/`.

`src/config/navigation.ts`:

```ts
export const SECTIONS = [
  { id: 'about', label: 'About', inNav: false },
  { id: 'experience', label: 'Experience', inNav: true },
  { id: 'projects', label: 'Projects', inNav: true },
  { id: 'skills', label: 'Skills', inNav: true },
  { id: 'education', label: 'Education', inNav: false },
  { id: 'certifications', label: 'Certifications', inNav: false },
  { id: 'contact', label: 'Contact', inNav: true },
] as const satisfies readonly { id: string; label: string; inNav: boolean }[];

export type SectionId = (typeof SECTIONS)[number]['id'];
```

---

## 8. Page and section specification

### 8.1 Global layout

- **`<html lang="en" suppressHydrationWarning>`** (needed because ThemeScript sets classes before hydration). `<body>` gets the font variables and `min-h-dvh bg-background text-foreground`.
- **Column:** every top-level block (header, each panel, each separator, footer) is wrapped as `mx-auto w-full max-w-page px-2`, and its inner element has `border-x border-line`. This creates the two continuous vertical rails.
- **Full-bleed hairlines:** each panel's inner element gets `screen-line-top screen-line-bottom`, so its top and bottom hairlines run across the whole viewport. The header gets `screen-line-bottom`.
- `<main id="main" tabIndex={-1} className="focus:outline-none">` contains the sections. Skip-link target is `#main`.
- `overflow-x: clip` on `body` (the full-bleed pseudo-elements must never create horizontal scroll).

### 8.2 Page composition (`app/page.tsx`)

Order, with a `<StripeSeparator />` between every pair:

`ProfileHeader (#top)` → `ProfileLinks` → `About (#about)` → `Experience (#experience)` → `Projects (#projects)` → `Skills (#skills)` → `Education (#education)` → `Certifications (#certifications)` → `Contact (#contact)`, then the footer comes from the layout.

`StripeSeparator` is `<div aria-hidden className="mx-auto max-w-page px-2"><div className="stripe-separator border-x border-line" /></div>`.

### 8.3 Header (`site-header.tsx`)

- `<header data-print-hidden className="sticky top-0 z-50 bg-background">`, column-wrapped, inner `h-(--header-height) flex items-center justify-between gap-2 px-4 border-x border-line screen-line-bottom`. The header is solid (no blur, no glass, no transparency). Its height is fixed, so there is no change on scroll and **no scroll listener**.
- **Left:** brand link `<a href="#top">`. It contains a 32px (`size-8`) square tile, `rounded-md border border-border bg-surface`, with "P" in `font-mono text-meta`, followed by the name `siteConfig.name` in `text-meta font-medium` (hidden below `sm`, visible from `sm`). `aria-label` = `"{siteConfig.name}, back to top"`.
- **Right, in order:**
  1. `DesktopNav` (`hidden md:flex gap-1`): the `SECTIONS` entries with `inNav: true` (Experience, Projects, Skills, Contact). Each is `h-8 px-3 rounded-md text-meta text-muted-foreground`. Hover: `text-foreground bg-surface-2`. The active section gets `aria-current="true"` and `text-foreground`. There is no moving pill (layout animation is removed).
  2. `CommandMenuTrigger`: a secondary button `h-8 gap-2 px-3` with lucide `Search` (16px), the label "Search" (hidden below `sm`), and `Kbd` chips "⌘ K" on macOS or "Ctrl K" elsewhere (from the `os-mac` class set by ThemeScript, so there is no hydration flash; the chips are hidden below `sm`). `aria-label="Open command menu"`, `aria-haspopup="dialog"`, `aria-keyshortcuts="Meta+K Control+K"`.
  3. `ThemeToggle`: icon button `size-8`, lucide `Sun` / `Moon` 16px, `aria-label="Toggle theme"`, and `aria-pressed` set to whether dark is active.
- **Mobile (<768px):** the nav links are hidden. The command menu is the mobile menu, because it lists every section. **Delete `MobileSheet`.**

### 8.4 Profile header (`features/profile/profile-header.tsx`, `<section id="top" aria-labelledby="profile-name">`)

- **Cover band** (`profile-cover.tsx`, `data-print-hidden`, `aria-hidden`): `relative h-(--cover-height) sm:h-(--cover-height-lg) overflow-hidden border-b border-line`. Layer 1 is the always-present static `.cover-fallback` (server-rendered, so it is the LCP-safe paint). Layer 2 is the lazy shader canvas (§12.3), which fades in over `--duration-cover` with `--ease-out`. On top sits the `.cover-mask` fade to the background. Its colors come from `--cover-1…4` (theme-aware).
- **Identity row** (`px-4 pb-4`). The avatar overlaps the cover by 32px (`-mt-8`).
  - `ProfileAvatar`: `size-20` (80px), `rounded-full`, `bg-background p-1`, with an inner ring overlay `ring-1 ring-inset ring-foreground/10` (chanhdai pattern). If `public/avatar.png` exists, use `next/image` with `width={80} height={80}`, `priority`, `sizes="80px"`, and alt "{name}". Otherwise render the monogram: initials "PP" (derived from `siteConfig.name`) in `font-mono text-title text-muted-foreground` on `bg-surface`, with `role="img" aria-label="{name}"`.
  - `<h1 id="profile-name" className="mt-4 text-display md:text-display-lg">{siteConfig.name}</h1>`.
  - `<p className="mt-1 text-meta font-mono text-subtle-foreground">{siteConfig.role}</p>`. It renders "AI Engineer".
  - Summary: map `siteConfig.summary` to `<p className="mt-4 max-w-(--measure) text-body-lg text-muted-foreground">`.
- **Hero entrance** (§9.3): h1 is `--i: 0`, role is `--i: 1`, summary is `--i: 2`, and the avatar is `--i: 0`.

### 8.5 Profile links (`profile-links.tsx`, a panel with no title, `aria-label="Contact links"`)

`<ul className="grid grid-cols-1 sm:grid-cols-2">`. Each `<li>` is a row of `p-4 flex items-center gap-3`, separated by hairlines (`border-b border-line`; at `sm` and up, the odd items also get `border-r`). The last row has no bottom border.

| Row | Icon tile | Primary text | Secondary text | Action |
|---|---|---|---|---|
| Email | lucide `Mail` | `siteConfig.email` (`text-meta`, `link-underline`) | none | `<a href="mailto:{email}">` plus a trailing `CopyButton` (icon-only, `aria-label="Copy email address"`) |
| GitHub | `GitHubIcon` | "GitHub" | `github.com/priyansupattanaik` (derived from `siteConfig.links.github` by stripping the protocol and `www.`) | `ExternalLink` + `ArrowUpRight` 16px |
| LinkedIn | `LinkedInIcon` | "LinkedIn" | `linkedin.com/in/priyansupattanaik` (derived, trailing slash stripped) | `ExternalLink` + `ArrowUpRight` |
| Resume | lucide `FileText` | "Resume (CV)" | "PDF" | `<a href={siteConfig.links.cv} target="_blank" rel="noopener">` |

Do **not** render `siteConfig.phone`. Whole-row hit area: the `<a>` is the row (`-m-0`, `rounded-none`). Hover: `bg-surface-2`. The copy button sits outside the `<a>` so the controls are not nested.

### 8.6 About (`#about`)

- `PanelHeader`: `<h2 className="text-heading md:text-heading-lg">About</h2>` with `px-4 py-4 border-b border-line`.
- Content: `<ul className="p-4 space-y-3">` over `siteConfig.aboutLines`. Each `<li className="text-body text-muted-foreground">` renders `splitHighlights(line.text, line.highlights)`, wrapping the matched terms in `<strong className="font-medium text-foreground">`.
- **`lib/highlight.ts` (fixes the current bug):** build ONE regex from all terms, escape each, and **sort by length descending** so "React Native" wins over "React": `new RegExp(\`(\${sorted.map(escape).join('|')})\`, 'g')`. Split with it and return `{ text, highlighted }[]`. Each term is highlighted wherever it occurs, with exact case-sensitive matches. The current implementation highlights "React" inside "React Native" and splits it. Add a short JSDoc that explains the sort.

### 8.7 Experience (`#experience`)

- Title: "Experience".
- One `Entry` per item in `experience` (there is currently one: Indoplus).
  - Icon tile: lucide `BriefcaseBusiness`.
  - Title row: `{role}` in `text-title`, then `{company}` in `text-meta text-muted-foreground`, rendered as "Full Stack Developer Intern" / "Indoplus".
  - `MetaList`: `{period}` · `{duration}` · `{location}` (mono `text-caption tabular-nums` for period and duration; location in sans `text-meta`). Separators are 1px vertical hairlines (`h-4 w-px bg-line`), not dots.
  - Bullets: `<ul className="mt-3 space-y-2 list-disc pl-5 marker:text-subtle-foreground">`, each `text-body text-muted-foreground`, exact text.
  - Tags: `<ul aria-label="Technologies" className="mt-4 flex flex-wrap gap-2">` of `Tag` over `tech`.
- Entries are separated by `border-t border-line` (none on the first).

### 8.8 Projects (`#projects`)

- Title: "Projects". One `ProjectItem` per project, in file order (Career Copilot, Vision Guard AI, Prompt LAB). Items are separated by hairlines.
- `ProjectItem` is an `<article aria-labelledby>`, padded `p-4`:
  - Top row: `<h3 className="text-title">{name}</h3>`, then `StatusBadge` if `status === 'Live'`, then the right-aligned link icon buttons.
  - Subtitle: do not render the raw `subtitle` string (it duplicates the tags). Instead, the tags show `uniqueTags(subtitle.split(', '), tech)`: the deduped union in first-seen order, subtitle terms first. This keeps every term from both fields visible exactly once.
  - Description bullets: the same style as Experience.
  - Links: for `links.live` → button "Live site" with `ArrowUpRight`. For `links.github` → button "Source" with `GitHubIcon`. Both use `ExternalLink`, with `aria-label` "{name}: live site" or "{name}: source code on GitHub". If `links` is empty (Prompt LAB), render no link row and **never** `href="#"`.
- `StatusBadge`: `inline-flex items-center gap-2 rounded-full border border-border px-2 h-6 text-caption font-mono text-muted-foreground`, plus a `size-2 rounded-full bg-accent` dot with the pulse (§9.4). The text is the content value ("Live"). The dot is `aria-hidden`.
- The whole card is **not** a link. Hover lift stays off. Tilt and the cursor spotlight are the §9.7 card treatment.

### 8.9 Skills (`#skills`)

- Title: "Skills".
- `<dl>` grid. At `sm` and up: `grid-cols-[var(--label-col)_1fr]`. Below `sm`: stacked.
- Each group is a row (`p-4 border-t border-line`, none on the first):
  - `<dt>`: `{index}` (e.g. "01") in `text-label text-subtle-foreground tabular-nums`, then `{label}` in `text-label uppercase text-muted-foreground`.
  - `<dd>`: a flex-wrap `gap-2` list of `Tag`s over `items`.
- Use the label strings exactly as in `skills.ts` ("Languages", "AI & GenAI", "ML & Computer Vision", "Data", "Backend", "Databases", "Frontend", "Tools & Cloud").

### 8.10 Education (`#education`)

- Title: "Education". One `Entry` per item, with icon lucide `GraduationCap`.
- Title: `{degree}`. Subtitle: `{institution}`. `MetaList`: `{period}` · `{location}`. There are no bullets or tags unless the content has them.

### 8.11 Certifications (`#certifications`)

- Title: "Certifications". One compact `Entry` per item, with icon lucide `Award`.
- Title: `{name}`. Subtitle: `{issuer}`. `MetaList`: `{date}`.
- If `url` exists, the title becomes an `ExternalLink` (`link-underline`) with a trailing `ArrowUpRight` 12px `aria-hidden`, and `aria-label` "{name} certificate (opens in new tab)". If `url` is absent (AWS Academy), the title is plain text with no icon.
- Keep the stored URLs byte for byte (including the `utm_*` and `trk` query params).

### 8.12 Contact (`#contact`)

- Title: "Contact".
- Body: `<p className="text-body text-muted-foreground max-w-(--measure)">Available for AI engineering roles, technical collaboration, and system discussions.</p>`.
- Actions (`mt-4 flex flex-wrap gap-2`):
  1. Primary `Button asChild`-style **link** `<a href="mailto:{email}">` with label "Email" and lucide `Mail`. It is an anchor, never a `<button>` with `location.href`.
  2. Secondary `CopyButton` with label "Copy email". On success the icon becomes `Check` and the label "Copied" for 2000ms.
  3. Secondary link "Resume (CV)" with `FileText` to `siteConfig.links.cv` (new tab).

### 8.13 Footer (`site-footer.tsx`)

Column-wrapped, `border-x border-line screen-line-top`, `px-4 py-6 flex flex-col gap-2 sm:flex-row sm:justify-between text-caption font-mono text-subtle-foreground`.
- Left: `© {new Date().getFullYear()} {siteConfig.name}`. The year is computed at build time and is not hardcoded.
- Right: "Built with Next.js and Tailwind CSS · Typeface: Geist".

### 8.14 Not found (`not-found.tsx`)

Use the same column. Show a `Panel` with an h1 "Page not found" (`text-heading`) and a secondary link button "Return to Home" to `/`. There is no illustration.

### 8.15 Command menu (`features/command-menu/*`)

- **Trigger:** clicking, ⌘K, or Ctrl K toggles it. "/" also opens it when focus is not in an editable field. The dialog chunk loads via `next/dynamic(() => import('./command-menu'), { ssr: false })` and mounts only after the first open, or after a `pointerenter` or `focus` on the trigger (prefetch).
- **Implementation:** cmdk `Command.Dialog` with `label="Command menu"`, `loop`, `overlayClassName` (`fixed inset-0 z-50 bg-background/72 backdrop-blur-sm`), and `contentClassName` (`fixed left-1/2 top-(--dialog-offset-top) z-50 w-[calc(100vw-2rem)] max-w-(--dialog-width) -translate-x-1/2 rounded-xl border border-border bg-background shadow-overlay`). It gives the focus trap, Esc, scroll-lock, and return-focus. **Delete the hand-rolled focus trap.** The `/72` opacity modifier is allowed because it is an opacity, not a color.
- **Input:** `Command.Input` with `placeholder="Type a command or search…"` and `h-12 px-4 text-body border-b border-line`, plus a leading `Search` icon.
- **List:** `Command.List` with `max-h-[min(24rem,60vh)] overflow-y-auto p-2`. `Command.Empty` shows "No results found." in `text-meta text-subtle-foreground p-4 text-center`.
- **Groups** (`Command.Group` heading in `text-label uppercase text-subtle-foreground px-2 py-2`). Each list is built by mapping over data, and there is one `MenuItem` component (no repeated className):

| Group | Items | Icon | Action |
|---|---|---|---|
| Navigate | every `SECTIONS` entry, with the label as written | `Hash` | close, then scroll to `#id` (smooth unless reduced motion) and move focus to the section heading |
| Projects | each `project.name` | `FolderGit2` | close, scroll to `#projects`, focus that article |
| Links | "GitHub", "LinkedIn", "Resume (CV)", plus "Live site: {project.name}" for each project with `links.live` (today only Career Copilot) | `GitHubIcon` / `LinkedInIcon` / `FileText` / `ExternalLink` | open in a new tab |
| Actions | "Copy email", "Send email", "Toggle theme" | `Copy` / `Mail` / `Sun` or `Moon` | copy plus a polite live-region announcement; `mailto:`; toggle |

- **Item:** `flex h-10 items-center gap-3 rounded-md px-3 text-meta text-muted-foreground data-[selected=true]:bg-surface-2 data-[selected=true]:text-foreground`, with a trailing `CornerDownLeft` 12px visible only when selected. Radius check: dialog 16 − p-2 8 = 8 (`rounded-md`). ✔
- **Footer bar:** `h-10 px-4 border-t border-line flex items-center justify-between text-caption text-subtle-foreground`. It holds the hints "↑↓ to navigate", "↵ to select", and "esc to close", using `Kbd`.

### 8.16 Component states (every interactive component)

All color and background transitions use `--duration-fast` and `--ease-out`. Transition only `color`, `background-color`, `border-color`, `text-decoration-color`, `opacity`, and `transform`. Never use `transition: all`.

| Component | Rest | Hover (`@media (hover:hover)` only) | Focus-visible | Active | Disabled |
|---|---|---|---|---|---|
| Button primary | `h-10 px-4 gap-2 rounded-md bg-foreground text-background text-meta font-medium` | `bg-foreground/90` | global ring | `scale-(--scale-press)` with `--duration-fast` | `opacity-50 pointer-events-none`, `aria-disabled` |
| Button secondary | `h-10 px-4 gap-2 rounded-md border border-border bg-background text-foreground text-meta font-medium` | `bg-surface-2 border-border-strong` | ring | press scale | same |
| Button ghost / icon (`size-8` or `size-10`) | `rounded-md text-muted-foreground` + `extend-touch-target` | `bg-surface-2 text-foreground` | ring | press scale | same |
| Nav link | `text-muted-foreground` | `text-foreground bg-surface-2` | ring | none | n/a |
| Nav link current | `text-foreground` + `aria-current` | same | ring | none | n/a |
| Inline link (`link-underline`) | underline `--border-strong` | underline `currentColor`, `text-foreground` | ring (`rounded-xs`) | none | n/a |
| Link row (profile links) | transparent | `bg-surface-2`; the arrow icon moves `translate-x-1 -translate-y-1` with `--duration-base --ease-spring` | ring inset (`outline-offset: -2px`) | none | n/a |
| Tag | `h-6 px-2 rounded-sm border border-line bg-surface text-caption font-mono text-muted-foreground` | static (not interactive) | n/a | n/a | n/a |
| Kbd | `h-5 min-w-5 px-1 rounded-xs border border-border bg-surface text-caption font-mono text-subtle-foreground` | static | n/a | n/a | n/a |
| Copy button | `Copy` icon | as ghost | ring | press | n/a. After success: `Check` icon + "Copied" (if labelled) for 2000ms; announce "Email address copied" via `role="status"` |
| Theme toggle | Sun (dark active) / Moon (light active) | as ghost | ring | press | n/a |
| Command item | as §8.15 | pointer hover = selected (cmdk) | the selected item is the visual focus; the input keeps DOM focus | none | `data-disabled` → `opacity-50` |

Notes:
- `h-10` (40px) is the button height. With `extend-touch-target` on coarse pointers, every target is at least 44×44, and the WCAG 2.2 target-size minimum (24×24) is always met.
- Hover styles are wrapped in `@media (hover: hover)` (Tailwind v4 already does this for `hover:`), so touch devices never show sticky hover.

---

## 9. Motion specification

**Philosophy:** motion confirms state and orders information. It never decorates. Everything is CSS (no JS animation runtime). The only properties that may animate are `opacity`, `transform`, `color`, `background-color`, `border-color`, and `text-decoration-color`. Never animate `filter: blur` on text, or `width`, `height`, `top`/`left`, `box-shadow`, or `backdrop-filter`.

### 9.1 Tokens (defined in §6.8; repeated here for reference)

| Token | Value | Use |
|---|---|---|
| `--duration-fast` | 120ms | Hover/press color, background, and scale |
| `--duration-base` | 200ms | Icon swaps, arrow nudge, theme-icon crossfade |
| `--duration-fade` | 160ms | Overlay backdrop in |
| `--duration-exit` | 120ms | Every exit (dialog, overlay) |
| `--duration-overlay` | 400ms | Dialog panel enter (spring) |
| `--duration-reveal` | 400ms | Scroll reveal |
| `--duration-enter` | 480ms | Hero entrance |
| `--duration-cover` | 600ms | Shader canvas fade-in |
| `--duration-pulse` | 2000ms | Live-dot pulse period |
| `--stagger-hero` | 60ms | Between hero elements (`--i` 0–2) |
| `--stagger-list` | 40ms | Between items in a revealed list (index capped at 4, so the max delay is 160ms) |
| `--distance-enter` | 0.5rem (8px) | Translate-Y for enters and reveals |
| `--scale-overlay` | 0.98 | Dialog start scale |
| `--scale-press` | 0.98 | Button press |
| `--ease-out` | `cubic-bezier(0.22, 1, 0.36, 1)` | Default for enters and hovers |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` | Exits |
| `--ease-in-out` | `cubic-bezier(0.65, 0, 0.35, 1)` | Smooth scroll is native; reserved |
| `--ease-spring` | `linear(...)`, a sampled damped spring with **stiffness 400, damping 32, mass 1** (ζ = 0.8, settles in ≈ 400ms, ≈ 1.5% overshoot). Falls back to `--ease-out` where `linear()` is unsupported. | Dialog panel enter, link-row arrow nudge |

These spring parameters match the old `springs.ui` (400/32), so the feel is preserved without the `motion` package.

### 9.2 Scroll reveal (`reveal-observer.tsx` + `animations.css`)

- Markup: put `data-reveal` on each panel's content wrapper. Lists inside it get `style={{ '--reveal-index': Math.min(index, 4) }}` with `data-reveal-item`.
- The CSS is gated so that content is **never hidden without JS** (this replaces the current `<noscript>` style hack):

```css
@media (prefers-reduced-motion: no-preference) {
  html.js [data-reveal]:not([data-revealed]) { opacity: 0; transform: translateY(var(--distance-enter)); }
  html.js [data-reveal] {
    transition: opacity var(--duration-reveal) var(--ease-out), transform var(--duration-reveal) var(--ease-out);
  }
  html.js [data-reveal]:not([data-revealed]) [data-reveal-item] { opacity: 0; transform: translateY(var(--distance-enter)); }
  html.js [data-reveal] [data-reveal-item] {
    transition: opacity var(--duration-reveal) var(--ease-out), transform var(--duration-reveal) var(--ease-out);
    transition-delay: calc(var(--reveal-index, 0) * var(--stagger-list));
  }
}
```

- `RevealObserver` renders `null` and creates **one** `IntersectionObserver` (`rootMargin: '0px 0px -10% 0px'`, `threshold: 0`) over `document.querySelectorAll('[data-reveal]')`. On the first intersection it sets `data-revealed` and unobserves (once only, never reversing).
- Elements already in the viewport on load are revealed in the first observer callback. This is acceptable because the hero does not use `data-reveal`.
- If `IntersectionObserver` is missing, set `data-revealed` on all of them immediately.
- The ThemeScript adds the `js` class to `<html>` before paint.

### 9.3 Hero entrance (CSS keyframes, on server-rendered markup)

```css
@keyframes enter { from { opacity: 0; transform: translateY(var(--distance-enter)); } }
@media (prefers-reduced-motion: no-preference) {
  .hero-enter { animation: enter var(--duration-enter) var(--ease-out) both; animation-delay: calc(var(--i, 0) * var(--stagger-hero)); }
}
```

Apply `hero-enter` with `style={{ '--i': n }}` to the avatar (0), h1 (0), role (1), and summary (2). The total is ≤ 600ms.

The LCP element (the h1 text) starts at opacity 0 for at most 480ms. That is acceptable because opacity animations are not delayed in LCP measurement once painted. **Verify** in Lighthouse that LCP stays inside budget. If it does not, remove `hero-enter` from the h1 only.

### 9.4 Component motion

| Element | Motion |
|---|---|
| Command overlay | `data-[state=open]`: `fade-in` over `--duration-fade` with `--ease-out`. `data-[state=closed]`: `fade-out` over `--duration-exit` with `--ease-in` |
| Command panel | open: from `opacity 0, scale(var(--scale-overlay)), translateY(-4px→0)` over `--duration-overlay` with `--ease-spring`. closed: to `opacity 0, scale(var(--scale-overlay))` over `--duration-exit` with `--ease-in`. `transform-origin: top center`. (The 4px is `calc(var(--distance-enter) / 2)`.) |
| Copy button | the `Copy` → `Check` swap is a crossfade of two absolutely stacked icons: `opacity` + `scale(0.8→1)` over `--duration-base` with `--ease-out` |
| Theme toggle | Sun/Moon crossfade + `rotate(-90deg→0)` over `--duration-base` with `--ease-out` |
| Theme change | toggling adds `.theme-switching` to `<html>`, swaps the class, then removes it on the next `requestAnimationFrame`, so colors switch instantly with no flashing transitions |
| Link-row arrow | `translate(4px,-4px)` on row hover over `--duration-base` with `--ease-spring` |
| Button press | `active:scale-(--scale-press)` over `--duration-fast` |
| Live dot | `@keyframes pulse { 50% { opacity: 0.4 } }` over `--duration-pulse` with `--ease-in-out`, infinite. **The only infinite animation.** |
| Shader canvas | fade in once mounted (`opacity 0→1` over `--duration-cover` with `--ease-out`). Shader `speed: 0.12` (slow drift) |

### 9.5 Page transitions

None. This is a single page. In-page navigation uses native smooth scroll (`html { scroll-behavior: smooth }` under `no-preference`). Do not use the View Transitions API.

### 9.6 Reduced motion (`prefers-reduced-motion: reduce`)

- Reveals and the hero entrance: no transform or opacity animation. Content is visible immediately (the CSS above already scopes them to `no-preference`).
- Dialog: opacity only, over `--duration-fade` for both directions, with no scale or translate.
- Icon swaps: an instant swap (no rotate or scale).
- Live dot: static (no pulse).
- Shader: **not mounted at all**. The static `.cover-fallback` gradient stays.
- Smooth scroll is disabled (jump).
- Add a global safety net in `animations.css`: `@media (prefers-reduced-motion: reduce) { *, ::before, ::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }`. Then re-allow the dialog opacity fade by giving it a specific selector with `transition-duration: var(--duration-fade) !important`.

### 9.7 Motion limits

Animate `transform` and `opacity` only. Leave layout properties alone: width, height, margin, padding, top, left, grid, and flex. Leave text content alone, except the instant Copy → Copied label.

These effects are approved. Build each once, under `src/components/motion/` or in CSS that reads the tokens in `src/styles/tokens.css`. Do not copy token values into TypeScript. Do not add `motion`, Framer Motion, or GSAP.

- Magnetic hover on primary buttons and the header logo and nav links. Travel is at most `--distance-enter` (8px). Fine pointers only.
- Project cards and experience cards tilt at most `--tilt-max` (4deg) and follow the pointer with the shared `.cover-card-spotlight`. Fine pointers only.
- The header hides on scroll down and shows on scroll up. The change is a `transform` on the header element, with no React re-render. Focus inside the header keeps it visible.
- One nav pill glides between desktop nav items with `transform` only. The active section comes from the existing `IntersectionObserver` (`use-active-section`). Do not drive it with a scroll listener that re-renders.
- The cover background (fallback, shader, mask, dot grid) parallaxes with `transform` only, via a scroll-driven CSS animation. Fine pointers only.
- Count-up runs only for numeric values that content already renders (connect-card stats and pinned-repo forks). Do not invent numbers. If a surface has no numeric data, skip it.
- A soft cursor glow follows fine pointers. It does not set `cursor: none`. Touch never shows it.
- Skill tags use the shared `.tag` hover (border, color, and a short `translate`).

`prefers-reduced-motion: reduce` disables every effect in this list. Fall back to the existing opacity fade, or show the final state immediately. Coarse pointers skip magnetic, tilt, parallax, the cursor glow, and the count-up animation. Header hide/show and the nav pill still run on touch, and they stop under reduced motion. Remove every listener, observer, and animation frame on unmount. Do not read `window` during render.

Still out of scope: scroll-jacking, route transitions, particles, animated `:focus-visible` rings, and any infinite loop other than the live dot and the slow shader. Section headings and meta rows reveal with their panel, not on their own.

---

## 10. Accessibility (WCAG 2.2 AA, mandatory)

1. **Landmarks:** one `<header>`, `<nav aria-label="Primary">` (desktop), `<main id="main">`, and `<footer>`. Each section is a `<section aria-labelledby="{id}-title">`.
2. **Headings:** one `h1` (the name). `h2` for each section title, and `h3` for project, experience, and education titles. Never skip a level.
3. **Skip link:** the first focusable element is "Skip to content", targeting `#main`. It is visually hidden until focused, then shown at top-left (`fixed left-2 top-2 z-[60] rounded-md bg-foreground text-background px-3 h-10`).
4. **Keyboard:**
   - Everything is reachable in DOM order, and focus is never trapped except inside the dialog.
   - ⌘K/Ctrl K opens and closes the menu.
   - Esc closes it and returns focus to the trigger.
   - Arrow keys move inside the menu.
   - After a Navigate command, focus moves to the target section's `h2` (give it `tabIndex={-1}`).
5. **Focus visible (2.4.7) and not obscured (2.4.11):**
   - Use the global 2px accent ring.
   - The sticky header must not cover focused elements, so set `scroll-margin-top` on `[id]` and `scroll-padding-top: calc(var(--header-height) + 1rem)` on `html`.
6. **Target size (2.5.8):** all targets are ≥ 24×24 CSS px. Icon buttons are 32 or 40 px, with ≥ 44px on coarse pointers via `extend-touch-target`.
7. **Contrast (1.4.3 / 1.4.11):** use only the token pairs in §6.2. The focus ring has ≥ 3:1 against adjacent colors. Never place text on the cover band.
8. **Links:**
   - External links have `rel="noopener noreferrer"`, `target="_blank"`, and the visually hidden text " (opens in new tab)".
   - Icon-only buttons and links have an `aria-label`.
   - Decorative icons have `aria-hidden="true"` and `focusable="false"`.
9. **Live regions:** one shared `<p role="status" aria-live="polite" className="sr-only">` (rendered in `layout.tsx`) receives the "Email address copied" and "Theme set to dark/light" announcements.
10. **Theme toggle:** `aria-pressed`. The command trigger has `aria-haspopup="dialog"`. The dialog has `aria-label="Command menu"` (cmdk supplies the roles).
11. **Language and zoom:**
    - `lang="en"`.
    - At 200% zoom, and at 320px width with 400% reflow (1.4.10), there is no loss of content and no horizontal scroll.
    - Text spacing overrides (1.4.12) must not clip text, so use no fixed heights on text containers (the `h-*` classes are only on single-line controls).
12. **Motion:** honor `prefers-reduced-motion` (§9.6). Nothing flashes more than 3 times per second.
13. **Forced colors:** the focus ring uses `Highlight`, and borders remain visible (borders are real `border`, not shadows).
14. **Images:**
    - The avatar has alt = name.
    - The cover is `aria-hidden`, and the shader canvas has `aria-hidden` and `role="presentation"`.
    - OG and icon images are not in the DOM.
15. **Automated check:** `npx @axe-core/cli@latest http://localhost:3000 --exit` must report **0 violations** in both themes (toggle via `localStorage.theme`). Lighthouse Accessibility must be 100.

---

## 11. Cleanup: findings and instructions

### 11.1 Findings (from reading every file and running the tools on the current repo)

Verify each one before acting, because the repo may have changed since this audit. "Delete" means remove the file and all imports of it.

| # | Where (current path) | Finding | Action |
|---|---|---|---|
| 1 | `knip.json` | Its `entry` globs cover **all of `src/`**, so knip treats every file as an entry and reports nothing. The schema still points to `knip@5`. | Replace with the §5.2 config. With it, knip reports the 4 unused files and 4 unused exports below. |
| 2 | `src/components/motion/Stagger.tsx` | Unused file (knip) | Delete |
| 3 | `src/components/motion/TextReveal.tsx` | Unused file (knip) | Delete |
| 4 | `src/hooks/use-in-view-once.ts` | Unused file (knip) | Delete |
| 5 | `src/lib/metadata.ts` (current) | Unused file. `app/layout.tsx` defines metadata inline instead, so there are two sources of truth. | Rewrite as the single source (§13) and use it from `layout.tsx` |
| 6 | `src/lib/motion.ts` | Unused exports `EASE_INOUT`, `DURATION_MICRO`, `DURATION_HOVER`, `DURATION_HERO`, and a TS duplicate of the CSS tokens | Delete the file (motion moves to CSS tokens) |
| 7 | `package.json` → `motion` | Runtime of 31–45 KB gzip, used only for reveal, magnetic, spotlight, nav pill, and the Button wrapper | Uninstall the `motion` package. Current effects are the CSS and `src/components/motion/` components in §9.7. Do not delete that folder. |
| 8 | `Magnetic`, `Spotlight`, `Reveal` components | Old `motion`-package wrappers | Historical. The approved replacements are §9.7. Do not delete them. |
| 9 | `CommandPalette.tsx` + `CommandPaletteList.tsx` | Hand-rolled dialog, overlay, focus trap, and Esc handling on top of cmdk (which already ships `Command.Dialog`). The item `className` string is repeated 7× (a jscpd clone). | Replace with `features/command-menu/*` (§8.15). Use a single `MenuItem` |
| 10 | `Nav.tsx`, `MobileSheet.tsx`, `CommandPaletteList.tsx` | The section list (`NAV_LINKS`) is defined or repeated 3× | Single `config/navigation.ts` |
| 11 | `Nav.tsx` | A `scroll` listener reads `scrollY` / `getBoundingClientRect` per event (forced layout) to toggle styles and the active link. A `layoutId` pill animation. | Active section stays one `IntersectionObserver` (`use-active-section.ts`). Header hide and the nav pill are the §9.7 versions: a passive scroll listener that sets a data attribute, and a pill that moves with `transform`. |
| 12 | `MobileSheet.tsx` | A second navigation implementation for mobile | Delete. The command menu covers mobile |
| 13 | `GitHubIcon` / `LinkedInIcon` | Near-identical SVG wrapper components (a jscpd clone) | One `BrandIcon` base in `icons/brand-icons.tsx` |
| 14 | `Certifications.tsx`, `Education.tsx`, `Experience.tsx` | Same row markup and imports cloned (jscpd: cert↔edu, edu↔exp, cert↔skills) | Shared `Entry` + `MetaList` + `IconTile` |
| 15 | `Hero.tsx` + `Contact.tsx` | The email button is cloned, and it is a `<button>` that sets `window.location.href = 'mailto:…'` | One `<a href="mailto:">` pattern + `CopyButton` |
| 16 | Three components | `window.matchMedia` subscribe logic is duplicated 3× (reduced motion, viewport) | One `use-media-query.ts` via `useSyncExternalStore` |
| 17 | `About.tsx` `renderHighlightedText` | Splits terms sequentially, so "React" is highlighted inside "React Native" and breaks it | `lib/highlight.ts` (§8.6) |
| 18 | `styles/base.css` | `.btn-primary` / `.btn-secondary` with raw hex values. Classes `.hero-animate-0` … `.hero-animate-5`. `.squircle-card` (`corner-shape`). `.glass-nav`, `.depth-border`. | Delete all. Use the token-based `Button` variants and the §9.3 `--i` pattern |
| 19 | `styles/tokens.css`, `docs/DESIGN-TOKENS.md` | Dark-only palette (`#000`, `#0A84FF`, plus a cyan and an indigo accent) and radius r1–r6 | Replace with §6. Rewrite the doc to mirror it |
| 20 | `app/layout.tsx` | `<noscript><style>` hack that un-hides JS-revealed content | Delete. Reveals are gated on `html.js` (§9.2) |
| 21 | Many components | Arbitrary values (`text-[13px]`, `gap-[6px]`, `tracking-[...]`, `rounded-[...]`, hex in classNames) | Tokens only (§14.1). Enforce with the §11.3 grep |
| 22 | `ExternalLink.tsx` | `showIcon` prop is never passed (dead branch) | Remove the prop. The icon is composed by the caller |
| 23 | `Button.tsx` | `forwardRef` (unneeded in React 19) and `motion.button` | Plain function component with `ref` as a prop. CSS press state |
| 24 | `ProjectCard.tsx` | `href="#"` fallback when there is no link (Prompt LAB) | Render nothing (§8.8) |
| 25 | `Footer.tsx` | Year hardcoded as "© 2026" | `new Date().getFullYear()` |
| 26 | `styles/base.css` | `tabular-nums` set on `body` | Apply only to dates and counts |
| 27 | `base.css` + `globals.css` | `::selection` defined twice | Once, in `base.css` |
| 28 | `HeroShader.tsx` | Imported eagerly, always mounted (also on mobile and reduced motion), dark-only colors, renders at full device pixel ratio | §12.3 lazy, gated, theme-aware, capped |
| 29 | `package.json` → `eslint 9.20.1` | Deprecated | `9.39.5` |
| 30 | `tsconfig.json` | `allowJs: true`, `incremental` produces `tsconfig.tsbuildinfo` at the root | `allowJs: false`; ignore `*.tsbuildinfo` |
| 31 | `lib/cn.ts` | Name differs from the common `lib/utils.ts` convention | Rename to `lib/utils.ts` and update the imports |
| 32 | `components/Container.tsx`, `Section.tsx`, `SectionHeader.tsx`, `Chip.tsx`, `Monogram.tsx` | Superseded by `Panel*`, `Tag`, `ProfileAvatar` | Delete after migrating |
| 33 | Root `lh-desktop.json`, `lh-report.json` (if present) | Committed Lighthouse outputs. **Not present in the source archive provided for this audit; verify.** | Delete. Gitignore `lh-*.json` |
| 34 | Root `tsconfig.tsbuildinfo` (if present) | Build cache. **Not in the archive; verify.** | Delete. Gitignore |
| 35 | `scripts/axe.min.js` (if present) | Vendored axe bundle. **Not in the archive; verify.** | Delete. Use `npx @axe-core/cli@latest` |
| 36 | `public/screenshots/` (if present) | Audit screenshots shipped as public assets. **Not in the archive; verify.** | Run `rg -n "screenshots" src docs README.md`. If unreferenced, delete. If a doc references them, move them to `docs/screenshots/` |

### 11.2 Measured baseline (for your before/after report)

- `jscpd` (min-tokens 30) on the current repo: **8 clones, 3.59% of TSX lines duplicated** (items 9, 13, 14, 15).
- `knip` (current config): 0 issues, a false negative. `knip` (§5.2 config): 4 unused files + 4 unused exports.
- `tsc --noEmit` and `eslint` currently pass. Keep them passing at every checkpoint.

### 11.3 Cleanup procedure (run in this order)

1. `git switch -c redesign` (work on a branch, never on main).
2. Apply the §5.1 `package.json` and the §5.2 configs. Then `rm -rf node_modules package-lock.json && npm install`.
3. Run `npx knip` and remove **everything** it flags: unused files, exports, types, dependencies, devDependencies, and unlisted binaries. Re-run until it reports 0. Never silence a finding with `ignore*` options. The one allowed exception is a false positive you can prove, and that must be documented in your report.
4. Run `npx jscpd`. Refactor every clone into a shared component or helper until it reports **0 clones**.
5. Verify there are no broken imports: `npx tsc --noEmit` (0 errors) and `npm run build` (0 errors, 0 warnings).
6. Run the raw-value greps. **Each must print nothing:**
   - `rg -n "#[0-9a-fA-F]{3,8}\b|rgba?\(|oklch\(" src --glob '!src/styles/**' --glob '!src/config/design-tokens.ts' --glob '!src/app/{icon,apple-icon,opengraph-image}.tsx'`
   - `rg -n "\[[0-9.]+(px|rem|ms|s)\]" src` (arbitrary values. The only exception is `max-h-[min(24rem,60vh)]` in the command menu.)
   - `rg -n "\b(p|m|px|py|pt|pb|pl|pr|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y|space-x|space-y|inset|top|left|right|bottom|w|h|size)-[0-9]+\.5\b" src` (half steps)
   - `rg -n "cubic-bezier|[0-9]+ms" src --glob '!src/styles/**'`
   - `rg -n "from ['\"]motion|framer-motion|forwardRef|href=\"#\"" src`
7. Run `rg -n "TODO|FIXME|console\.(log|debug)" src` and resolve every hit.
8. Delete the root artifacts per items 33–36.

### 11.4 Content discrepancies (do not "fix" the content; report them)

`docs/CONTENT-SOURCE.md` and `src/content/*` disagree. **`src/content` wins** and is rendered as-is. Update `docs/CONTENT-SOURCE.md` to match `src/content` exactly, and list these in your report so the owner can confirm:
- Skill group 02: the doc says "GenAI & Agents", the content says "AI & GenAI".
- Skill group 04: the doc says "Data Engineering", the content says "Data".
- Certification URLs: the doc shows clean URLs, while the content includes `utm_*` (Udemy) and `?trk=share_certificate` (LinkedIn) query params. Keep the content's URLs.
- `projects.ts` tech arrays contain terms not in the doc (e.g. Qwen2.5-VL, FastAPI for Vision Guard AI; NVIDIA Nemotron for Prompt LAB).

The only allowed change under `src/content/` and `src/types/content.ts` is typing:
- `SiteConfig.summary: [string, ...string[]]` (non-empty tuple).
- `as const satisfies` on the exported arrays where it does not change the values.

---

## 12. Performance

### 12.1 Budgets (production build, `next start`, Lighthouse 12+ default throttling)

| Metric | Mobile | Desktop |
|---|---|---|
| Lighthouse Performance | ≥ 95 | ≥ 98 |
| Accessibility / Best Practices / SEO | 100 / 100 / 100 | 100 / 100 / 100 |
| LCP | ≤ 2.0 s | ≤ 1.0 s |
| CLS | < 0.02 | < 0.02 |
| TBT | ≤ 150 ms | ≤ 50 ms |
| Initial JS (all `<script src>` on `/`, gzip) | ≤ 130 KB | same |
| Shader chunk (lazy) | ≤ 15 KB gzip | same |
| Command-menu chunk (lazy) | ≤ 30 KB gzip | same |
| Fonts | 2 woff2 files (Geist + Geist Mono, latin, variable), self-hosted by `next/font` | same |

Measure the initial JS with:

```bash
npm run build && npm start &
sleep 5
curl -s http://localhost:3000 | rg -o '/_next/static/[^"]+\.js' | sort -u \
  | while read f; do curl -s "http://localhost:3000$f" | gzip -c | wc -c; done \
  | awk '{s+=$1} END {printf "initial JS gzip: %.1f KB\n", s/1024}'
```

Lighthouse: `npx lighthouse http://localhost:3000 --preset=desktop --output=json --output-path=./reports/lh-desktop.json --quiet`, and the same without `--preset` for mobile. `/reports/` is gitignored. Never commit the reports.

### 12.2 Rules

- The page is fully static (`○` in build output). Use no `dynamic = 'force-dynamic'`, no `cookies()` / `headers()`, and no client data fetching.
- Client components are limited to the §7 list. Sections are server components, and the content is never serialized into client props beyond what a client component needs.
- Avatar: `next/image` with `priority`, explicit `width`/`height`, and `sizes`.
- No third-party scripts, iframes, or web fonts other than `next/font`.
- Use `lucide-react` named imports only (tree-shaken).

### 12.3 Shader lazy-loading spec (`profile-cover.tsx` + `profile-shader.tsx`)

1. The server renders the cover with `.cover-fallback` only. This is the first paint, with zero JS.
2. `ProfileCover` (client) decides whether to mount the shader. **Mount only if all are true:**
   - `matchMedia('(prefers-reduced-motion: no-preference)')` matches;
   - `matchMedia('(min-width: 768px)')` matches (below that, the fallback is enough);
   - `navigator.connection?.saveData !== true`;
   - WebGL2 is available (`document.createElement('canvas').getContext('webgl2')`, checked once).
3. Load timing: `requestIdleCallback(load, { timeout: 2000 })`, with a fallback of `setTimeout(load, 2000)`. `load` calls `import('./profile-shader')` via `next/dynamic(..., { ssr: false, loading: () => null })`.
4. `ProfileShader` renders `MeshGradient` absolutely, filling the band, with these props:
   - `colors` = the four cover colors for the active theme from `config/design-tokens.ts` (light `['#FFFFFF','#EEF4FC','#D2E3F9','#9BC1F1']`, dark `['#0B0C0E','#0D1B2D','#0C335F','#1762B6']`);
   - `distortion={0.25}`, `swirl={0.15}`, `speed={0.12}`, `grainMixer={0}`, `grainOverlay={0}`;
   - `minPixelRatio={1}`, `maxPixelCount={1536 * 320}` (caps cost on 4K / high-DPR screens);
   - `style={{ position: 'absolute', inset: 0 }}` via a class, not inline values.

   It re-renders colors when the theme changes (`use-theme`).
5. **Pause when not visible.** An IntersectionObserver on the band sets `speed={0}` when it is off-screen, and `visibilitychange` sets `speed={0}` when `document.hidden`.
6. Fade the canvas in (§9.4) after the first frame, so there is no flash.
7. **Verify:** with the shader disabled (mobile emulation), no shader chunk is requested in the Network panel.

---

## 13. SEO, Open Graph, metadata

### 13.1 `lib/metadata.ts` (single source; exported `siteMetadata` and `siteViewport`)

- `metadataBase: new URL(siteConfig.url)`.
- `title: { default: siteConfig.title, template: '%s · ' + siteConfig.name }`, which renders "Priyansu Pattanaik — AI Engineer".
- `description`: `siteConfig.summary[0]`.
- `applicationName`, `authors: [{ name, url }]`, `creator: name`, `keywords` (from the skill items: "AI Engineer", "LLM", "Multi-Agent Systems", "RAG", "FastAPI", "React", taken verbatim from content), `alternates: { canonical: '/' }`.
- `openGraph: { type: 'profile', url: '/', siteName: name, title, description, locale: 'en_US', firstName: 'Priyansu', lastName: 'Pattanaik' }`. Derive the first and last names by splitting `siteConfig.name`. Do not hardcode them.
- `twitter: { card: 'summary_large_image', title, description }` (no handle, because none exists in the content).
- `robots: { index: true, follow: true }`.
- `formatDetection: { telephone: false }`.
- `siteViewport`: `themeColor: [{ media: '(prefers-color-scheme: light)', color: '#FFFFFF' }, { media: '(prefers-color-scheme: dark)', color: '#0B0C0E' }]` (imported from `design-tokens.ts`), `colorScheme: 'light dark'`, `width: 'device-width'`, `initialScale: 1`.

`layout.tsx`: `export const metadata = siteMetadata; export const viewport = siteViewport;`.

### 13.2 Structured data (`lib/json-ld.ts`)

A `ProfilePage` whose `mainEntity` is a `Person`, with:
- `name`, `jobTitle: role`, `url`, `email: 'mailto:' + email`;
- `sameAs: [github, linkedin]`;
- `alumniOf`: an `EducationalOrganization` for each education institution;
- `knowsAbout`: the flattened skill items.

Render it in `page.tsx` as `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />`. Validate it with the Schema.org validator.

### 13.3 Images and files

- `opengraph-image.tsx` (`next/og`): `size = { width: 1200, height: 630 }`, `contentType = 'image/png'`, `alt = siteConfig.title`.
  - Dark tokens: background `#0B0C0E`, text `#F4F5F7`, muted `#A5A9B1`, line `#1D1E21`.
  - Layout: 64px padding, a 1px hairline frame inset 32px, the name at 72px with -0.03em tracking, the role in mono at 28px muted, and the URL host at the bottom in mono at 24px.
  - Use the default `next/og` font (Geist Regular, bundled), so no font fetch is needed. All sizes are named constants in that file.
- `icon.tsx` (32×32) and `apple-icon.tsx` (180×180): a "P" glyph centered in `#101215` on `#FFFFFF` with a 1px `#DDE0E4` border. The apple icon has no border radius (iOS masks it).
- `robots.ts`: allow all, with `sitemap: siteConfig.url + '/sitemap.xml'`. `sitemap.ts`: a single entry `/` with `lastModified: new Date()`.
- `llms.txt/route.ts`: keep it, regenerated from `src/content` (name, role, summary, links, experience, projects, skills, education, certifications as markdown), with `export const dynamic = 'force-static'` and `Content-Type: text/plain; charset=utf-8`.
- Delete any old `favicon.ico` if it conflicts with `icon.tsx`. Verify it in `public/` and `src/app/`.

---

## 14. Code standards, pre-flight, and build order

### 14.1 Code standards

- **TypeScript:** strict (§5.2). No `any`, no non-null `!` (use guards), and no `@ts-ignore`/`@ts-expect-error`. Props are `type XProps = {...}` (not interfaces) and are `Readonly`. Use `satisfies` for config objects.
- **Naming:**
  - Files are kebab-case. Components are PascalCase. Hooks are `useCamelCase` in `use-*.ts`.
  - Constants are `SCREAMING_SNAKE_CASE`.
  - Booleans are `is/has/should*`. Event props are `on*`, and handlers are `handle*`.
- **No magic numbers:** every numeric literal in a component is either a token class or a named constant with a unit in its name (`COPY_RESET_MS = 2000`, `SHADER_IDLE_TIMEOUT_MS = 2000`, `MAX_REVEAL_INDEX = 4`, `SHADER_MAX_PIXEL_COUNT = 1536 * 320`).
- **Tokens only:** colors, sizes, radii, durations, and easings come from Tailwind theme classes or CSS variables (§11.3 greps enforce this).
- **Class composition:** `cn()` from `lib/utils.ts`. Variants are plain objects keyed by variant name (no `cva` dependency). Never build class names by string interpolation (Tailwind cannot see them).
- **Components:** one component per file (small private subcomponents are allowed). Use no default exports outside `app/`. No barrel `index.ts` files. Import with `@/…` aliases. The import order is react/next → external → `@/` → relative.
- **React 19:** no `forwardRef` (`ref` is a prop), no `useEffect` for derived state, `useSyncExternalStore` for browser subscriptions, and every effect cleans up.
- **Comments:** explain *why*, not *what*. Put a JSDoc on each exported helper and hook.
- **No dead code:** no commented-out code, no unused props, and no `console.*`.

### 14.2 Pre-flight (do before writing code)

1. Run `node -v`. It must be ≥ 20.9.0.
2. Confirm `public/Priyansu_Pattanaik_CV.pdf` exists. **If it is missing, stop and ask the user.** Do not ship a broken Resume link.
3. Check `public/avatar.png`. If it is missing, use the monogram (§8.4) and say so in the report.
4. Run the current `npm run build` once and note its output (the baseline).
5. Run the §11.2 baseline (knip with the new config, jscpd) and save the numbers for the report.

### 14.3 `AGENTS.md` (create at the repo root, with this content)

```md
# Agent rules: priyansu-portfolio
- Source of truth for content: src/content/*.ts. Never edit copy.
- Design source of truth: PORTFOLIO_REDESIGN_PROMPT.md §6 (tokens) and docs/DESIGN-TOKENS.md.
- Tokens only: no raw colors, px, ms, or easings outside src/styles and src/config/design-tokens.ts. Motion helpers read tokens from src/styles/tokens.css and do not copy those values.
- 4px grid; no half-step spacing classes.
- Only these packages may be installed: those in package.json. Ask before adding any. Do not add motion, Framer Motion, or GSAP.
- Before finishing any task: npm run check must pass (typecheck, lint, knip, jscpd, build).
- Server Components by default. `'use client'` stays on the brief §7 list and on components in `src/components/motion/`.
- Approved motion is §9.7: magnetic hover, project and experience card tilt with cursor glow, header hide and show, gliding nav pill, cover parallax, count-up of numbers already in content, fine-pointer cursor glow, and skills tag hover. Animate transform and opacity. Honor `prefers-reduced-motion`. Keep pointer effects off coarse pointers.
```

### 14.4 Build order (stop at each checkpoint and verify before continuing)

| Phase | Work | Checkpoint (must be true before the next phase) |
|---|---|---|
| 0 | Pre-flight (§14.2). Create the branch. Install the `taste-code-review` skill. Create `AGENTS.md`. | Baseline numbers recorded. CV present. |
| 1 | `package.json`, configs (§5). Remove `motion`. Fresh install. | `npm install` clean, with no peer warnings. `tsc` may fail (expected, since old code imports motion). |
| 2 | Tokens and styles: `tokens.css`, `globals.css`, `base.css`, `utilities.css`, `animations.css`. `config/design-tokens.ts`. Fonts in `layout.tsx`. `ThemeScript`. | A blank page renders in light and dark with the correct background and text. No flash of the wrong theme on reload (test with throttled CPU). |
| 3 | `lib/*`, `hooks/*`, `config/navigation.ts`, `types` tightening | Unit-level sanity: `splitHighlights('React and React Native', ['React','React Native'])` returns separate "React" and "React Native" segments (log it once in a scratch script, then delete the script). |
| 4 | `components/ui/*`, `icons`, `layout/*` (Panel, header shell, footer, separators, skip link) | Header, empty panels, separators, and footer render. The rails are continuous, the hairlines are full-bleed, and there is no horizontal scroll at 320px. |
| 5 | `features/profile/*` (without the shader), `profile-links` | Hero matches §8.4–8.5 at 375 and 1440. LCP element = h1. |
| 6 | About, Experience, Projects, Skills, Education, Certifications, Contact | Every string from `src/content` is present (content audit, §15.2). |
| 7 | Command menu (§8.15) + desktop nav + active section + theme toggle | Keyboard-only walkthrough passes (§15.5). |
| 8 | Motion: hero entrance, reveals, dialog, icon swaps, pulse, reduced motion | Motion audit (§15.4) in both preference modes. |
| 9 | Shader (§12.3) | Shader chunk not requested on mobile, under reduced motion, or with saveData. It pauses off-screen. |
| 10 | SEO (§13) | View source shows the full metadata. OG image renders at `/opengraph-image`. JSON-LD validates. |
| 11 | Cleanup (§11.3) | knip 0, jscpd 0, all greps empty, old files gone. |
| 12 | Final verification (§15) and report | Every box checked. |

---

## 15. Final verification checklist (every item must be checked in your report)

### 15.1 Build and code

- [ ] `npm run check` passes: typecheck 0 errors, eslint 0 errors and 0 warnings, knip 0 issues, jscpd 0 clones, and `next build` succeeds with `/` static.
- [ ] `npm ls --depth=0` shows exactly the §5.1 packages, with zero unused dependencies (knip confirms this).
- [ ] All §11.3 greps print nothing.
- [ ] No console errors or warnings in dev or prod (including hydration warnings) in both themes.
- [ ] Root artifacts removed (§11.1 items 33–36). `git status` shows no build outputs.

### 15.2 Content audit

- [ ] For each file in `src/content`, every string value appears in the rendered HTML (`curl -s localhost:3000 > /tmp/page.html` and `rg -F` each value), except `siteConfig.phone` (intentionally hidden).
- [ ] The four certification URLs match the content byte for byte.
- [ ] Prompt LAB renders no link buttons and there is no `href="#"` anywhere.
- [ ] "React Native" is highlighted as one unit in About.

### 15.3 Pixel and spacing audit, at **320, 375, 768, 1024, 1440, 1920** px widths, in **light and dark** (12 screenshots)

- [ ] No horizontal scroll. The rails are continuous from the header to the footer. The full-bleed hairlines reach both viewport edges.
- [ ] Every measured gap, padding, and element size is a multiple of 4px (inspect at least the header, one entry, the tags, the buttons, and the dialog).
- [ ] Text baselines sit on the 4px rhythm (the line heights in §6.3).
- [ ] Radius logic holds: structural surfaces are square, and dialog 16 / items 8 / tags 6 / kbd 4.
- [ ] The column is 768px + 2×8px gutter at ≥ 784px, centered. At 320px nothing is clipped, and the long email wraps or truncates with a visible copy button.
- [ ] Focus rings are fully visible (not clipped by `overflow`) on every interactive element.

### 15.4 Motion audit

- [ ] Hero entrance ≤ 600ms total, opacity/translate only, with no layout shift.
- [ ] Reveals fire once and never reverse. With JS disabled, all content is visible.
- [ ] The dialog opens with a spring and closes faster (120ms) than it opens.
- [ ] Theme toggle: no color transitions flash across the page.
- [ ] With `prefers-reduced-motion: reduce` (DevTools rendering emulation): no translate, scale, or rotate; no pulse; no shader; and the dialog fades only.
- [ ] Only `opacity`, `transform`, and color properties animate (check the Performance panel: no layout or paint storms during reveals).
- [ ] The Live dot and the shader are the only continuously running animations, and the shader pauses off-screen and in hidden tabs.

### 15.5 Accessibility

- [ ] axe CLI shows 0 violations in both themes. Lighthouse Accessibility is 100.
- [ ] Keyboard only: skip link → header → every link and button in order → ⌘K/Ctrl K → arrows → Enter navigates and focuses the section heading → Esc returns focus to the trigger.
- [ ] Screen reader smoke test (VoiceOver or NVDA): landmarks, heading outline (h1 → h2 → h3), and the "copied" and theme announcements are read.
- [ ] 200% zoom and 320px reflow are OK. Windows High Contrast (forced colors) shows the borders and focus.

### 15.6 Performance and SEO

- [ ] Lighthouse mobile and desktop meet §12.1 (attach the scores, not the JSON).
- [ ] The initial JS script result is ≤ 130 KB gzip. The shader and command chunks are lazy and within budget.
- [ ] `/opengraph-image`, `/icon`, `/apple-icon`, `/robots.txt`, `/sitemap.xml`, and `/llms.txt` all return 200 with the correct content types.
- [ ] Rich Results / Schema validator: the JSON-LD is valid.

### 15.7 Report (your final message must contain)

1. A summary of what changed, plus the before/after numbers: knip, jscpd %, initial JS KB, and Lighthouse ×4 ×2.
2. A list of deleted files and dependencies.
3. Content discrepancies (§11.4) and any "Token gaps" (§0).
4. Anything you could not verify, and why.

---

## 16. Agent-specific notes

### 16.1 Grok

- If the repository is not attached or reachable, ask the user to attach it (zip or GitHub URL) before starting. Do not reconstruct files from this brief's descriptions of the old code.
- Output **complete files**, never diffs with "…rest unchanged". Give each file under a heading with its exact path. Deliver in the §14.4 phase order. **Stop at each checkpoint** and wait for the user to confirm the verification output before continuing.
- If you cannot run commands, give the exact commands for the user to run at each checkpoint, plus the expected output.
- Do not suggest optional extra features or packages. If something in this brief seems wrong, say so in one sentence and follow the brief unless the user overrides it.

### 16.2 Antigravity

- Use **Planning** mode. Produce an Implementation Plan artifact that mirrors §14.4, and get it approved before editing files. Produce a Task List artifact and tick off the phases.
- Workspace skills load from `.agents/skills/<name>/SKILL.md` (the legacy `.agent/skills/` path still works). Global skills load from `~/.gemini/config/skills/`. Before any UI code, load `design-taste`, and use `taste-*`, `better-design`, and `taste-code-review` at checkpoints (§4). Workspace rules: `AGENTS.md` (also read `GEMINI.md` / `.agents/rules/*.md` if present).
- Legacy saved **workflows** are no longer supported after 2026-10-19, so do not rely on them. Use skills and this brief instead.
- Run every command in the integrated terminal and paste the real outputs into the walkthrough. Never claim a check passed without its output.
- Use the browser agent for the §15.3 screenshots (12 total) and the §15.4 reduced-motion check, and attach them to the Walkthrough artifact.
- Reject any terminal command that installs a package not in §5.1, and any change to `src/content/*` values.
