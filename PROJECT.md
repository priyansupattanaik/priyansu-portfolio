# Project: Card Desk Portfolio Graphics Fix and Rebuild Pass

## Architecture
- **Framework**: Next.js 16.4.5 (App Router with Turbopack), React 19.3.1, TypeScript 5.9.3.
- **Styling**: Tailwind CSS 4.3.5 / PostCSS 8.5.32, custom design tokens in `src/styles/tokens.css`, global styles in `src/styles/globals.css`.
- **Motion**: Motion 14.10.1 (Framer Motion), central `MotionRoot.tsx` IntersectionObserver reveal system, draggable ID badge with spring physics.
- **Card Desk Aesthetic**: Tactile neobrutalist card system with hard ink shadows (`isolation: isolate`, `.lift-s` background `var(--ink)`), strict 10-color palette, unclipped brand marks, precise typography clamps.
- **Testing**: Playwright test suites (`scripts/graphics-test.mjs`, `scripts/graphics-mutation-test.mjs`, `scripts/audit.mjs`, `interaction-test.mjs`, `mutation-test.mjs`, `responsive-test.mjs`, `responsive-mutation-test.mjs`).

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | Baseline Git & Branch | Commit baseline snapshot "snapshot before graphics" and create branch `fix/graphics` | M1 | R1 |
| 2 | Baseline Text Capture | Capture visible text nodes and link hrefs to `docs/evidence/baseline/text-before-g.json` | M1 | R1 |
| 3 | Baseline Screenshots | Capture section screenshots at 390px and 1440px to `docs/screenshots-before-g/` | M1 | R1 |
| 4 | Requirements Tracking | Initialize `docs/requirements-g.md` tracking R1 to R5 | M1 | R1 |
| 5 | Defect Diagnosis Doc | Record root cause and files for D1 to D16 in `docs/evidence/graphics-diagnosis.md` | M1 | R2 |
| 6 | D1: Shadow Stacking Context | Card-bound shadow layer stacking context (`isolation: isolate`, `.lift-s` inside `.lift`), prevent row stretch bleed | M2 | R2 (D1) |
| 7 | D2: Tall Reveal Observer | Reveal elements > 70% vh use observer threshold 0 and rootMargin "0px 0px -10% 0px" | M2 | R2 (D2) |
| 8 | D3: Eager Media Loading | Remove `loading="lazy"` from Prompt LAB / hidden Reveal containers; eager load media | M2 | R2 (D3) |
| 9 | D5 & D6: Hero ID Badge & Cluster | Rebuild badge (300x440 / 240x352), cobalt lanyard slot strip, photo (252/200), mono uppercase name, "AI Engineer", barcode, 560x560 SVG cluster, clamp >= 144px | M2 | R2 (D5, D6) |
| 10 | D7: Skip Link Clipping | Fully clip `.skip` at rest (`clip-path: inset(50%)`) to eliminate stray 2px blue dot | M2 | R2 (D7) |
| 11 | D16: Strict Palette Whitelist | Purge `--done: #c41212`, enforce strict 10-color palette whitelist across CSS and components | M2 | R2 (D16) |
| 12 | D4: Project Media Frames | 28px top browser bar (three 8px circles), aspect-ratio fit, 20px caption spacing, pill links (min 2.25rem) | M3 | R2 (D4) |
| 13 | D8: Experience Rebuild | Remove "Completed" label, convert items to indexed tiles ("01"-"04") with palette fills (mint, ice, lilac, card) | M3 | R2 (D8) |
| 14 | D9: Education Rebuild | Remove floating rail and dots; 2 equal-height cards with lilac and ice date headers | M3 | R2 (D9) |
| 15 | D10: Certifications Punched Holes | 12px punched holes inside card edges along perforation line (>= 8px margin from borders) | M3 | R2 (D10) |
| 16 | D11: Connect Marks & Arrows | Unclipped Medium mark (24px in 48px tile), 16px SVG arrows translating 4px up/right on hover | M3 | R2 (D11) |
| 17 | D12: Contact Ergonomics | Email `<wbr>` before `@` at 390px, Copy button >= 44px with 1200ms feedback, desktop envelope SVG | M3 | R2 (D12) |
| 18 | D13: Skills Grid & Chips | 8 group cards in FACTS order, logo grid (minmax 5.5rem, 24/28px logos), chip rows without resting shadows | M3 | R2 (D13) |
| 19 | D14: Caption Preservation | Preserve all 3 project captions and 5 scene statements verbatim | M3 | R2 (D14) |
| 20 | D15: Section Corner Shapes | Corner decorative SVGs on 6 sections (`data-decor`, hidden below 480px) | M3 | R2 (D15) |
| 21 | R3-Kit: Graphic Kit Sheet | Create `docs/graphics/kit.html` and screenshot `docs/graphics/kit.png` documenting all graphics | M3 | R3 |
| 22 | R4: Graphics Test Suite | Create `scripts/graphics-test.mjs` (`pnpm test:graphics`) across 18 viewports testing G1-G16 | M4 | R4 |
| 23 | R4: Graphics Mutation Suite | Create `scripts/graphics-mutation-test.mjs` (`pnpm test:graphics-mutation`) testing GM1-GM11 | M4 | R4 |
| 24 | R4: Audit Script Update | Update `scripts/audit.mjs` for palette, shadow layers, decorative SVGs, tokens | M4 | R4 |
| 25 | R4: RM3 Test Selector Fix | Fix RM3 query selector in `scripts/responsive-mutation-test.mjs` | M4 | R4 |
| 26 | R4: Test Ready Signal | Publish `TEST_READY.md` upon completion of test infrastructure | M4 | R4 |
| 27 | R4: Full Test Execution | Verify exit 0 on all test suites (graphics, mutation, audit, interaction, responsive, knip, jscpd, typecheck, lint) | M5 | R4, R5 |
| 28 | R4: Adversarial Audit | Identify and resolve >= 10 defects/edge cases in `docs/evidence/adversarial-g/` | M5 | R4 |
| 29 | R4: Visual Critic Gate | Visual review scoring (>= 4 across 8 criteria) documented in `docs/evidence/critic/` | M5 | R4 |
| 30 | R5: Mobile Lighthouse | Mobile Lighthouse report (Perf >= 90, A11y 100, BP >= 95, SEO 100) | M5 | R5 |
| 31 | R5: Contact Sheets | Generate contact sheets at 390px, 768px, 1440px in `docs/evidence/graphics/contact-sheets/` | M5 | R5 |
| 32 | R5: Final Report & Git Commit | Comprehensive `docs/FINAL_REPORT_G.md` and commit to `fix/graphics` | M6 | R5 |

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| 1 | Baseline Snapshot & Setup | Git branch `fix/graphics`, baseline commit, text & screenshot capture, `requirements-g.md`, `graphics-diagnosis.md` | none | IN_PROGRESS |
| 2 | Foundations, Hero & Core Fixes | Tokens, strict palette, skip link, shadow stacking context, tall reveal observer, eager media, Hero badge & cluster | M1 | PLANNED |
| 3 | Content Sections & Graphic Kit | Media frames, Work, Experience, Education, Certifications, Skills, Connect, Contact, corner SVGs, `kit.html` & `kit.png` | M2 | PLANNED |
| 4 | E2E Automated Testing Track | `graphics-test.mjs` (G1-G16), `graphics-mutation-test.mjs` (GM1-GM11), `audit.mjs` expansion, RM3 fix, `TEST_READY.md` | M1 | PLANNED |
| 5 | Verification, Critic Gate & Audit | Run all suites, Adversarial audit (10 edge cases), Visual critic gate, Lighthouse mobile, contact sheets | M3, M4 | PLANNED |
| 6 | Final Delivery & Handoff | `docs/FINAL_REPORT_G.md`, final commit on `fix/graphics` | M5 | PLANNED |

