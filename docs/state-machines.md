# State machines

Every place in the app where flags, refs or timers together encode a *mode*.
Pure transition functions live in `src/lib/machines/` (no React, no DOM, no
dependencies). Each component sends events to its machine and runs the effects
(timers, rAF loops, DOM writes) at the edges. The current state is mirrored to a
`data-*` attribute so CSS, Playwright and agents can read it without poking at
React internals.

- Unit tests (every transition): `pnpm test:unit` (`scripts/unit/machines.test.mjs`, `node:test`, no deps)
- Browser tests (real events → `data-state`): `pnpm test:states [origin]` (`scripts/state-machines-test.mjs`)

## Inventory

| # | Machine | Where | States | Observable at | Decision |
|---|---------|-------|--------|---------------|----------|
| 1 | Cert strip auto-scroll | `src/components/sections/CertsControls.tsx` + `src/lib/machines/carousel.ts` | `static` · `running` · `paused{holds}` | `.certs-scroll[data-state]`, `[data-holds]` | **Made explicit** (bug fix) |
| 2 | Social preview cards | `src/components/connect/useHoverCard.ts` + `src/lib/machines/hoverCard.ts` | `closed{suppress}` · `opening{id,via,shown}` · `open{id}` · `closing{id}` | `.connect-grid[data-state]` e.g. `open:linkedin`; card `[data-open]` | **Made explicit** (timer leak, illegal combos) |
| 3 | Hero badge drag/nudge/spring | `src/components/badge/enhanceBadge.ts` + `src/lib/machines/badge.ts` | `idle` · `dragging` · `nudging` · `springing` | `[data-badge][data-state]` (+ legacy `data-dragging` = not idle) | **Made explicit** (bug fix) |
| 4 | Lanyard physics loop | `src/components/badge/Lanyard.tsx` | `inactive` · `offscreen` · `static` · `running` · `asleep` | `[data-lanyard][data-state]` | **Observed only**: loop logic untouched (tuned physics), state mirrored; one impossible flag combo closed |
| 5 | Nav highlight | `src/components/sections/Nav.tsx` + `src/lib/machines/navIndicator.ts` | eases from the current tab to the next across the whole gap between those sections | `.nav-links` `--nav-x` `--nav-w` `--nav-opacity` | **Scroll-linked.** The bar stays on screen. No CSS transition on the pill |
| 6 | Mobile menu | `src/components/sections/Nav.tsx` | `closed` · `open` | `.nav-root[data-menu]`, `#mobile-nav[data-open]`, `html.menu-open` | **Documented**: single boolean, already consistent |
| 7 | Theme | `src/components/sections/ThemeToggle.tsx`, head script in `src/app/layout.tsx`, `src/lib/machines/theme.ts` | `{light,dark} × {system,stored}` | `html[data-theme]`, `html[data-theme-source]` | **Made explicit** (source was implicit in localStorage) |
| 8 | Scroll reveal | `src/components/motion/MotionRoot.tsx` | `hidden` → `in` → `done`, `hidden` → `forced` | `[data-reveal][data-motion]`, `window.__motionStats` | **Documented**: already an explicit attribute machine with guarded transitions |
| 9 | Active section | `src/components/sections/Nav.tsx` (`placeIndicator`) | none · one of the 7 section ids | `[data-nav][data-active]`, `aria-current` | **One writer.** The visible desktop label is the clipped copy inside the pill |
| 10 | Copy email button | `src/components/ui/CopyButton.tsx` | `idle` · `copied` · `failed` | button label / `aria-label` | **Small fix in place** (stale async result) |
| 11 | Motion cover iframe | `src/components/covers/MotionCover.tsx` | `unmounted` → `mounted{playing,paused}` | `[data-cover][data-visible]` | **Documented**: one-way latch + derived play/pause |
| 12 | Route scroll restore | `src/components/route/RouteScroll.tsx` | `push` · `restore` (per navigation) | `html[data-restore]` | **Documented** |
| 13 | Lanyard lazy load | `src/components/badge/LanyardStage.tsx` | `static` → `loaded` | presence of `[data-lanyard]` | **Documented**: one-way, cancelled on unmount |

There are no async data fetches in the app (all content is static), so there is no loading/error machine.

## Bugs found and fixed

