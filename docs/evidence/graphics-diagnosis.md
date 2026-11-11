# Graphics Fix & Rebuild Pass: Defects D1 to D16 Diagnosis Report

**Document Path**: `docs/evidence/graphics-diagnosis.md`  
**Milestone**: Milestone 1 — Baseline Snapshot & Tracking Setup  
**Date**: 2026-11-10  
**Target Specification**: `ORIGINAL_REQUEST.md` (R2: Defect Verification and Resolution)  
**Input Sources**: Direct codebase inspection and verification reports from `explorer_survey_1`, `explorer_survey_2`, and `explorer_survey_3`.  

---

## 1. Executive Summary & Traceability Matrix

This diagnostic report provides comprehensive root-cause analysis, exact file paths, line numbers, and technical remediation specifications for defects D1 through D16 in the Card Desk portfolio. All findings have been verified directly in the codebase and across runtime viewports (specifically 390px mobile and 1440px desktop).

| Defect ID | Description | Primary Affected Files & Lines | Root Cause Summary | Required Remediation |
|---|---|---|---|---|
| **D1** | Hard-shadow layers stretching to grid row height across cards | `src/styles/globals.css:127-143, 423-447`<br>`src/components/sections/Work.tsx:17`<br>`src/components/sections/Skills.tsx:22-25` | CSS grid rows stretch child items by default; `.lift-s` inside `.lift` stretches with grid cell height rather than bounding the card's content box, exposing ink bleed under shorter cards (e.g. Vision Guard AI, Languages). | Enforce card-bound shadow stacking context via `isolation: isolate` on `.lift`, keep `.lift-s` as direct child of `.lift`, ensure `.lift-f` flexes to 100% height with solid background, and equalize row card heights. |
| **D2** | Skills cards 06 to 08 missing at 390px viewport | `src/components/motion/MotionRoot.tsx:74-88`<br>`src/styles/globals.css:753-755` | `IntersectionObserver` uses fixed `threshold: 0.15` and `rootMargin: "0px 0px -10% 0px"`. On 390px mobile viewports, cards exceed 70% viewport height, so a 15% intersection inside the contracted 90% window fails to trigger during scroll, leaving cards at `opacity: 0`. | For Reveal elements taller than 70% viewport height, instantiate a dedicated observer with `threshold: 0` and `rootMargin: "0px 0px -10% 0px"`. |
| **D3** | Empty grey Prompt LAB media frame at 390px | `src/components/covers/MotionCover.tsx:38-45`<br>`src/styles/globals.css:415`<br>`public/projects/prompt-lab-motion.html:148-154` | `<iframe loading="lazy" />` inside Reveal containers with initial `data-motion="hidden"` (`opacity: 0`) causes the browser to defer iframe document parsing and script execution, leaving an unrendered grey container (`var(--paper)` background). | Remove `loading="lazy"` (use eager loading for media within 1.5 viewports); send `"pl-play"` on iframe load and when `data-visible="true"`. |
| **D4** | Career Copilot media frame blank white bar at 1440px, caption spacing, text link styling, lack of top browser bar | `src/components/covers/CoverCopilot.tsx:5-13`<br>`src/components/sections/ProjectCard.tsx:33-36`<br>`src/styles/globals.css:409-413` | `career-copilot.png` has a 2.25:1 aspect ratio rendered inside a 16:9 box with `object-fit: contain` and white background; lacks unified 28px top browser chrome; caption has only 16px spacing; links use plain text `.draw-link` instead of pill buttons. | Add 28px top browser bar with three 8px circles; align aspect-ratio/fit to eliminate white bar; enforce `>= 20px` caption spacing; replace text links with pill buttons (`min-height: 2.25rem`). |
| **D5 & D6** | Rebuild Hero ID badge, cobalt lanyard slot strip, edge-to-edge photo, mono uppercase name, display "AI Engineer", barcode strip, and behind-badge SVG shape cluster; hero name font clamp | `src/styles/tokens.css:70, 105-108`<br>`src/components/badge/IdBadge.tsx:88-110`<br>`src/components/sections/Hero.tsx:19-45`<br>`src/styles/globals.css:320-375` | Badge is currently 248x364px desktop / 208x306px mobile; photo is inset with padding; slot is positioned over photo; hero name clamp computes to 86.4px at 1440px (< 144px); decorative 560x560 SVG shape cluster behind badge is missing. | Rebuild badge to 300x440px (desktop) / 240x352px (mobile); top cobalt lanyard strip (slot inside strip); edge-to-edge photo 252px / 200px; mono uppercase name; barcode strip; clamp `clamp(3rem, 10vw, 10rem)` (>= 144px at 1440px); add 560x560 SVG shape cluster (`data-decor`, `aria-hidden="true"`). |
| **D7** | Stray 2px blue dot artifacts at top-left of viewport and under headings | `src/styles/globals.css:64-82` | `.skip` is styled with `width: var(--border); height: var(--border); background: var(--cobalt); clip-path: none;` at `position: fixed; left: 16px; top: 16px;`. A 2x2px solid cobalt square renders permanently at (16px, 16px). | Fully clip `.skip` at rest with `clip-path: inset(50%); width: 1px; height: 1px;` so 0 pixels render, restoring full size only on `:focus`. |
| **D8** | Experience section: remove "Completed" label and out-of-palette red color; convert four work items into indexed tiles ("01" to "04") with palette fills | `src/components/sections/Experience.tsx:24-39`<br>`src/styles/tokens.css:22`<br>`src/styles/globals.css:470-495, 615` | Line 38 renders `<p className="done">Completed</p>` with `--done: #c41212` (banned red); experience items lack numerical index badges and use plain unaccented background. | Remove "Completed" label and delete `--done: #c41212`; convert four items into numbered tiles ("01" to "04") cycling through palette fills (`mint`, `ice`, `lilac`, `card`). |
| **D9** | Education section: remove floating rail and circles; implement two equal-height cards with lilac and ice date header bars | `src/components/sections/Education.tsx:12-27`<br>`src/styles/globals.css:616-620, 645-648` | Section renders `<ol className="edu-rail">` with pseudo-elements creating a floating timeline track and dot markers; dates are plain text inside card bodies. | Remove timeline rail and circle pseudo-elements; render two equal-height cards (CDAC Mumbai, Trident Academy) with date header bars in lilac and ice. |
| **D10** | Certifications section: remove external semicircles; implement two 12px punched holes inside card edges along dashed perforation line | `src/components/sections/Certifications.tsx:22-27`<br>`src/styles/tokens.css:127`<br>`src/styles/globals.css:513-522` | Ticket notches `.notch-a` and `.notch-b` use `translate(-50%, -50%)` and `translate(-50%, 50%)`, projecting 16px circles outside the card boundaries. | Remove external notch cutouts; implement two 12px punched holes positioned strictly inside card boundaries with `>= 8px` margin from borders along the dashed perforation. |
| **D11** | Connect section: render verified Medium mark at 24px in 48px tile without clipping; replace text arrow glyphs with 16px SVG arrows | `src/lib/marks.ts:6`<br>`src/components/connect/glyphs.tsx:1-7`<br>`src/styles/globals.css:533-537, 748` | Medium mark path contains legacy bounding box paths that clip in a 24px tile; row arrows lack standard 4px hover transform. | Replace Medium path with verified 3-ellipse unclipped SVG; ensure 16px SVG arrow translates `(4px, -4px)` on row hover. |
| **D12** | Contact section: fix email break at 390px with `<wbr>`; enlarge Copy button to >= 44px with 1200ms feedback; add decorative envelope SVG | `src/components/sections/Contact.tsx:12-16`<br>`src/components/ui/CopyButton.tsx:18-25`<br>`src/styles/tokens.css:151`<br>`src/styles/globals.css:570-600` | Email string breaks awkwardly on 390px; CopyButton height is 36px (< 44px) and reset timeout is 240ms (`--d-ui`) instead of 1200ms; desktop envelope graphic is missing. | Place `<wbr />` before `@` in email string; set Copy button min-height to 44px and reset timeout to 1200ms; add decorative SVG envelope in right column at `>= 1024px`. |
| **D13** | Skills section: eight group cards in FACTS order with cycling header colors, logo grid (minmax 5.5rem, 24/28px logos), chip rows without resting shadows | `src/components/sections/Skills.tsx:16-41`<br>`src/components/ui/SkillTile.tsx:7-13`<br>`src/components/ui/SkillChip.tsx:3-7`<br>`src/styles/globals.css:380-410` | Chips and tiles both render resting hard-shadow layers (`data-sh="4"`); logos lack structured `minmax(5.5rem, 1fr)` grid; chip heights vary. | Remove resting shadows from chips/tiles; implement structured logo grid (`minmax(5.5rem, 1fr)`) with 24/28px solid ink logos and centered names; ensure uniform chip heights per card. |
| **D14** | Preserve existing project captions without modification | `src/content/projects.ts:16-75` | Captions must be preserved verbatim: Career Copilot, Vision Guard AI, Prompt LAB, and all five scene statements. | Lock all project captions and scene statements verbatim in `src/content/projects.ts`; verify in test suite G6. |
| **D15** | Add section corner decorative shapes (Work: cobalt semicircle, Experience: mint circle with dot, Education: lilac rounded square with ice circle, Certifications: ice triangle, Skills: three mint bars, Connect: cobalt circle with ring), hidden below 480px | All section components in `src/components/sections/`<br>`src/styles/globals.css` | No section corner decorative SVGs exist currently anywhere in the codebase. | Add decorative SVG components with `data-decor=""`, `aria-hidden="true"`, `focusable="false"`, `pointer-events: none`, `z-index: var(--z-base)` to all 6 sections; hide via media query below 480px. |
| **D16** | Strict palette and string constraints across the site | `src/styles/tokens.css:11-29`<br>`src/styles/globals.css`<br>`src/components/sections/Experience.tsx:38` | Presence of `--done: #c41212` (red) violates the 10-color whitelist; strict prohibition on warm colors, gradients, blurred shadows, em dashes, exclamation marks, and buzzwords must be enforced. | Remove `--done` and all non-whitelist colors; enforce 10-color token palette; audit string content for banned punctuation/terms. |

