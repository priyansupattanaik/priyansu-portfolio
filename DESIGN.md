# DESIGN.md — Portfolio Design Contract

Permanent design guardrails for `priyansu-portfolio`. Every UI change must preserve these invariants so future edits never drift into generic AI slop.

## 1. Typography
- **Display:** `Bricolage Grotesque` (`--font-display`)
- **Body:** `Hanken Grotesk` (`--font-body`)
- **Monospace:** `JetBrains Mono` (`--font-mono`) — reserved strictly for indices, timestamps, badges, and technical metadata.
- **Never** fall back to Inter, Geist, or default system sans-serif stacks.

## 2. Color Discipline
- **Sole Primary Accent:** Royal Cobalt (`#2f4bff` / `var(--cobalt)`).
- **Live Status / Availability:** Mint (`#9ff0d2` / `var(--mint)`), reserved for live status dots and availability indicators.
- **Forbidden:** Never introduce violet, Tailwind `indigo-500`, or multi-stop neon/purple gradients.

## 3. Opaque Elevation Over Glassmorphism
- Use the **4-tier solid elevation ladder** defined in `src/styles/tokens.css`:
  1. `--elev-recessed` — recessed wells and the Work monitor surround (`#07090e` dark / `#e6ebf2` light)
  2. `--elev-base` — page canvas (`#0b0e14` dark / `var(--paper)` light)
  3. `--elev-raised` — cards, Bento tiles, Experience/Education rows, Cert tickets, Connect rows (`#131824` dark / `#ffffff` light)
  4. `--elev-float` — floating popovers, modals, elevated controls (`#1a2233` dark / `#ffffff` light)
- **Dark mode:** `1px` top-edge specular bevels (`--bevel-top`, `--bevel-top-strong`) + deep contact/ambient shadows (`--shadow-elev-sm/md/lg`).
- **Light mode:** `--bevel-top` + 3-layer cool-slate hue-tinted shadows (`rgba(15, 23, 42, ...)`).
- **No glassmorphism:** Do not use `backdrop-filter: blur()` on cards or nav islands.

## 4. Single Global Light Source & Performance
- All shadows share one **overhead-left** light direction.
- Never animate multi-layer `box-shadow` directly; animate `transform` and `opacity` only.

## 5. Restraint Against AI Slop
- **No decorative 3–4px colored left-border cards.**
- **No blanket scroll-fade spam** on every element.

## 6. Motion Discipline
- Keep hover and press transitions crisp (`120–160ms` ease-out, `transform: scale(0.985)` on `:active` for buttons/pills).
- Reserve spring physics and `clip-path` choreography for direct physical manipulation: lanyard Verlet rope, 3D ID badge flip, theme wipe, Work switcher, and carousel drag.
- Every interaction must be **100% interruptible** and respect `prefers-reduced-motion: reduce`.

## 7. Contrast & Verification
- Body text must maintain **>= 4.5:1** contrast in both Dark and Light modes.
- Always verify both themes, desktop + mobile viewports, and zero console/build errors before pushing.
