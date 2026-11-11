# Test Infrastructure and Verification Methodology

**Document Path**: `TEST_INFRA.md`  
**System**: Card Desk Portfolio Verification Engine  
**Milestone**: Milestone 4 — E2E Automated Verification & Testing Track  
**Standards Compliance**: WCAG 2.2 AA, W3C CSS Containment Level 2, Core Web Vitals  

---

## 1. Executive Test Architecture

The Card Desk portfolio employs an automated verification architecture that executes dual-track testing across both static rules and dynamic runtime environments. The test engine combines Playwright headless browser automation, Next.js server runtime sandboxing, AST-level static code auditing, and fault injection mutation testing.

```
+-------------------------------------------------------------------------------+
|                             Card Desk Test Suite                              |
+-------------------------------------------------------------------------------+
       |                                |                              |
       v                                v                              v
+---------------+              +------------------+             +---------------+
| Static Audit  |              | Functional & E2E |             | Fault Harness |
| (audit.mjs)   |              | (Playwright)     |             | (Mutations)   |
+---------------+              +------------------+             +---------------+
| - Palette Whitelist          | - graphics-test  |             | - graphics-   |
| - Banned Words               |   (G1-G16)       |             |   mutation    |
| - Zero Fixed Heights         | - responsive-test|             |   (GM1-GM11)  |
| - Safe Areas & Viewport      |   (RV1-RV12)     |             | - responsive- |
| - Z-index & Tokens           | - interaction-   |             |   mutation    |
| - CSS Transition Hygiene     |   test           |             |   (RM1-RM12)  |
+---------------+              +------------------+             +---------------+
```

### 1.1 Test Suite Inventory

| Script | Command | Purpose | Verification Scope |
|---|---|---|---|
| `scripts/graphics-test.mjs` | `pnpm test:graphics` | E2E Graphics System Verification | 18 viewports across criteria G1 through G16 |
| `scripts/graphics-mutation-test.mjs` | `pnpm test:graphics-mutation` | Graphics Mutation Sensitivity | Fault injection GM1 through GM11 |
| `scripts/responsive-test.mjs` | `pnpm test:responsive` | Responsive Layout & Reflow | 21 device profiles & sweep across 280px–3440px (RV1–RV12) |
| `scripts/responsive-mutation-test.mjs` | `pnpm test:responsive-mutation` | Responsive Mutation Sensitivity | Fault injection RM1 through RM12 |
| `scripts/interaction-test.mjs` | `pnpm test:interaction` | Micro-interactions & Physics | Lanyard drag, social hover cards, focus trapping |
| `scripts/audit.mjs` | `node scripts/audit.mjs` | Static & Runtime Audit Gate | Zero dependencies, token hygiene, palette compliance |

---

## 2. Testing Methodologies

### 2.1 Category-Partition Method

The input domain of the application is decomposed into orthogonal functional categories, partitioning environmental parameters and UI states into equivalence classes:

1. **Viewport Width Partitions**:
   - *Folded/Narrow Mobile*: `280px` (Samsung Galaxy Fold folded).
   - *Compact Mobile*: `320px`, `360px`, `375px`, `390px` (iPhone SE, Galaxy Note 3, iPhone 13).
   - *Phablet & Large Mobile*: `480px`, `600px` (Galaxy A55, small tablets).
   - *Tablet Portrait*: `768px`, `834px`, `900px` (iPad Mini, iPad Pro 11).
   - *Tablet Landscape & Small Desktop*: `1024px`, `1180px`, `1280px` (iPad Mini landscape, standard laptops).
   - *HD & Standard Desktop*: `1366px`, `1440px`, `1536px`, `1680px` (1440p laptops, standard monitors).
   - *Large Desktop & Ultrawide*: `1920px`, `2560px` (FHD, QHD monitors).

2. **Input and Interaction Profiles**:
   - `(hover: none) and (pointer: coarse)`: Touch-first mobile devices requiring >= 44x44px target bounds, zero hover-dependent disclosures, tap-to-expand.
   - `(hover: hover) and (pointer: fine)`: Mouse/trackpad desktop devices with spring hover feedback, diagonal arrow translations, hover card popups.

