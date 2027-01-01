---
name: Priyansu Pattanaik — Portfolio Design System
description: Editorial ink/paper portfolio with solar-only Light/Dark theme, frosted floating chrome, and three Royal Cobalt focal moments.
colors:
  paper: "#e8eef6"
  ink: "#06080d"
  cobalt: "#2f4bff"
  mint: "#9ff0d2"
  text-secondary: "#4a5262"
  text-tertiary: "#5c6474"
typography:
  display:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(3rem, 10vw, 10rem)"
    lineHeight: 0.92
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Bricolage Grotesque, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5.4vw, 4.25rem)"
    lineHeight: 0.94
    letterSpacing: "-0.035em"
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.6
  label:
    fontFamily: "JetBrains Mono, ui-monospace, Consolas, monospace"
    fontSize: "0.75rem"
    lineHeight: 1.4
    letterSpacing: "0.04em"
rounded:
  sm: "8px"
  md: "16px"
  lg: "24px"
  pill: "9999px"
spacing:
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "3rem"
components:
  button-primary:
    backgroundColor: "{colors.cobalt}"
    textColor: "#ffffff"
    rounded: "{rounded.pill}"
    padding: "0 1.125rem"
    height: "2.5rem"
---

# Design System: Priyansu Pattanaik Portfolio

## Overview
**Creative North Star: "The Editorial Field Notebook"**

An ink-and-paper editorial system shaped by a solar clock rather than a switch. Cool-slate daytime paper gives way to OLED-black night ink through `SolarSync` (`data-theme="dark"` / Light), never a manual toggle. Floating chrome keeps intentional frosted glass (`backdrop-filter` with grain and specular rims); content surfaces stay solid so ink contrast holds at every hour.

Five shipped projects lead. Royal Cobalt is a punctuation mark, not a palette: it appears only at the Hero lanyard / `Email Priyansu`, the Work `Live` CTA, and the Contact monolith. Everything else is monochrome ink, paper, and slate. Motion is physical and interruptible; non-clickable surfaces never pretend to be interactive.

**Key Characteristics:**
- Editorial ink/paper hierarchy with Bricolage Grotesque display, Hanken Grotesk body, JetBrains Mono metadata.
- Intentional frosted glass on floating chrome only (nav island, bottom dock, floating controls); solid elevated cards elsewhere.
- Solar-only Light/Dark theming with cool slate-tinted shadows, never pure black.
- Exactly three cobalt focal moments; monochrome everywhere else.
- Tactile, physically grounded motion that respects `prefers-reduced-motion: reduce`.

## Colors
Cool paper, deep ink, and a single cobalt accent used with extreme restraint.

### Primary
- **Royal Cobalt** (`#2f4bff` / `--cobalt`): reserved strictly for Hero lanyard / `Email Priyansu`, the Work `Live` CTA, and the Contact monolith.
- **Mint** (`#9ff0d2` light / `#12423a` dark, `--mint`): live status and availability dots only.

### Neutral
- **Paper** (`--paper`: `#e8eef6` Light / `#05070c` Dark): page canvas. Always use `var(--paper)`, never `var(--bg)`.
- **Ink** (`--ink`: `#06080d` Light / `#e7ebf2` Dark): primary text and hairlines.
- **Secondary / Tertiary text** (`--text-secondary`, `--text-tertiary`): supporting copy, meeting >= 4.5:1 in both themes.
- **Elevation ladder** (`--elev-recessed`, `--elev-base`, `--elev-raised`, `--elev-float`): tonal separation across Light and Dark.

### Named Rules
**The Three Cobalt Moments Rule.** Cobalt earns its place only at the Hero lanyard / `Email Priyansu`, the `Live` CTA in Work, and the Contact monolith. No other section uses cobalt, lilac, or purple accents.

**The Cool Shadow Rule.** All shadows use cool slate hues (`rgba(15, 23, 42, ...)` / `rgba(18, 32, 72, ...)`). Pure-black `rgba(0, 0, 0, ...)` shadows are forbidden.

## Typography
**Display:** `Bricolage Grotesque` (`--font-display`) — editorial, high-contrast grotesk for hero and section headlines.
**Body:** `Hanken Grotesk` (`--font-body`) — calm, legible body and UI copy.
**Mono:** `JetBrains Mono` (`--font-mono`) — strictly for indices, timestamps, badges, and technical metadata.

### Hierarchy
- **Display / Headline** (`--text-hero`, `--text-section`, weight 800, leading 0.92–0.94, tracking -0.02em to -0.035em): primary section statements.
- **Title** (`--text-display-sm`, `--text-h3`): project names, card titles.
- **Body** (`--text-body`, 1.6 leading): descriptions and highlights.
- **Label** (`--text-mono`, 0.04em tracking): metadata, numerals, chips.

