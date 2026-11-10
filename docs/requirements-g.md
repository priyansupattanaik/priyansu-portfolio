# Requirements Tracking Document (Card Desk Graphics Fix & Rebuild Pass)

**Document Path**: `docs/requirements-g.md`  
**Status**: Initialized in Milestone 1 (Baseline Snapshot & Tracking Setup)  
**Branch**: `fix/graphics`  
**Baseline Commit**: `3f33730` ("snapshot before graphics")  
**Target Specification**: `ORIGINAL_REQUEST.md` & `PROJECT.md`  

---

## 1. Requirements Inventory (R1 – R5)

### R1. Repository Check, Snapshot, and Baseline
- [x] Inspect the repository to confirm the Card Desk build exists (`src/components/sections` with Hero, Work, Experience, Education, Certifications, Skills, Connect, Contact; `src/content`).
- [x] Commit the baseline state locally as "snapshot before graphics" (commit `3f33730`).
- [x] Create and checkout branch `fix/graphics`.
- [x] Record baselines before modifying code:
  - [x] Save visible text nodes and link hrefs to `docs/evidence/baseline/text-before-g.json`.
  - [x] Capture section screenshots at 390px and 1440px to `docs/screenshots-before-g/`.
- [x] Initialize requirements tracking in `docs/requirements-g.md`.
- [ ] Maintain passing status across existing scripts (`scripts/audit.mjs`, `interaction-test.mjs`, `mutation-test.mjs`, `responsive-test.mjs`, `responsive-mutation-test.mjs`).

---

### R2. Defect Verification and Resolution (D1 to D16)
Reproduce and record the root cause for defects D1 through D16 in `docs/evidence/graphics-diagnosis.md`, then implement fixes following the graphic system:

- [ ] **D1: Hard-Shadow Layer Stacking Context & Grid Stretch Bleed**
  - Fix hard-shadow layers stretching to grid row height across cards (Work card 02 Vision Guard AI, Skills cards 01, 03, 04, 05, 07). Ensure shadow layer is attached directly to the card itself via isolation stacking context, not to wrappers or grid cells.
- [ ] **D2: Tall Reveal Observer at Mobile Viewports**
  - Fix Skills cards 06 to 08 missing at 390px viewport. Ensure Reveal elements taller than 70% viewport use observer threshold 0 and rootMargin "0px 0px -10% 0px".
- [ ] **D3: Prompt LAB Media Frame Eager Loading**
  - Fix empty grey Prompt LAB media frame at 390px. Ensure eager loading for images within 1.5 viewports and eliminate lazy loading inside hidden Reveal containers.
- [ ] **D4: Media Frame Standardization & Typography**
  - Fix Career Copilot media frame blank white bar at 1440px, caption spacing, text link styling, and lack of top browser bar. Implement unified media frame with 28px top bar (three 8px circles), aspect-ratio alignment in row 1, 20px caption spacing, and pill links for Repo/Live.
- [ ] **D5 & D6: Hero ID Badge & Decorative SVG Cluster**
  - Rebuild Hero ID badge (300x440px desktop, 240x352px mobile) with cobalt lanyard slot strip, edge-to-edge photo area (252px desktop / 200px mobile), mono uppercase name, display "AI Engineer", barcode strip, and decorative SVG shape cluster behind badge (viewBox 0 0 560 560 with quarter circle in cobalt, circle in ice, semicircle in mint, rounded square in lilac, ink bars, dot grid). Set hero name font-size using `clamp(3rem, Xvw, 10rem)` ensuring >= 144px at 1440px.
- [ ] **D7: Skip Link Clipping & Stray Dot Elimination**
  - Identify and remove stray 2px blue dot artifacts at top-left of viewport and under headings. Ensure skip link is fully clipped at rest (`clip-path: inset(50%)`).
- [ ] **D8: Experience Section Rebuild**
  - Experience section: remove "Completed" label and out-of-palette red color (`--done: #c41212`). Convert four work items into indexed tiles ("01" to "04") with palette fills (mint, ice, lilac, card).
- [ ] **D9: Education Section Rebuild**
  - Education section: remove floating rail and circles. Implement two equal-height cards (CDAC Mumbai, Trident Academy) with header bars holding dates (lilac and ice).
- [ ] **D10: Certifications Section Punched Holes**
  - Certifications section: remove external semicircles. Implement two 12px punched holes inside card edges along the dashed perforation line with >= 8px margin from borders.
- [ ] **D11: Connect Marks & Interactive Arrows**
  - Connect section: render verified Medium mark at 24px in 48px tile without clipping. Replace text arrow glyphs with 16px SVG arrows translating 4px up/right on hover.