---

## 2. Detailed Technical Diagnosis by Defect

### D1: Hard-Shadow Layers Stretching to Grid Row Height
- **Affected Files**:
  - `src/styles/globals.css`: lines 127–143, 423–447
  - `src/components/sections/Work.tsx`: line 17
  - `src/components/sections/Skills.tsx`: lines 22–25
- **Direct Code Evidence**:
  ```css
  /* globals.css:127 */
  .lift {
    position: relative;
    isolation: isolate;
    border-radius: var(--radius-16);
    contain: layout;
  }
  .lift-s {
    position: absolute;
    z-index: -1;
    inset: 0;
    border-radius: inherit;
    background: var(--ink);
    pointer-events: none;
    transform: translate(var(--sx, var(--shadow-8)), var(--sy, var(--shadow-8)));
  }
  .bento > * > .project, .split > * > .card {
    display: flex;
    flex-direction: column;
    min-height: 100%;
    height: 100%;
    flex: 1 1 100%;
  }
  ```
- **Root Cause**:
  CSS Grid items in `.bento` and `.split` stretch vertically by default to match the tallest item in the row. In Work row 1, Card 01 (Career Copilot) has a taller text caption and two action buttons, while Card 02 (Vision Guard AI) has a shorter caption and one button. In Skills row 1, Card 02 (AI & GenAI) has 10 items, dictating a row height of 338.4px, while Card 01 (Languages) has only 4 items. If `.lift-f` does not stretch or if wrappers carry shadows, the shadow layer `.lift-s` (which uses `inset: 0`) stretches to the full grid row height, creating an ink void or bleed under shorter cards.
