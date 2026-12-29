# DESIGN.md — Show the Evidence

Design contract for `priyansu-portfolio`. Every page and component follows this system.

## 1. Concept
Every important claim points to its proof. One signature interaction (**Trace**) connects claims to exact regions of real product output. No decorative effects.

## 2. Color
- **Light canvas:** `#F5F7FA` (`--bg`)
- **Ink:** `#0B0E14` (`--ink`)
- **Secondary text:** `#4A5261` (`--ink-muted`)
- **Rules:** `#D5DAE3` (`--rule`)
- **Evidence & links (light):** `#2F4BFF` (`--evidence`)
- **Dark chapters:** `#0B0E14` background, `#F5F7FA` text, `#B8C0CE` secondary text, `rgba(245, 247, 250, 0.16)` rules, `#A8DCFF` evidence (`--evidence-dark`).
- One committed light design with selected dark chapters. No theme toggle. Cobalt is never decoration.

## 3. Typography
- **Headlines:** `Bricolage Grotesque` (500–600)
- **Body & UI:** `Hanken Grotesk` (400–500)
- **Code & terminal output only:** `JetBrains Mono` (400–500)
- **Scale (mobile to desktop):**
  - Hero: `48px` to `120px`
  - Project titles: `40px` to `76px`
  - Subheads: `26px` to `36px`
  - Lead: `19px` to `24px`
  - Body: `17px`, max line length `65ch`
  - Captions: `>= 13px`

## 4. Grid & Spacing
- **Desktop:** 12 columns, `1440px` max width including `48px` margins, `24px` gutters.
- **Mobile:** 4 columns, `20px` margins, `16px` gutters.
- **Spacing scale:** `8, 16, 24, 32, 48, 64, 96, 144px`, varied by importance.

## 5. Shape & Restraint
- Square image crops (`0px` radius), `1px` rules, `2px` radius on controls only.
- Forbidden: gradients, glows, glassmorphism, card grids, pill tags, device mockups, tiny uppercase labels, section numbers, skill bars, stock illustrations, blanket scroll-fade animations.
- Motion: Trace interaction + brief link/button/focus feedback (`120–160ms`). Instant state changes under `prefers-reduced-motion: reduce`.