- [ ] **D12: Contact Section Ergonomics & Decorative Envelope**
  - Contact section: fix email break at 390px by placing `<wbr>` before `@`. Enlarge Copy button to >= 44px height with 1200ms feedback. Add decorative envelope SVG graphic in right column at >= 1024px.
- [ ] **D13: Skills Grid & Chip Styling**
  - Skills section: eight group cards in FACTS order with cycling header colors. Implement logo grid (minmax 5.5rem, 24px/28px solid ink logos, centered name) and chip rows without resting shadows, equal chip heights, and hover/press states.
- [ ] **D14: Project Caption Preservation**
  - Preserve existing project captions and scene statements without modification; list them in the final report for confirmation.
- [ ] **D15: Section Corner Decorative Shapes**
  - Add section corner decorative shapes (Work: cobalt semicircle, Experience: mint circle with dot, Education: lilac rounded square with ice circle, Certifications: ice triangle, Skills: three mint bars, Connect: cobalt circle with ring), hidden below 480px.
- [ ] **D16: Strict Palette & String Whitelist Enforcement**
  - Enforce strict palette and string constraints across the site. Zero warm colors, gradients (except dot grid), blurred shadows, em dashes, exclamation marks, and prohibited buzzwords.

---

### R3. Graphic System & Design Constraints
- [ ] **Palette Whitelist Compliance**:
  - Core Palette: `--paper` (`#E9EDF3`), `--paper-2` (`#DDE3EC`), `--card` (`#FFFFFF`), `--ink` (`#0B0D12`), `--text-secondary` (`#4A5262`), `--text-tertiary` (`#5C6474`), `--cobalt` (`#2F4BFF`), `--ice` (`#A8DCFF`), `--mint` (`#9FF0D2`), `--lilac` (`#C9C4FF`).
  - Dark Network Palette (hover profile cards only): `--profile` (`#0F1117`), `--profile-text` (`#ECEFF4`), `--profile-muted` (`#8B93A1`), `--profile-line` (`rgba(255, 255, 255, 0.12)`), `--profile-badge` (`rgba(0, 0, 0, 0.7)`).
- [ ] **Banned Elements Zero Count**:
  - Zero gradients (except dot grid pattern), blurred shadows, backdrop-filter (except none), canvas, WebGL, shaders, particle libraries, custom cursors, smooth-scroll libraries, scroll-capturing, Lottie, stock/AI imagery, fake UI, emoji (except Medium bio), warm colors (red, orange, yellow, pink), neural-network node graphics, robots, brains, sparkle icons, em dashes, exclamation marks, or prohibited buzzwords.
- [ ] **Shadow Layer Mechanism**:
  - Shadow layers must be children of cards with `isolation: isolate` and `transform: translate(var(--sx), var(--sy))`. No shadow layer on wrappers.
- [ ] **Decorative Graphic Constraints**:
  - All decorative graphics must carry `data-decor=""`, `aria-hidden="true"`, `focusable="false"`, `pointer-events: none`, `z-index: var(--z-base)`. Must not intersect text or interactive rectangles (except hero badge over cluster), max 35% section area (45% for hero cluster).
- [ ] **Graphic Kit Delivery**:
  - Create `docs/graphics/kit.html` and capture screenshot `docs/graphics/kit.png` documenting all graphics, tokens, badges, marks, and corner shapes.

---

### R4. Automated Testing & Verification Infrastructure
- [ ] **Graphics Test Suite (`pnpm test:graphics`)**:
  - Create and maintain `scripts/graphics-test.mjs` running across 18 widths: `[280, 320, 360, 375, 390, 480, 600, 768, 900, 1024, 1180, 1280, 1366, 1440, 1536, 1680, 1920, 2560]` testing criteria G1 through G16.
- [ ] **Graphics Mutation Suite (`pnpm test:graphics-mutation`)**:
  - Create `scripts/graphics-mutation-test.mjs` injecting runtime mutations GM1 through GM11 to demonstrate test sensitivity.
- [ ] **Audit Script Update**:
  - Update `scripts/audit.mjs` to validate palette compliance (zero `#c41212`), shadow layer structure, decorative attributes, z-index tokens, and absence of unused code or new runtime dependencies.
- [ ] **Responsive Mutation Test Fix**:
  - Fix RM3 query selector in `scripts/responsive-mutation-test.mjs` so 12/12 mutations pass.
- [ ] **Visual Critic Gate**:
  - Visual review scoring (1 to 5) across 8 criteria: graphic consistency, focal hierarchy, composition, detail polish, logo quality, media treatment, mobile quality, and originality; each score >= 4 in `docs/evidence/critic/`.
- [ ] **Adversarial Audit**:
  - Identify and fix >= 10 defects/edge cases documented in `docs/evidence/adversarial-g/`.

---