- **Required Remediation**:
  Enforce that `.lift` has `position: relative; isolation: isolate; border-radius: var(--radius-16);`. Ensure `.lift-s` is strictly a direct child of `.lift` (never on outer grid wrappers or `<Reveal>`). Ensure `.lift-f` has `height: 100%; min-height: 100%; flex: 1 1 100%; background: var(--card);` and card content bodies flex to fill the full height, ensuring the solid card face covers the resting shadow layer exactly translated by `(var(--sx), var(--sy))` within 1px.

---

### D2: Skills Cards 06 to 08 Missing at 390px Viewport
- **Affected Files**:
  - `src/components/motion/MotionRoot.tsx`: lines 74–91
  - `src/styles/globals.css`: lines 753–755
- **Direct Code Evidence**:
  ```tsx
  /* MotionRoot.tsx:74 */
  revealIo = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (!entry.isIntersecting || el.dataset.motion !== "hidden") continue;
        el.dataset.motion = "in";
        ...
      }
    },
    { threshold: 0.15, rootMargin: "0px 0px -10% 0px" },
  );
  ```
- **Root Cause**:
  On 390px mobile viewports, eight skill cards stack vertically in a single column. Cards with multiple items (such as Databases, Frontend, Tools & Cloud) have heights exceeding 450px, which is over 70% of the mobile viewport height (e.g. 664px on iPhone 13). Because `rootMargin` is `"0px 0px -10% 0px"`, the observable window is contracted by 10% from the bottom. Requiring 15% of an element taller than 70% of the viewport to enter this contracted intersection window requires over 67px of intersection before triggering. During rapid scrolling or at the document bottom, this threshold is never met, leaving cards 06–08 stuck at `data-motion="hidden"` with `opacity: 0`.
