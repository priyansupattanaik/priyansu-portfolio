# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Recruiters, engineering managers, and technical evaluators reviewing Priyansu Pattanaik for AI/ML engineer roles (inferred from `src/content/profile.ts` availability line and portfolio structure).
- Fellow engineers and collaborators checking shipped work, stack, and contact routes (inferred).

## Product Purpose

Personal portfolio presenting Priyansu Pattanaik's five shipped projects, work experience, education, certifications, skills, and direct contact channels. Success means a visitor can evaluate the work in a few minutes and reach out without friction.

## Positioning

An editorial, tactile portfolio where the artifact leads and chrome recedes: five real shipped AI/developer-tool projects with named outcomes, paired with a draggable ID lanyard, solar-driven Light/Dark theme, and restrained cobalt focal moments. (Inferred from live implementation and confirmed guardrails.)

## Operating Context

- Live at `https://priyansupattanaik.vercel.app/`, Next.js 16.4 + React 19.3 on Vercel.
- Read on desktop and mobile; keyboard and reduced-motion users included.
- Theme follows solar state via `SolarSync` (`data-theme="dark"` / Light) with no manual toggle.
- `/widget` is a standalone embeddable glance surface that must stay intact.

## Capabilities and Constraints

Non-Negotiable Guardrails (confirmed by the user, binding for all future work):
- Preserve the editorial ink/paper aesthetic, intentional frosted glass (`backdrop-filter`) on floating chrome, and Solar-only Light/Dark theme (`SolarSync`, `data-theme="dark"` / Light). Do **not** add a manual theme toggle.
- Royal Cobalt (`#2f4bff`) is reserved strictly for 3 focal moments — Hero lanyard / `Email Priyansu`, the Work `Live` CTA, and the Contact monolith. All other sections stay monochrome ink/paper/slate.
- Minimal external 3D usage: only the single desktop-only Three.js exception for `HardwareBadge3D`; no React Three Fiber, OGL, or additional Three.js components. Raw WebGL2/WebGL1, CSS, and existing React / `motion/react` everywhere else.
- Never use `var(--bg)` (always `var(--paper)`); never introduce `--lilac` or purple accents; never use pure-black `rgba(0, 0, 0, ...)` shadows.
- `CopyButton` and `ShareButton` locked at `120 × 40px` on desktop (`44px` height on coarse pointers) with zero layout shift on state change.
- Keep `/widget` intact; do not recreate `/work/[slug]` case study routes.
- Maintain `0` horizontal overflow (`scrollWidth === clientWidth`) at 1280px, 1440px, and 390px.
- Pass `npm run lint` (`eslint . --max-warnings 0`) and `npm run build` with zero warnings or errors.
- No fabricated copy: no invented metrics, testimonials, clients, or awards. Only verified facts from `src/content/`.

Technical constraints:
- Fonts: `Bricolage Grotesque` (display), `Hanken Grotesk` (body), `JetBrains Mono` (indices, timestamps, badges, technical metadata only).
- Shadows: cool slate-tinted `rgba(15, 23, 42, ...)` / `rgba(18, 32, 72, ...)` only.

## Brand Commitments

- Name: Priyansu Pattanaik; title: AI Engineer; based in Bhubaneswar.
- Editorial ink/paper identity with frosted glass floating chrome and solar-driven atmosphere.
- One-accent discipline: Royal Cobalt `#2f4bff`, plus Mint `#9ff0d2` only for live-status and availability dots.

## Evidence on Hand

- `src/content/profile.ts` — name, title, specialty, availability, email, domain, GitHub, city, portrait.
- `src/content/projects.ts` — 5 shipped projects (Career Copilot, Vision Guard AI, AegisNode, Prompt LAB, Stockwise) with captions, roles, outcomes, stacks, repo/live URLs.
- `src/content/experience.ts` — Indoplus Full Stack Developer Intern, Aug 2024 to Apr 2025.
- `src/content/education.ts` — CDAC Mumbai PGCP-AI (Feb 2026 to Aug 2026), Trident Academy of Technology B.Tech ETC (2021 to 2025).
- `src/content/certifications.ts` — 3 verifiable certificates with verify URLs.
- `src/content/skills.ts` — 4 skill domains and their items.
- `src/content/socials.ts` — social links.

## Product Principles

1. Evidence over claims: show real shipped projects and verifiable credentials; never fabricate metrics.
2. Artifact leads, chrome recedes: editorial spacing and typography carry hierarchy.
3. Tactile honesty: only clickable things react as clickable; motion is physical, interruptible, and reduced-motion safe.
4. One accent, three moments: cobalt is earned, never decorative.
5. Accessibility is a floor: AA contrast, visible focus, keyboard access, and zero horizontal overflow in both themes.

## Accessibility & Inclusion

- WCAG 2.2 AA contrast for body text in both Light and Dark modes.
- Visible focus rings and full keyboard navigation.
- `prefers-reduced-motion: reduce` supported across WebGL canvases and Motion animations.
- Touch targets adequate on mobile; CopyButton and ShareButton locked at 120 × 40px on desktop (`44px` on coarse pointers).
