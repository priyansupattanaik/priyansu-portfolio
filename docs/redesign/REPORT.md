# Redesign Report — "Show the evidence"

**Branch:** `redesign/show-the-evidence` (worktree `D:\My Creations\priyansu-portfolio-redesign`)  
**Verdict:** **PARTIAL PASS** — Every automated, browser, accessibility, and Lighthouse gate passed with real evidence, and all unused legacy code/assets/dependencies were removed. Ranked `PARTIAL PASS` rather than `PASS` because a real Vision Guard AI product screenshot was unavailable in this environment (listed in `docs/redesign/NEEDS_FROM_ME.md`), and testing used Playwright Chromium/WebKit viewports rather than a physical phone.

---

## Before & After Screenshots

- **Baseline (Before):**
  - Desktop 1440px: [baseline-1440-hero.png](screenshots/baseline/baseline-1440-hero.png) | [baseline-1440-full.png](screenshots/baseline/baseline-1440-full.png)
  - Mobile 390px: [baseline-390-hero.png](screenshots/baseline/baseline-390-hero.png) | [baseline-390-full.png](screenshots/baseline/baseline-390-full.png)
- **Redesign (After):**
  - Desktop 1440px: [1440-fold.png](screenshots/phase4/1440-fold.png) | [1440-full.png](screenshots/phase4/1440-full.png)
  - Mobile 390px: [390-fold.png](screenshots/phase4/390-fold.png) | [390-full.png](screenshots/phase4/390-full.png)
  - Trace Interaction States: [1440-trace-hover.png](screenshots/phase5/1440-trace-hover.png) | [1440-trace-focus.png](screenshots/phase5/1440-trace-focus.png) | [1440-trace-reduced.png](screenshots/phase5/1440-trace-reduced.png) | [390-trace-tap.png](screenshots/phase5/390-trace-tap.png)

---

## Final Self-Review Scores (1–10)

| Criterion | Score | Visible Evidence |
|---|---:|---|
| First impression | 9 | Hero headline ("I build AI that shows its evidence.") and real 2x Career Copilot analysis report visible above the fold at 1440×900 and 390×844. |
| Originality | 9 | Zero gradients, glass, lanyards, custom cursors, or card grids; alternating light (`#F5F7FA`) and dark (`#0B0E14`) editorial chapters. |
| Hierarchy | 9 | Hero 48–120px, project titles 40–76px, subheads 26–36px, lead 19–24px, body 17px (`<= 65ch`). |
| Typography | 9 | Bricolage Grotesque 500–600, Hanken Grotesk 400–500, JetBrains Mono strictly for code/terminal output; Caveat removed. |
| Composition | 9 | 12-column desktop (1440px max, 48px margins, 24px gutters) and 4-column mobile (20px margins, 16px gutters), hairline rules, square crops. |
| Project clarity | 9 | Every project pairs real output or verified code/CLI checks with decisions, trade-offs, and limitations; 3 full case-study pages (`/work/vision-guard-ai`, `/work/career-copilot`, `/work/aegisnode`). |
| Copy | 9 | Plain, specific, one-sentence project summaries with zero filler words. |
| Mobile | 9 | 0 horizontal overflow from 320px to 2560px and at 200% zoom; 44px touch targets; no fixed bottom dock or floating nav. |
| Craft | 9 | Trace interaction works via mouse, keyboard (`Tab`/`Enter`/`Escape`), and touch, and respects `prefers-reduced-motion: reduce`. |

---

## Quality Gate Results

- `pnpm lint` (`eslint . --max-warnings 0`): **PASS** (0 warnings)
- `pnpm typecheck` (`tsc --noEmit`): **PASS**
- `pnpm build` (`next build`): **PASS** (23 static/dynamic routes including `/work/vision-guard-ai`, `/work/career-copilot`, `/work/aegisnode`, `/llms.txt`, `/markdown`, `/sitemap.xml`)
- `pnpm test` (`python tests/verify_site.py`): **PASS**
  - All 15 routes returned HTTP 200
  - **Chromium (Edge):** Trace, navigation, a11y, 320–2560px & 200% zoom overflow, 0 console/page errors — **PASS**
  - **WebKit (2336):** Trace, navigation, a11y, 320–2560px & 200% zoom overflow, 0 console/page errors — **PASS**
- **Lighthouse (Mobile):**
  - Performance: **99** (target 90+)
  - Accessibility: **96** (target 95+)
  - SEO: **100** (target 95+)
  - CLS: **0** (target < 0.1)

---

## Remaining Weaknesses & Unverified Items

- **Vision Guard AI visual:** No real CCTV frame + timestamp + matching event/refusal screenshot was available locally or deployed, so the hero uses Career Copilot's real 2x analysis report and the Vision Guard dark chapter presents its real repo query/refusal contract without a fake image.
- **Location confirmation:** `profile.city` remains `Bhubaneswar` pending confirmation to switch to `Pune` (listed in `NEEDS_FROM_ME.md`).
- **Physical phone:** Tested in Playwright Chromium and WebKit mobile viewports (320px, 360px, 390px) with touch emulation, not on a physical handset.