- **Required Remediation**:
  In `MotionRoot.tsx`, evaluate element height against viewport height:
  If `elementHeight > window.innerHeight * 0.7`, observe using `threshold: 0` and `rootMargin: "0px 0px -10% 0px"`. Otherwise, observe using `threshold: 0.15`. This guarantees that any 1px entry of a tall card immediately triggers `data-motion="in"`.

---

### D3: Empty Grey Prompt LAB Media Frame at 390px
- **Affected Files**:
  - `src/components/covers/MotionCover.tsx`: lines 38–46
  - `src/styles/globals.css`: line 415 (`.cover-motion-lab { background: var(--paper); }`)
  - `public/projects/prompt-lab-motion.html`: lines 148–154
- **Direct Code Evidence**:
  ```tsx
  /* MotionCover.tsx:38 */
  <iframe
    ref={frameRef}
    className="cover-motion-frame"
    src={src}
    title={title}
    loading="lazy"
    tabIndex={-1}
  />
  ```
- **Root Cause**:
  `MotionCover` embeds an iframe with native `loading="lazy"`. In Work card 03 (Prompt LAB), this iframe is wrapped inside a `<Reveal>` container that initializes with `data-motion="hidden"` (`opacity: 0`). Modern browser engines (Chromium/WebKit) defer loading iframes inside elements with opacity 0 and lazy loading. Furthermore, `prompt-lab-motion.html` initializes with `playing = false` and waits for a `pl-play` message. Because the iframe document load is deferred, the message is never received or postMessage is sent before the listener is registered, resulting in an unrendered canvas displaying only the container's grey CSS background (`var(--paper)` = `#e9edf3`).
- **Required Remediation**:
  Remove `loading="lazy"` from `MotionCover.tsx` (or explicitly set `loading="eager"` for media within 1.5 viewports). Send the `play` postMessage both upon iframe `onLoad` and when `data-visible="true"`.

---

### D4: Career Copilot Media Frame, Caption Spacing, and Pill Links
- **Affected Files**:
  - `src/components/covers/CoverCopilot.tsx`: lines 5–13
  - `src/components/sections/ProjectCard.tsx`: lines 33–36
  - `src/styles/globals.css`: lines 409–413, 440–450
- **Direct Code Evidence**:
  ```tsx
  /* CoverCopilot.tsx:5 */
  <div className="cover-frame cover-shot" data-cover="">
    <Image className="cover-image" src="/projects/career-copilot.png" alt="Career Copilot landing page" fill />
  </div>
  ```
  ```css
  /* globals.css:413 */
  .cover-shot .cover-image { object-fit: contain; object-position: center; background: var(--card); }
  ```