## Interface Contracts
### Card Component ↔ Shadow Layer
- `.lift`: `position: relative; isolation: isolate; border-radius: var(--radius-16); contain: layout;`
- `.lift-s`: `position: absolute; inset: 0; z-index: -1; border-radius: inherit; background: var(--ink); pointer-events: none; transform: translate(var(--sx, var(--shadow-8)), var(--sy, var(--shadow-8)));`
- `.lift-f`: `position: relative; z-index: var(--z-content); background: var(--card); height: 100%; min-height: 100%; flex: 1 1 100%;`

### Reveal Component ↔ IntersectionObserver
- Elements > 70% vh: `threshold: 0; rootMargin: "0px 0px -10% 0px";`
- Standard elements: `threshold: 0.15; rootMargin: "0px 0px -10% 0px";`

### Decorative SVGs
- Attributes: `data-decor=""`, `aria-hidden="true"`, `focusable="false"`, `style="pointer-events: none; z-index: var(--z-base);"`
- Visibility: Hidden via `@media (max-width: 479px) { display: none; }`
- Max area: <= 35% section area (<= 45% for Hero cluster).

### Palette Whitelist
- Core Palette:
  - `--paper`: `#E9EDF3`
  - `--paper-2`: `#DDE3EC`
  - `--card`: `#FFFFFF`
  - `--ink`: `#0B0D12`
  - `--text-secondary`: `#4A5262`
  - `--text-tertiary`: `#5C6474`
  - `--cobalt`: `#2F4BFF`
  - `--ice`: `#A8DCFF`
  - `--mint`: `#9FF0D2`
  - `--lilac`: `#C9C4FF`
- Profile Card Dark Palette (hover only):
  - `--profile`: `#0F1117`
  - `--profile-text`: `#ECEFF4`
  - `--profile-muted`: `#8B93A1`
  - `--profile-line`: `rgba(255, 255, 255, 0.12)`
  - `--profile-badge`: `rgba(0, 0, 0, 0.7)`

## Code Layout
- `src/styles/tokens.css`: Design tokens (colors, spacing, shadows, radii, z-index, typography clamps)
- `src/styles/globals.css`: Global styles, layout utilities, media frame, card lift mechanics, corner SVGs
- `src/components/sections/`: Hero, Work, Experience, Education, Certifications, Skills, Connect, Contact
- `src/components/badge/`: IdBadge, Lanyard, Barcode
- `src/components/covers/`: CoverCopilot, CoverVision, CoverPromptLab, MotionCover
- `src/components/motion/`: MotionRoot, Reveal
- `src/components/ui/`: Lift, Card, Button, CopyButton, Pill, SkillChip, SkillTile
- `src/content/`: projects, experience, education, certifications, skills, profile, socials
- `scripts/`: audit.mjs, graphics-test.mjs, graphics-mutation-test.mjs, responsive-test.mjs, responsive-mutation-test.mjs, interaction-test.mjs, mutation-test.mjs
- `docs/`:
  - `docs/requirements-g.md`
  - `docs/evidence/graphics-diagnosis.md`
  - `docs/evidence/baseline/text-before-g.json`
  - `docs/screenshots-before-g/`
  - `docs/graphics/kit.html` & `docs/graphics/kit.png`
  - `docs/evidence/critic/`
  - `docs/evidence/adversarial-g/`
  - `docs/evidence/graphics/contact-sheets/`
  - `docs/FINAL_REPORT_G.md`
