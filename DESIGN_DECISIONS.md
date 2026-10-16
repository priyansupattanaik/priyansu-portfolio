# DESIGN DECISIONS

## 2.4 Design Read
- **Genre**: dark-tech, Linear/Vercel/Apple school.
- **Warmth**: none.
- **Texture**: film grain at 4% + one WebGL mesh gradient in the hero, nothing else.
- **Voice**: engineer-precise, metrics-forward, first person, sentence case.

---

## Component & Section Explorations (Superdesign Discipline)

### 1. Foundation & Providers (Phase 1)
- **Option A (Multi-wrapper nesting)**: Separate context providers in deeply nested hierarchy with ad-hoc style sheets.
- **Option B (Selected - Unified Theme + Lenis + Motion Architecture)**: Single App Provider orchestrating `next-themes` (attribute="class", defaultTheme="dark"), Lenis smooth scroll provider, client cursor and page loader, with pure Tailwind v4 `@theme` tokens in `globals.css`.
- **Reason**: Guarantees zero FOUC, strict theme persistence, centralized token management, and avoids hydration mismatches.

### 2. UI & Motion Primitives (Phase 2)
- **Option A (Third-party animated component library)**: Direct import of heavy UI libraries with built-in unconfigurable styles.
- **Option B (Selected - Native Motion@12 Primitives)**: Hand-rolled, lightweight primitives (`Button`, `ArrowLink`, `Badge`, `Chip`, `Card`, `SectionHeader`, `Reveal`, `TextReveal`, `Counter`, `Marquee`, `Magnetic`, `Parallax`) tied to centralized physics tokens (`ease.ts` and `variants.ts`).
- **Reason**: 100% adherence to the hairline design system, predictable bundle footprint (<180KB gz), first-class `prefers-reduced-motion` compliance.

### 3. Layout Chrome (Phase 3)
- **Option A (Floating pill navbar + dropdown menus)**: Standard SaaS floating pill with complex nested dropdowns.
- **Option B (Selected - Fixed Keynote Chrome + Command Palette)**: Fixed 64px container-aligned navbar with mono `{initials}.dev`, layoutId active indicator pill, quick theme toggle, and a Radix-driven `cmdk` command palette (⌘K) with keyboard shortcuts and focus trapping.
- **Reason**: Delivers Apple/Linear precision, high accessibility, and instant navigation without visual clutter.

### 4. Hero Section (Phase 4.1)
- **Option A (Centered avatar hero with floating badge grid)**: Common template layout with centered avatar, floating cards, and rainbow gradients.
- **Option B (Selected - Cinematic Bottom-Anchored Keynote Hero)**: Deep near-black canvas (`#050505`), lazy-loaded WebGL `MeshGradient` (`@paper-design/shaders-react`) masked with radial vignette, live status badge, display-xl `TextReveal` typography, "Currently" one-liner, magnetic primary/ghost CTAs, and a bottom metadata bar with live Asia/Kolkata clock.
- **Reason**: Immersive, senior, and confident. Immediately communicates AI engineering focus and precision without gimmickry.

### 5. Selected Work (Phase 4.2)
- **Option A (Uniform 3-column card grid)**: Small cards cramming thumbnails, tags, and text.
- **Option B (Selected - Alternating 7:5 Editorial Showcase)**: Generous 16:10 aspect ratio cards with `ImageReveal` clip-path, hover shine sweep, cursor "View" morph, and dedicated 3-stat metric counters per project.
- **Reason**: Proves technical impact through real numbers (e.g. "60% Duplicate Frame Reduction", "120ms Latency") rather than vague adjectives.

### 6. Experience & Open Source (Phase 4.3 & 4.4)
- **Option A (Generic vertical timeline with tree dots)**: Basic line with circular nodes and unstructured paragraphs.
- **Option B (Selected - Two-Column Sticky Dossier + Live GitHub Matrix)**: Sticky company/period meta on left, structured quantified bullet points and metric counters on right. Followed by a client-fetched GitHub contribution heatmap with 4-step accent color-mix, intensity tooltips, and streak stats.
- **Reason**: Effortless scanning for recruiters and engineering leaders; evidence-first presentation.

### 7. Toolbox & Recognition (Phase 4.5 & 4.8)
- **Option A (Sliding infinite marquee of icons or percentage progress bars)**: Ambiguous skill percentages ("React 95%").
- **Option B (Selected - Chanhdai Lined Grid + Quiet Recognition Cards)**: Clean 4-category grid (Languages, Frameworks, Tools, Design) with hairline borders, crisp mono headers, inline brand SVGs, and subtle hover tint. Recognition presented as understated 3-column credentials cards.
- **Reason**: Banned anti-slop rules strictly observed; clean, organized, senior aesthetic.

### 8. Contact & Footer (Phase 4.9 & 4.10)
- **Option A (Multi-field contact form with Captcha)**: Heavy form overhead for personal portfolio.
- **Option B (Selected - High-Impact Copy Action + Transparency Footer)**: Single-click instant copy with 2s checkmark morph, secondary book-call link, Dijkstra closing quote, and chanhdai-style build metadata (short SHA, Next.js version, deployment host, live time).
- **Reason**: Maximizes conversion rate, respects visitor time, and closes the site with engineering integrity.