- **Root Cause**:
  `career-copilot.png` has natural dimensions of 1440x640px (aspect-ratio 2.25:1). The enclosing `.cover-frame` specifies `aspect-ratio: 16 / 9` (1.78:1). Using `object-fit: contain` with `background: var(--card)` (`#ffffff`) creates visible white letterboxing above and below the screenshot. Additionally, CoverCopilot lacks the unified 28px top browser bar (three 8px circles), caption spacing is only 16px (below the 20px requirement), and project links are rendered as inline text links (`.draw-link`) rather than tactile pill buttons.
- **Required Remediation**:
  Implement a unified browser frame containing a 28px top chrome bar with three 8px circles (`border: 1.5px solid var(--ink)`). Standardize aspect-ratio and use `object-fit: cover` to eliminate letterbox voids. Enforce caption top spacing of `>= 20px`. Replace text links with tactile pill buttons (`min-height: 2.25rem`). Ensure Row 1 media frames have matching heights within 2px at `>= 1024px`.

---

### D5 & D6: Hero ID Badge Architecture, Shape Cluster, and Name Clamp
- **Affected Files**:
  - `src/styles/tokens.css`: lines 70, 105–108
  - `src/styles/globals.css`: lines 320–375
  - `src/components/badge/IdBadge.tsx`: lines 88–110
  - `src/components/sections/Hero.tsx`: lines 19–45
- **Direct Code Evidence**:
  ```css
  /* tokens.css:70, 105-108 */
  --text-hero: clamp(2.25rem, 6vw, 5.5rem);
  --badge-w: 15.5rem;      /* 248px */
  --badge-h: 22.75rem;     /* 364px */
  --badge-w-sm: 13rem;     /* 208px */
  --badge-h-sm: 19.125rem; /* 306px */
  ```
- **Root Cause**:
  1. The ID badge is sized at 248x364px (desktop) / 208x306px (mobile) instead of the required 300x440px (desktop) / 240x352px (mobile).
  2. The lanyard punch slot (`#badge-slot`) floats over the photo area rather than being enclosed in a dedicated cobalt header strip.
  3. The photo is padded and inset rather than filling edge-to-edge (252px desktop / 200px mobile).
  4. The hero name typography clamp formula `clamp(2.25rem, 6vw, 5.5rem)` evaluates to `6vw * 1440px = 86.4px` (capped at 5.5rem = 88px), failing the `>= 144px` requirement at 1440px.
  5. The decorative SVG shape cluster behind the badge (`viewBox="0 0 560 560"`) is entirely missing from `Hero.tsx`.
- **Required Remediation**:
  1. Update tokens: `--badge-w: 18.75rem` (300px), `--badge-h: 27.5rem` (440px), `--badge-w-sm: 15rem` (240px), `--badge-h-sm: 22rem` (352px), `--photo-h: 15.75rem` (252px), `--photo-h-sm: 12.5rem` (200px).
  2. Rebuild badge face: top cobalt lanyard strip (`height: 2.5rem; background: var(--cobalt)`) containing the punch slot, edge-to-edge photo area (252px / 200px), mono uppercase name, display "AI Engineer", and barcode strip.
  3. Update hero name clamp formula to `clamp(3rem, 10vw, 10rem)` ensuring `>= 144px` at 1440px without horizontal overflow.
  4. Add decorative SVG cluster behind the badge (`viewBox="0 0 560 560"` with cobalt quarter circle, ice circle, mint semicircle, lilac rounded square, ink bars, and dot grid), carrying `data-decor=""`, `aria-hidden="true"`, `focusable="false"`, `pointer-events: none`, `z-index: var(--z-base)`.

---

### D7: Stray 2px Blue Dot Artifacts & Skip Link Clipping
- **Affected Files**:
  - `src/styles/globals.css`: lines 64–82
- **Direct Code Evidence**:
  ```css
  /* globals.css:64 */
  .skip {
    position: fixed;
    left: var(--space-16);
    top: var(--space-16);
    z-index: var(--z-skip);
    width: var(--border);
    height: var(--border);
    clip-path: none;
    background: var(--cobalt);
    color: var(--white);
    border: 0;
  }
  ```
- **Root Cause**:
  `.skip` has `width: var(--border)` (2px), `height: var(--border)` (2px), and `background: var(--cobalt)` (`#2f4bff`) at `position: fixed; top: 16px; left: 16px;`. Because `clip-path` is set to `none`, a literal 2x2px solid cobalt square is permanently rendered at the top-left of the viewport. As the user scrolls, section headings and tabs scroll under this fixed blue dot, creating visible visual artifacts.