1. **Carousel rAF loop never stopped.** `tick` rescheduled itself every frame forever and only skipped work when paused, off-screen or in a background tab, so the page burned about 60 rAF callbacks a second at rest. Measured on the `9cb8020` build: 60/s at the top of the page and 60/s at the footer. After the fix it is 0/s. The loop now exists only in `running`.
2. **Escape during a pointer drag left an impossible state.** The badge snapped home and `data-dragging` was cleared, but the internal `dragging` flag stayed true, so the next pointer move kept dragging. It also only worked when the badge had focus, which a mouse drag never gives it. Now Escape works from anywhere while dragging, releases pointer capture, and ends in `idle`.
3. **Keyboard nudge fought the spring.** Pressing an arrow while the badge was springing home ran the spring and the nudge at the same time. A nudge now stops the spring (`springing --nudge--> nudging`).
4. **Hover-card timers leaked on unmount** (open/close `setTimeout`s were never cleared). Timers are now effects of the `opening`/`closing` states, so a transition or an unmount always cancels them. A reopened card also no longer shows for a frame at its previous position.
5. **Copy button:** a slow clipboard promise from an earlier click (or after unmount) could overwrite the latest status or start a reset timer after unmount. Only the latest attempt applies.
6. **Theme source was implicit.** Junk in `localStorage.theme` counted as "stored" in the head script but not in React. Both now treat only `light`/`dark` as a stored choice, and the source is exposed as `data-theme-source`.
7. **Lanyard:** the reduced-motion branch left `asleep=false` with no frame queued (harmless but impossible). It now sleeps there too.

## Diagrams

### 1. Cert strip
```mermaid
stateDiagram-v2
  [*] --> static
  static --> running: enable (no holds)
  static --> paused: enable (holds)
  running --> paused: hold(reason)
  paused --> paused: hold / release (holds left)
  paused --> running: release (last hold)
  running --> static: disable (reduced motion)
  paused --> static: disable
```
Holds: `hover`, `focus`, `touch`, `offscreen`, `tab`, `interact` (wheel, arrows or swipe; released after 2.5 s).

### 2. Social preview cards
```mermaid
stateDiagram-v2
  [*] --> closed
  closed --> opening: request(id) [fine pointer, not suppressed]
  opening --> open: timer
  opening --> closing: leave [another card shown]
  opening --> closed: leave [nothing shown]
  opening --> open: enterCard [shown card]
  open --> opening: request(other id)
  open --> closing: leave / blurRow
  closing --> open: request(same id) / enterCard
  closing --> opening: request(other id)
  closing --> closed: timer
  open --> closed: escape (suppress id)
  opening --> closed: escape (suppress shown)
```

### 3. Hero badge
```mermaid
stateDiagram-v2
  [*] --> idle
  idle --> dragging: pointerDown
  springing --> dragging: pointerDown
  dragging --> springing: pointerUp
  idle --> nudging: nudge (arrow key)
  springing --> nudging: nudge
  nudging --> springing: release (arrow keyup)
  springing --> idle: settled
  dragging --> idle: escape
  nudging --> idle: escape
  springing --> idle: escape
```

### 4. Lanyard loop
```mermaid
stateDiagram-v2
  [*] --> running
  running --> asleep: 48 quiet steps
  asleep --> running: badge move / scroll / resize
  running --> inactive: tab hidden or width < 1024
  inactive --> running: visible again
  running --> offscreen: hero out of view
  offscreen --> running: scroll back
  running --> static: reduced motion
  static --> running: motion allowed (relayout)
```

### 5. Nav highlight

The bar does not hide. `navIndicatorT` is a smoothstep from the current section top to the next, so the pill moves for the whole scroll between them and eases at each tab. `placeIndicator` writes that position every frame. There is no CSS transition, so the pill cannot lag the scroll.

### 6. Mobile menu
```mermaid
stateDiagram-v2
  [*] --> closed
  closed --> open: menu button
  open --> closed: menu button / Esc / scrim / link / width ≥ 1024
```

### 7. Theme
```mermaid
stateDiagram-v2
  [*] --> system: no stored choice
  [*] --> stored: localStorage.theme ∈ {light,dark}
  system --> system: OS scheme change (theme follows)
  system --> stored: toggle
  stored --> stored: toggle (flip theme)
```

### 8. Scroll reveal (per element)
```mermaid
stateDiagram-v2
  [*] --> done: above the fold on arm
  [*] --> hidden: below the fold on arm
  hidden --> in: intersects
  in --> done: all animations ended
  hidden --> forced: 3 s timeout / reduced motion / print / tab return
```

### 9–13
Simple latches; see the table. Their diagrams are a single arrow, for example `unmounted → mounted` for the motion cover and the lanyard loader.

## Decisions

- **No XState or other dependency.** Each machine is about 20–60 lines of typed TS with a discriminated union, so a library adds bundle weight and no safety. Lighthouse performance stays at 90 or above.
- **Effects at the edges.** Transition functions are pure and return the *same object* when nothing changes. Callers check `next === state` to skip DOM writes and React renders.
- **Behaviour kept.** Timings (2.5 s hold, `--d-ui` open delay, `--d-fast` close delay, 160 px hide threshold, 6 px jitter) and every visible style are unchanged. Only the bugs above changed behaviour.
- **Lanyard loop not rewritten.** Its physics and sleep logic were tuned and measured (`/workspace/lanyard-probe/probe.mjs` metrics match before and after within run-to-run variance), so it only reports its mode.
- **Trivial machines documented, not refactored** (menu, reveal, active nav, cover, route scroll, lazy load). They are already single-variable or explicit attribute machines.