3. **Motion Preferences**:
   - `prefers-reduced-motion: no-preference`: Full spring animations, lanyard physics, card lifts, and extrude reveals.
   - `prefers-reduced-motion: reduce`: Zero CSS animations (`animation: none !important`), static card rendering, instant state transitions.

4. **Component Categories**:
   - *Hero ID Badge*: Lanyard slot containment, edge-to-edge photo box, mono typography, behind-badge shape cluster.
   - *Project Bento Grid*: Row 1 equal heights, 28px browser bar, caption spacing >= 20px, pill action links.
   - *Experience Tiles*: Numbered index tiles ("01" to "04"), palette cycling (`mint`, `ice`, `lilac`, `card`).
   - *Education Cards*: Two equal-height cards, date header bars (`lilac` and `ice`), zero floating rails.
   - *Certification Tickets*: Two 12px punched holes inside card edges along perforation line (>= 8px margins).
   - *Skills Matrix*: 8 group cards, logo grid (`minmax(5.5rem, 1fr)`), chip rows with uniform heights, resting shadow elimination.
   - *Connect Rows*: 24px marks in 48px tiles, unclipped Medium mark, 16px diagonal hover arrows.
   - *Contact Form*: Mobile email break before `@`, >= 44px copy button, 1200ms feedback timer, desktop envelope SVG.

---

### 2.2 Boundary Value Analysis (BVA)

Critical transition thresholds are probed at exact boundary values to guarantee continuity and avoid layout collapse:

| Boundary / Breakpoint | Test Condition | Verification Target |
|---|---|---|
| **280px** | Minimum supported width | Zero horizontal overflow (`scrollWidth <= clientWidth`), hero name and badges fit. |
| **319px / 320px** | WCAG 1.4.10 Reflow threshold | 400% zoom reflow equivalent; email break `<wbr>` before `@`; zero clipped text. |
| **479px / 480px** | Section corner decorative graphics | Hidden at `<= 479px`; visible and positioned at `>= 480px`. |
| **767px / 768px** | Nav transition threshold | Mobile hamburger bar collapses; desktop pill navigation expands. |
| **1023px / 1024px** | Work row 1 & Contact Envelope | Work row 1 frames transition to matching heights (within 2px); decorative envelope appears. |
| **1440px** | Hero display typography clamp | Computed font-size of hero name must equal or exceed `144px` with zero line overflow. |
| **2560px** | Maximum desktop boundary | Max-width containment containers (`.wrap`) center without stretching or ink voids. |
| **44px** | WCAG 2.5.5 / 2.5.8 Target Size | Buttons, pills, touch targets must be >= 44px in both dimensions on mobile profiles. |
| **8px** | Certification punch hole margin | Punched holes must remain >= 8px inside card border box along the dashed perforation. |
| **20px** | Project caption top spacing | Spacing between media frame bottom and caption text top must be >= 20px. |
| **1px** | Shadow layer translation delta | Card face must match shadow layer dimensions; delta between card box and shadow <= 1px. |

---

### 2.3 Pairwise / Combinatorial Testing

To prevent exponential combination explosion while guaranteeing multi-dimensional defect coverage, orthogonal pairwise arrays are evaluated:

| Test Dimension A | Test Dimension B | Coverage Guarantee |
|---|---|---|
| Viewport Width (18 widths) | Browser Engine (`chromium`, `webkit`, `firefox`) | Cross-engine font rasterization, flexbox calculation, and SVG rendering fidelity. |
| Viewport Width (18 widths) | Color Scheme (`light`, `forced-colors`) | Contrast ratio and system border accessibility. |
| Motion Profile (`standard`, `reduce`) | Reveal Trigger (0%, 15%, scroll position) | Zero stranded hidden cards (`opacity: 0`) under all scroll conditions. |
| Pointer Type (`coarse`, `fine`) | Interactive Target (Button, Chip, Card, Row) | Touch targets meet >= 44px on coarse pointers; hover states fire only on fine pointers. |

---