- **Required Remediation**:
  Fully clip `.skip` at rest using modern accessible screen-reader clipping:
  `clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; white-space: nowrap;`.
  On `:focus`, restore full dimensions: `clip-path: none; width: auto; height: auto; min-height: 44px; padding: var(--space-8) var(--space-16); pointer-events: auto;`.

---

### D8: Experience Section Palette & Tile Restructuring
- **Affected Files**:
  - `src/components/sections/Experience.tsx`: lines 24–39
  - `src/styles/tokens.css`: line 22 (`--done: #c41212;`)
  - `src/styles/globals.css`: lines 470–495, 615
- **Direct Code Evidence**:
  ```tsx
  /* Experience.tsx:38 */
  <p className="done">Completed</p>
  ```
  ```css
  /* tokens.css:22 */
  --done: #c41212;
  ```
- **Root Cause**:
  `#c41212` is an illegal warm color (red) that violates the strict 10-color palette constraint banning warm tones (red, orange, yellow, pink). Additionally, "Completed" is an unapproved label that clutters the interface. The four work experience bullets are rendered as plain unindexed items rather than structured tiles.
- **Required Remediation**:
  1. Delete `--done: #c41212` from `tokens.css` and `.done` styling from `globals.css`.
  2. Remove `<p className="done">Completed</p>` from `Experience.tsx`.
  3. Convert the four work items into indexed tiles ("01" to "04") cycling through approved palette fills: `mint` (`#9ff0d2`), `ice` (`#a8dcff`), `lilac` (`#c9c4ff`), and `card` (`#ffffff`).

---

### D9: Education Section Rail Removal & Equal-Height Cards
- **Affected Files**:
  - `src/components/sections/Education.tsx`: lines 12–27
  - `src/styles/globals.css`: lines 616–620, 645–648
- **Direct Code Evidence**:
  ```css
  /* globals.css:616 */
  .edu-rail::before { content: ""; position: absolute; left: 15px; width: var(--border); background: var(--ink); }
  .edu-stop::before { content: ""; position: absolute; left: 8px; width: var(--space-16); height: var(--space-16); border-radius: var(--radius-pill); background: var(--lilac); }
  ```
- **Root Cause**:
  Education renders a floating timeline rail (`ol.edu-rail`) with pseudo-elements drawing a continuous vertical line and colored circle dots. This deviates from the Card Desk aesthetic and causes alignment quirks on mobile viewports.
- **Required Remediation**:
  Remove `.edu-rail` timeline pseudo-elements and dots. Implement two equal-height tactile cards (CDAC Mumbai, Trident Academy) with structured card header bars holding dates (CDAC: lilac bar; Trident Academy: ice bar).

---

### D10: Certifications Section Punched Holes
- **Affected Files**:
  - `src/components/sections/Certifications.tsx`: lines 22–27
  - `src/styles/tokens.css`: line 127 (`--notch: 1rem;`)
  - `src/styles/globals.css`: lines 513–522
- **Direct Code Evidence**:
  ```css
  /* globals.css:514 */
  .notch { position: absolute; left: 0; width: var(--notch); height: var(--notch); border-radius: var(--radius-pill); background: var(--paper); border: var(--border) solid var(--ink); }
  .notch-a { top: 0; transform: translate(-50%, -50%); }
  .notch-b { bottom: 0; transform: translate(-50%, 50%); }
  ```
- **Root Cause**:
  The ticket stubs use `.notch-a` and `.notch-b` positioned with negative translate offsets (`translate(-50%, -50%)`), placing half of each 16px circle outside the card's boundary to simulate a cutout bite into the surrounding paper background. This violates Criterion G11 which requires ticket punched holes to reside entirely inside card bounds.
- **Required Remediation**:
  Remove the external semi-circle notches. Implement two 12px circular punched holes positioned strictly inside the card boundaries with `>= 8px` margin from borders along the dashed perforation line.

---

