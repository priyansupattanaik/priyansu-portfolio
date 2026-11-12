# Agent notes

## Observing and driving UI state

Interactive parts expose their mode as DOM attributes (see `docs/state-machines.md`). Read these attributes instead of guessing from styles:

| Read | Values | Drive it with |
|------|--------|---------------|
| `.certs-scroll[data-state]` / `[data-holds]` | `static` / `running` / `paused` + `hover focus touch offscreen tab interact` | hover the strip, focus a card, `.cert-nav` buttons, wheel, scroll it into view; reduced motion gives `static` |
| `.connect-grid[data-state]` | `closed`, `opening:<id>`, `open:<id>`, `closing:<id>` | hover or focus `a.connect-row[data-row=<id>]` (fine pointer only); Esc closes |
| `[data-badge][data-state]` | `idle` / `dragging` / `nudging` / `springing` | pointer drag the badge, arrow keys while it is focused, Esc |
| `[data-lanyard][data-state]` | `inactive` / `offscreen` / `static` / `running` / `asleep` | width ≥ 1024 and the hero on screen to run; it falls `asleep` at rest |
| `.nav-root[data-menu]` | `open`/`closed` | `.nav-menu` button, Esc. The bar stays on screen while scrolling. The desktop highlight is `--nav-x` / `--nav-w` on `.nav-links`, written from scroll with no CSS slide |
| `html[data-theme]`, `[data-theme-source]` | `light`/`dark`; `system`/`stored` | `.nav-theme` button; `localStorage.theme` + reload; `prefers-color-scheme` emulation |
| `[data-reveal][data-motion]`, `window.__motionStats` | `hidden`/`in`/`done`/`forced` | scroll; reduced motion forces all |

Wait for a value with a short poll on the attribute rather than fixed sleeps. Machine logic is pure (`src/lib/machines/*.ts`). Change it there, add a case to `scripts/unit/machines.test.mjs` (`pnpm test:unit`), and keep `pnpm test:states` green.