### R5. Final Delivery and Clean Handoff
- [ ] **Clean Production Build & Test Exit 0**:
  - All test suites exit 0: `node scripts/audit.mjs`, `pnpm test:graphics`, `pnpm test:graphics-mutation`, `pnpm test:responsive`, `pnpm test:mutation`, `pnpm test:interaction`, `pnpm typecheck`, `pnpm lint`, `knip`, `jscpd`.
- [ ] **Mobile Lighthouse Audit**:
  - Production build scores: Performance >= 90, Accessibility = 100, Best Practices >= 95, SEO = 100.
- [ ] **Contact Sheets**:
  - Generate contact sheets at 390px, 768px, and 1440px in `docs/evidence/graphics/contact-sheets/`.
- [ ] **Comprehensive Final Report**:
  - Produce final report in `docs/FINAL_REPORT_G.md` with complete diagnostic, verification, and spot-check documentation.

---

## 2. Acceptance Criteria Detailed Checklist

### Baseline & Defect Rectification
- [x] Local baseline snapshot committed to git (`3f33730`) and branch `fix/graphics` created before code modifications.
- [x] Baseline text nodes and link hrefs captured in `docs/evidence/baseline/text-before-g.json` and screenshots in `docs/screenshots-before-g/`.
- [x] Root cause and file references documented for D1 to D16 in `docs/evidence/graphics-diagnosis.md`.
- [ ] **G1**: Every shadow layer rectangle matches its parent card's border box translated by its offset token within 1px at rest, with no shadow on non-card wrappers.
- [ ] **G2**: Cards sharing a grid row have matching heights within 1px; no ink bleed visible under cards in row.
- [ ] **G3**: All 3 project cards, 8 skill cards, 4 experience tiles, 2 education cards, and 4 certification tickets render with complete images and opacity 1 at all tested viewport widths.
- [ ] **G4**: Project media frames have no blank bars, include 28px top bar with three circles, row 1 frames have matching heights within 2px at >= 1024px, caption spacing >= 20px, and pill links have min-height 2.25rem.
- [ ] **G5**: All visible element colors, fills, and strokes strictly match tokens in the defined palette.
- [ ] **G6**: All visible text nodes match approved content facts, allowed UI labels, or preserved project captions.
- [ ] **G7**: No undeclared element smaller than 6px in both dimensions; skip link invisible at rest.
- [ ] **G8**: Decorative SVGs carry `data-decor`, `aria-hidden="true"`, `focusable="false"`, `pointer-events: none`, stay within size caps, cause no horizontal overflow, and do not overlap text.
- [ ] **G9**: Hero badge photo fills area within 1px, lanyard slot is contained in cobalt strip and does not overlap photo, computed hero name font-size at 1440px is >= 144px without overflow, and shape cluster sits behind badge.
- [ ] **G10**: Skill logos render at 24px or 28px centered within 1px in cells, viewBox and bounding box validated, all chips have equal height per card, and Medium mark renders unclipped.
- [ ] **G11**: Both holes on certification tickets lie inside card bounds with >= 8px margin and align with perforation line.
- [ ] **G12**: Email address at >= 320px breaks only at `@` or not at all; Copy button is >= 44px tall with 1200ms feedback; decorative envelope renders only at >= 1024px.
- [ ] **G13**: Connect marks are 24px in 48px tiles; row arrows are 16px SVG moving 4px up/right on hover.
- [ ] **G14**: Motion completes with `data-motion="done"` and identity transform; reduced motion renders all graphics static.

### Testing, Mutation, and Audit Verification
- [ ] `pnpm test:graphics` passes across all 18 specified viewport widths (280px to 2560px) in chromium (and webkit if available) with zero failures.
- [ ] `pnpm test:graphics-mutation` successfully catches all mutations GM1 through GM11 with explicit failure reports.
- [ ] `scripts/audit.mjs` passes with zero violations including new palette, shadow, and decorative SVG checks.
- [ ] Existing test suites (`interaction-test`, `mutation-test`, `responsive-test`, `responsive-mutation-test`) continue to exit 0.
- [ ] Knip and jscpd report clean with zero unused graphics code or duplicate code blocks.
- [ ] Mobile Lighthouse audit on production build scores Performance >= 90, Accessibility = 100, Best Practices >= 95, SEO = 100.
- [ ] Visual critic scores >= 4 across all 8 criteria for each section documented in `docs/evidence/critic/`.
- [ ] Adversarial audit identifies, tests, and resolves at least 10 defects/edge cases in `docs/evidence/adversarial-g/`.
- [ ] Graphic kit sheet generated at `docs/graphics/kit.html` and screenshot at `docs/graphics/kit.png`.
- [ ] Contact sheets generated for viewports 390, 768, 1440 in `docs/evidence/graphics/contact-sheets/`.
- [ ] Comprehensive final report delivered at `docs/FINAL_REPORT_G.md` with git commit on `fix/graphics`.