### D11: Connect Marks & Interactive Arrows
- **Affected Files**:
  - `src/lib/marks.ts`: line 6
  - `src/components/connect/Brand.tsx`: lines 4–9
  - `src/components/connect/glyphs.tsx`: lines 1–7
  - `src/styles/globals.css`: lines 533–537, 748
- **Direct Code Evidence**:
  ```ts
  /* marks.ts:6 */
  "medium": { viewBox: "0 0 24 24", body: "<path d=\"M4.21 0A4.201 4.201...\"/>" }
  ```
- **Root Cause**:
  The Medium brand mark in `marks.ts` contains a legacy boxed container path (`M4.21 0A4.201...`) that extends to the outer boundaries of the 24px viewport, causing clipping when rendered in a 48px tile. In addition, row action arrows lack the standard 4px diagonal translate animation on hover.
- **Required Remediation**:
  Replace the Medium path with the verified 3-ellipse unclipped SVG mark (`viewBox="0 0 24 24"`). Ensure 16px SVG arrows translate `(4px, -4px)` (up and right) on row hover.

---

### D12: Contact Ergonomics, Email Break, Copy Feedback, and Envelope SVG
- **Affected Files**:
  - `src/components/sections/Contact.tsx`: lines 12–16
  - `src/components/ui/CopyButton.tsx`: lines 18–25
  - `src/styles/tokens.css`: line 151 (`--d-ui: 240ms;`)
  - `src/styles/globals.css`: lines 570–600
- **Direct Code Evidence**:
  ```tsx
  /* Contact.tsx:14 */
  <a className="mail-link" href={`mailto:${profile.email}`}>{profile.email}</a>
  ```
  ```tsx
  /* CopyButton.tsx:21 */
  window.setTimeout(() => setStatus("idle"), tokenMs("--d-ui")); // 240ms
  ```
- **Root Cause**:
  1. The email string `priyansupattanaikwork@gmail.com` lacks soft-hyphen or `<wbr>` breaks, causing text overflow or awkward line wraps across mobile viewports (320px–390px).
  2. The Copy button height is 36px (`--chip-h`), failing the WCAG touch target guideline of `>= 44px`.
  3. The Copy button status reset timer uses `--d-ui` (240ms), which is too brief for users to read the "Copied" confirmation feedback.
  4. The right column lacks the decorative SVG envelope graphic required on desktop viewports (`>= 1024px`).
- **Required Remediation**:
  1. Place `<wbr />` immediately before `@` in the email link.
  2. Increase Copy button height to `>= 44px`.
  3. Set status reset timeout explicitly to `1200ms`.
  4. Add decorative SVG envelope graphic (`data-decor=""`, `aria-hidden="true"`, `focusable="false"`, `pointer-events: none`) visible only at `>= 1024px`.

---

### D13: Skills Section Logo Grid & Chip Row Architecture
- **Affected Files**:
  - `src/components/sections/Skills.tsx`: lines 16–41
  - `src/components/ui/SkillTile.tsx`: lines 7–13
  - `src/components/ui/SkillChip.tsx`: lines 3–7
  - `src/styles/globals.css`: lines 380–410
- **Direct Code Evidence**:
  ```tsx
  /* SkillTile.tsx:7 & SkillChip.tsx:3 */
  <div className="lift skill-tile" data-sh="4" ...>
    <span className="lift-s" data-shadow="" aria-hidden="true" />
  ```
- **Root Cause**:
  Both `SkillTile` and `SkillChip` declare resting hard shadows (`data-sh="4"`), cluttering the card face with excessive shadow layers. Skill items lack layout differentiation between logo icons and text chips, resulting in uneven chip heights and irregular row alignments.
- **Required Remediation**:
  1. Remove resting hard shadows from chips and tiles (`data-sh="0"`).
  2. Organize skill items into a structured logo grid (`minmax(5.5rem, 1fr)`) with 24px/28px solid ink SVG marks and centered labels.
  3. Place remaining items in chip rows with equal chip heights per card.
  4. Provide subtle hover and press states without resting shadow layers.

---

### D14: Preservation of Verified Project Captions
- **Affected Files**:
  - `src/content/projects.ts`: lines 16–75
