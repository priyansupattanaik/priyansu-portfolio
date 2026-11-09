# Diagnosis (motion v2, snapshot 14b1ee9)

Scans: `docs/evidence/baseline/scan-before.json`. Screenshots: `docs/screenshots-before/`. Text: `docs/evidence/baseline/text-before.json`. Production server `http://127.0.0.1:3640`. Widths 390 and 1440. Scroll samples at 0, 25, 50, 75, and 100 percent.

## B1 Background paints above content

Root cause: `.band::before` and `.band-2::before` in `src/styles/globals.css` (lines 62-74) are absolute layers 200vh tall, shifted up by 100vh, with a transform, so each section background paints outside its section and over the next section. `elementFromPoint` returned `section.section` for content that section does not contain (7 hits at 390, 29 at 1440).

The same scan returned `div.hero-sticky` over later content (13 hits at 390, 24 at 1440). `.hero-sticky` is `position: sticky` at 1024px and up (`globals.css` lines 412-414) inside a 170svh hero (`--hero-scene` in `tokens.css` line 157, set from `Hero.tsx` lines 27-28).

Also above the page: `.card-layer` is `position: fixed; z-index: 50` (`globals.css` line 249), created by `Connect.tsx` `createPortal` to `document.body`. The skip link uses `z-index: 90` (line 33) and the nav uses `--z-nav: 40` (`tokens.css` line 188). Those values are outside the six-token scale. Shadow layers (`.lift-s`) are absolute without `z-index: -1` or `isolation`, so they can paint outside the card.

## B2 Entrances do not play

Root cause: reveal state starts at the final visible style and is often forced there before a one-shot animation can run. `Reveal.tsx` lines 20-30 begin at phase `final` and return without hiding when `motionReady()` is false or the element is already in the viewport. `SectionHeading.tsx` lines 13-14 return immediately when the heading is inside the viewport, so the rise never starts. `Scrub.tsx` ties opacity and transform to scroll progress (`useScroll` lines 78-88) instead of playing a CSS animation once. `failsafe.ts` then snaps remaining nodes to the end state. Hero CSS keyframes exist (`globals.css` lines 360-370) but the sticky scene and scrub wrappers are what the user sees while scrolling, so the entrances read as a static page.

## B3 Elements move with scroll

Root cause: document position is coupled to scroll. At 1440, the hero name and badge shifted by about 556-602px across six scroll positions because of the sticky hero plus `useScroll` / `useTransform` parallax in `Hero.tsx` lines 20-24 and 32-61. Project cards shifted by about 18px from scrub transforms. Additional scroll listeners: `DotDrift.tsx` (dot layer), `VelocityMarquee.tsx` (ticker speed), `Nav.tsx` lines 18-34 (`scroll()` for the active link and pill scale), `useHoverCard.ts` line 98, `Lanyard.tsx` line 37, `IdBadge.tsx` line 61, and `CoverScrub.tsx`. Fixed nav and skip links also change `rect.top + scrollY` by the full scroll range; those two are the only fixed elements the rebuild keeps.

## What changes

Delete the scrub, parallax, sticky hero, drifting dot layer, velocity ticker, and those scroll listeners. Dot grid becomes a background image. Entrances become CSS keyframes armed by one IntersectionObserver after hydration. The only scroll listener left is the clamped badge parallax, which also sets `data-scrolled` on the nav.