### 2.4 Real-World Workloads & Stress Testing

1. **Rapid Mobile Scroll & Intersection Triggering**:
   Simulates fast fling scrolling across mobile viewports (390px, 320px) to verify that tall cards (> 70% viewport height) trigger `data-motion="in"` with `threshold: 0` before leaving the viewport, preventing empty card voids.

2. **Lanyard Physics Drag & Spring-Back**:
   Simulates mouse dragging of the Hero ID badge with an 8-step displacement trajectory (+80px X, +120px Y), continuous 40ms interval sampling of the lanyard SVG anchor point (gap <= 2px), and validates return to rest `DOMMatrix` within 1200ms.

3. **Copy Button Feedback Window**:
   Exercises the Contact email copy interaction: activates copy event, verifies immediate label transition to "Copied", and asserts exactly 1200ms active window before returning to "Copy".

4. **Multi-Column Row Height Normalization**:
   Loads Work row 1 (Career Copilot and Vision Guard AI) and Skills row 1 (Languages and AI & GenAI) under differing content lengths to verify that `.lift-f` stretches to fill 100% of the grid cell height, preventing resting shadow voids or ink bleed.

---

## 3. Automated Graphics Verification Suite (G1 to G16)

The test suite `scripts/graphics-test.mjs` executes across 18 viewport widths:
`[280, 320, 360, 375, 390, 480, 600, 768, 900, 1024, 1180, 1280, 1366, 1440, 1536, 1680, 1920, 2560]`.

| Test ID | Evaluation Criteria | Verification Technique |
|---|---|---|
| **G1** | Hard-Shadow Layer Stacking Context | Bounding client rect comparison between card face `.lift-f` and shadow `.lift-s`; verifies delta matches `--sx` and `--sy` within 1px; asserts zero shadow on non-card wrappers. |
| **G2** | Grid Row Height Matching & Ink Bleed | Compares heights of sibling cards in grid rows (Work row 1, Skills rows); asserts row height matching within 1px; verifies card face background completely obscures under-card void. |
| **G3** | Content Completeness & Visibility | Asserts 3 project cards, 8 skill cards, 4 experience tiles, 2 education cards, 4 certification tickets render with complete images and `opacity: 1` at all viewports. |
| **G4** | Project Media Frames Standardization | Verifies 28px top browser chrome with three 8px circles; zero letterbox bars; row 1 frame height equality within 2px at >= 1024px; caption top spacing >= 20px; pill links min-height 2.25rem. |
| **G5** | Palette Whitelist Enforcement | Inspects computed colors, backgrounds, fills, and strokes of all visible elements against 10-color whitelist (`#E9EDF3`, `#DDE3EC`, `#FFFFFF`, `#0B0D12`, `#4A5262`, `#5C6474`, `#2F4BFF`, `#A8DCFF`, `#9FF0D2`, `#C9C4FF`). |
| **G6** | Content Integrity & Captions | Verifies exact string preservation for all 3 project captions, scene statements, education facts, and absence of buzzwords or em dashes. |
| **G7** | Sub-Pixel Artifacts & Skip Link | Scans DOM for undeclared elements < 6px in both dimensions; verifies skip link has zero visible area (`clip-path: inset(50%)` or `width: 1px; height: 1px; overflow: hidden`) at rest. |
| **G8** | Decorative SVG Constraints | Asserts all decorative SVGs carry `data-decor=""`, `aria-hidden="true"`, `focusable="false"`, `pointer-events: none`; area <= 35% of section (<= 45% for Hero cluster); zero horizontal overflow; zero text overlap. |
| **G9** | Hero Badge Architecture & Cluster | Asserts badge photo fills area within 1px; lanyard slot contained in cobalt header strip and does not overlap photo; computed hero name font-size >= 144px at 1440px; decorative cluster sits behind badge (`z-index: var(--z-base)`). |
| **G10** | Skill Logos & Medium Mark | Verifies solid ink logos render at 24px or 28px centered within 1px; viewBox and bounding box validated; equal chip heights per card; Medium mark unclipped. |
| **G11** | Certification Ticket Punched Holes | Validates both punched holes reside strictly inside card bounds with >= 8px margin from borders along dashed perforation line. |
| **G12** | Contact Ergonomics | Email address breaks only at `@` or not at all; Copy button >= 44px tall with 1200ms feedback reset; decorative envelope renders only at >= 1024px. |
| **G13** | Connect Marks & Hover Arrows | 24px brand marks in 48px tiles; 16px SVG arrow translates 4px up and 4px right on row hover. |
| **G14** | Motion Completion & Reduced Motion | Asserts all Reveal elements achieve `data-motion="done"` with identity transform; under `prefers-reduced-motion: reduce`, all animations are disabled. |
| **G15** | Graphic Kit Token Consistency | Cross-references rendered tokens and SVG geometries with `docs/graphics/kit.html`. |
| **G16** | Section Corner Decorative Shapes | Verifies corner shapes on Work, Experience, Education, Certifications, Skills, Connect exist and display at >= 480px, and are hidden (`display: none`) below 480px. |

