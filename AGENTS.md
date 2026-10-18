# Agent rules: priyansu-portfolio
- Source of truth for content: src/content/*.ts. Never edit copy.
- Design source of truth: PORTFOLIO_REDESIGN_PROMPT.md §6 (tokens) and docs/DESIGN-TOKENS.md.
- Tokens only: no raw colors, px, ms, or easings outside src/styles and src/config/design-tokens.ts. Motion helpers read tokens from src/styles/tokens.css and do not copy those values.
- 4px grid; no half-step spacing classes.
- Only these packages may be installed: those in package.json. Ask before adding any. Do not add motion, Framer Motion, or GSAP.
- Before finishing any task: npm run check must pass (typecheck, lint, knip, jscpd, build).
- Server Components by default. `'use client'` stays on the brief §7 list and on components in `src/components/motion/`.
- Approved motion is PORTFOLIO_REDESIGN_PROMPT.md §9.7: magnetic hover, project and experience card tilt with cursor glow, header hide and show, gliding nav pill, cover parallax, count-up of numbers already in content, fine-pointer cursor glow, and skills tag hover. Animate transform and opacity. Honor `prefers-reduced-motion`. Keep pointer effects off coarse pointers.