Never fall back to Inter, Geist, or default system sans-serif stacks.

## Layout
- Centered max-width container (`--max: 80rem`, `90rem` >= 1680px) with `--pad: clamp(1.25rem, 5vw, 3rem)`.
- Section rhythm `--section-y: clamp(2.5rem, 4.5vw, 3.75rem)`, gutter `--gutter: 1.25rem`.
- Breakpoints: `--bp-split: 768px`, `--bp-desk: 1024px`.
- Zero horizontal overflow at 1280px, 1440px, and 390px (`scrollWidth === clientWidth`).

## Elevation & Depth
Floating chrome uses intentional frosted glass (`backdrop-filter: blur()` with grain and specular rims); content surfaces are solid and separated by the 4-tier elevation ladder and hairline borders.

**Shadow Vocabulary:** `--shadow-elev-sm`, `--shadow-elev-md`, `--shadow-elev-lg`, `--shadow-focal`, `--nav-shadow` — all cool slate-tinted, one overhead-left light direction. Never animate multi-layer `box-shadow` directly; animate `transform` and `opacity` only.

## Shapes
- Radii: `--radius-8`, `--radius-16`, `--radius-24`, `--radius-pill`.
- Hairline borders (`1px`) and inset specular bevels (`--bevel-top`, `--bevel-top-strong`).
- Avoid thick accent borders on rounded corners; prefer full borders, tints, or inset stripes.

## Components
- **Buttons & Pills:** Crisp 120–160ms ease-out hover, `transform: scale(0.985)` on `:active`. `CopyButton` and `ShareButton` are locked at `120 × 40px` on desktop (`44px` touch height on coarse pointers) with zero layout shift across states.
- **Floating Chrome:** Nav island, mobile bottom dock, and floating controls use frosted glass (`--glass-surface`, `--glass-blur`, `--glass-rim`).
- **Cards & Rows:** Solid `--elev-raised` surfaces with hairline borders. Only genuinely clickable items show hover lift, sheen, or pointer feedback. On fine pointers, Work preview frames and clickable certificate links carry a pointer-tracked 1px ink specular edge.
- **Hero Lanyard & ID Badge:** Draggable physical manipulation with Verlet rope and 3D badge flip; cobalt focal moment.
- **Work Showcase:** Five-project index with `01`–`05` numerals and `Live` cobalt CTA where a live URL exists. Section headers carry hierarchy through type scale alone; the `01`–`05` numerals stay on the Work project indices. Each preview plate opens once with a damped clip-path and scale reveal (520ms ease-out, disabled under reduced motion).
- **Background Chapter:** Experience, Education, and verified Certifications share one chapter (`#experience`); Certifications sit in a compact three-column strip on desktop. A hairline rail draws down the three entries with scroll-linked spring progress and monochrome ink nodes; all three logos stay on one vertical axis.
- **Footer:** Shows a quiet client-hydrated live Bhubaneswar clock (`HH:MM IST`, updates once per minute, tabular numerals).
- **WebGL Canvases:** Raw WebGL2/WebGL1 (`HeroSilkCanvas`, `ContactSheenCanvas`, `VisionGuardStage`) plus the single desktop-only Three.js exception for `HardwareBadge3D`; no other external 3D libraries; pause off-screen and honor reduced motion.

## Do's and Don'ts

### Do:
- **Do** use `var(--paper)` for the page canvas and `var(--ink)` for text.
- **Do** use `backdrop-filter` frosted glass on floating chrome, with grain and specular rims.
- **Do** keep Royal Cobalt (`#2f4bff`) strictly to its three focal moments.
- **Do** use cool slate-tinted shadows and one overhead-left light direction.
- **Do** keep `CopyButton` and `ShareButton` at `120 × 40px` on desktop with zero layout shift.
- **Do** respect `prefers-reduced-motion: reduce` and pause WebGL off-screen via `IntersectionObserver`.
- **Do** verify Light and Dark at 1280px, 1440px, and 390px with zero horizontal overflow, zero console errors, and visible focus rings.

### Don't:
- **Don't** use `var(--bg)`, `--lilac`, purple accents, or pure-black `rgba(0, 0, 0, ...)` shadows.
- **Don't** add a manual theme toggle; theme is Solar-only via `SolarSync`.
- **Don't** add React Three Fiber, OGL, or additional Three.js components beyond the single desktop-only `HardwareBadge3D` exception.
- **Don't** recreate `/work/[slug]` routes or alter `/widget`.
- **Don't** fabricate metrics, testimonials, clients, or awards; use only `src/content/`.
- **Don't** give non-clickable cards, badges, or rows hover lift, sheen, or pointer-shift states.
- **Don't** use decorative 3–4px colored left-border cards or blanket scroll-fade spam.
- **Don't** fall back to Inter, Geist, or default system sans-serif stacks.