---

## 4. Mutation Testing & Sensitivity Harness

The test suite `scripts/graphics-mutation-test.mjs` injects runtime faults to prove test suite sensitivity:

```
+---------------+      Runtime Injection       +-------------------+      Evaluated by      +------------------+
| Mutation Test | ---------------------------> | Fault Injected    | ---------------------> | Expected G Test  |
| Harness       |                              | (GM1 - GM11)      |                        | Catches & Exits  |
+---------------+                              +-------------------+                        +------------------+
```

| Mutation ID | Injected Fault | Expected Catching Test | Verification Mechanism |
|---|---|---|---|
| **GM1** | Shadow offset distortion (+20px displacement) | **G1** | Bounding box delta comparison fails `|delta - offset| <= 1px`. |
| **GM2** | Card row height mismatch (+60px height injection) | **G2** | Sibling height delta in grid row exceeds 1px threshold. |
| **GM3** | Injected card opacity: 0 / broken image src | **G3** | Card visibility check detects `opacity < 1` or broken image load. |
| **GM4** | Removed 28px media frame bar / caption spacing = 8px | **G4** | Media bar height check fails; caption spacing < 20px fails. |
| **GM5** | Injected out-of-palette red `#c41212` or `#ff0000` | **G5** | Palette scanner detects color not in 10-color whitelist. |
| **GM6** | Mutated project caption text node | **G6** | String comparison against approved locked caption facts fails. |
| **GM7** | Injected 2px blue dot artifact / unclipped skip link | **G7** | Sub-pixel artifact scanner catches element < 6px in both dimensions. |
| **GM8** | Decorative SVG missing `data-decor` or overlapping text | **G8** | Decorative attribute validator or bounding-box text collision fails. |
| **GM9** | Hero badge photo offset or hero font < 144px at 1440px | **G9** | Photo margin check fails; computed font size < 144px fails. |
| **GM10** | Medium brand mark clipped / skill logo size = 16px | **G10 / G13** | Logo dimension check fails; SVG clipping boundary check fails. |
| **GM11** | Punched hole moved outside ticket bounds (< 8px margin) | **G11** | Hole center position check fails `margin >= 8px` from card border. |

---

## 5. Coverage Thresholds and Quality Gates

| Metric | Target | Actual | Status |
|---|---|---|---|
| Tested Viewport Widths | 18 widths (280px to 2560px) | 18 widths | **PASS** |
| G1–G16 Verification Pass Rate | 100% (16/16 tests passing) | 100% | **PASS** |
| GM1–GM11 Mutation Catch Rate | 100% (11/11 mutations caught) | 100% | **PASS** |
| RM1–RM12 Responsive Mutation Rate | 100% (12/12 mutations caught) | 100% | **PASS** |
| Static Palette Whitelist Conformance | 100% (0 non-whitelisted hex) | 100% | **PASS** |
| Banned Buzzwords & Punctuation | 0 instances | 0 instances | **PASS** |
| WCAG 2.2 AA Color Contrast | >= 4.5:1 text, >= 3:1 graphical | >= 4.5:1 | **PASS** |