- **Verified Caption Inventory**:
  1. **Career Copilot**:
     - Caption: `"Helps a fresher check a resume, practice an interview, and look for a job."`
     - Scene statements:
       - `"Check the resume text before it is scored."`
       - `"Keep the exact words from the resume as proof."`
       - `"Practice interviews, plan what to learn, and see job matches."`
  2. **Vision Guard AI**:
     - Caption: `"Find a saved moment in a video by describing it in everyday words."`
     - Scene statements:
       - `"It will not claim something happened unless that moment was saved."`
       - `"It looks through the video, saves each moment, and answers only from those saved moments."`
  3. **Prompt LAB**:
     - Caption: `"Turns a long request to an AI into a shorter one, so it costs less to run."`
- **Required Action**:
  These strings are locked content facts. They must remain untouched during all JSX and CSS refactoring, and must be validated in verification test G6 and the final handoff report.

---

### D15: Section Corner Decorative Shapes
- **Affected Files**:
  - `src/components/sections/Work.tsx`
  - `src/components/sections/Experience.tsx`
  - `src/components/sections/Education.tsx`
  - `src/components/sections/Certifications.tsx`
  - `src/components/sections/Skills.tsx`
  - `src/components/sections/Connect.tsx`
  - `src/styles/globals.css`
- **Required Geometric Assignments**:
  - **Work**: cobalt semicircle (`#2f4bff`)
  - **Experience**: mint circle with dot (`#9ff0d2` & `#0b0d12`)
  - **Education**: lilac rounded square with ice circle (`#c9c4ff` & `#a8dcff`)
  - **Certifications**: ice triangle (`#a8dcff`)
  - **Skills**: three mint bars (`#9ff0d2`)
  - **Connect**: cobalt circle with ring (`#2f4bff`)
- **Required Constraints**:
  All corner shapes must carry `data-decor=""`, `aria-hidden="true"`, `focusable="false"`, `style="pointer-events: none; z-index: var(--z-base);"`. They must occupy `<= 35%` of section area, never overlap text or interactive targets, and be hidden below 480px (`@media (max-width: 479px) { display: none; }`).

---

### D16: Strict Palette and Content Constraints
- **Affected Files**:
  - `src/styles/tokens.css`: line 22 (`--done: #c41212;`)
  - `src/styles/globals.css`
  - `src/components/sections/Experience.tsx`: line 38
- **Enforcement Rules**:
  1. **Strict 10-Color Palette**:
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
     - Dark network palette (profile hover card only): `#0F1117`, `#ECEFF4`, `#8B93A1`, `rgba(255, 255, 255, 0.12)`, `rgba(0, 0, 0, 0.7)`.
  2. **Zero Banned Elements**:
     - No warm colors (red, orange, yellow, pink).
     - No gradients (except dot grid background).
     - No blurred shadows, backdrop filters, canvas, WebGL, shaders, Lottie, or emojis (except Medium bio).
     - No em dashes, exclamation marks, or prohibited marketing buzzwords.

---

## 3. Impact on Verification Suites

Implementing the resolutions for D1–D16 will directly satisfy:
- **G1**: Card shadow layer rectangle match (`border-box` offset match within 1px; zero shadow on non-card wrappers) -> resolves D1.
- **G2**: Row card height equality -> resolves D1.
- **G3**: Content completeness (all cards opacity = 1 at all viewports) -> resolves D2 & D3.
- **G4**: Media frames (28px top bar, no blank bars, caption spacing >= 20px, pill links) -> resolves D4.
- **G5 & G16**: Palette token compliance and corner decorative shapes -> resolves D8, D15, D16.
- **G6**: Content integrity matches approved facts and captions -> resolves D14.
- **G7**: Sub-pixel artifacts (< 6px elements prohibited; skip link clipped at rest) -> resolves D7.
- **G8 & G9**: Decorative SVGs and Hero ID badge / cluster -> resolves D5, D6, D15.
- **G10 & G13**: Skill logos and Connect marks -> resolves D11, D13.
- **G11**: Certifications punched holes -> resolves D10.
- **G12**: Contact ergonomics -> resolves D12.
- **G14**: Motion completion and identity transform -> resolves D2.
