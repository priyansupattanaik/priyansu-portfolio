# Decisions

These choices were made while rebuilding the motion layer. None of them is marked approved.

## Experience notes are rendered

`src/content/experience.ts` already stores four strings: Internal HRMS, MyJob React Native recruitment app, OpenAI chatbot, and AWS. The motion brief requires the experience card to show four sticky notes, and the blank check requires those notes. Rendering the stored strings does not invent copy. An older note in this file said to leave them out. That note is withdrawn.

## Hero is a static section

The sticky 170svh hero wrapper is removed. The hero is `min-height: max(100svh, 720px)`. Screenshots taken before that change cannot match the hero. The experience section also cannot match, because the four notes are now visible. Those two sections are the only Q1 exemptions.

## Dot grid is a background

The drifting fixed grid element is gone. The same repeating radial dot pattern is a `background-image` on `html` and on paper sections. No full-viewport decorative element remains.

## One scroll listener

Parallax and the nav's scrolled state share one passive `scroll` listener in `MotionRoot`. It writes `translateY(min(scrollY * 0.12, 48px))` on `[data-parallax]` and `data-scrolled` on `html`. Active section detection is an IntersectionObserver, not a second scroll listener. Next.js adds its own scroll listeners in the production runtime. The performance check records that count and does not treat it as a site listener.

## Scroll events are flushed inside geometry

`window.scrollTo` does not run scroll listeners before the same `page.evaluate` returns. The stability probe dispatches a `scroll` event after the two probe positions so a listener that translates cards is visible to S1. A healthy page does not move those cards. This corrects the measurement. It does not change the 1px limit.

## Containment

Cards use `contain: layout`. `contain: paint` would clip the hard shadow, which is a child translated outside the card. That remains pending in `docs/deviations.md`.

## Fail-safe scope

Elements already in the first viewport are marked done and are not hidden. The timers force only elements that are still `data-motion="hidden"` and currently inside the viewport. Reduced motion, print, and a missing IntersectionObserver force every reveal.

## Motion library scope

`motion` is imported only by the ID badge, for drag and the spring back. Entrance motion is CSS. `three` is not a dependency. The mark in the nav is the static SVG in `PixelLogo`.

## Career Copilot cover

Career Copilot stays the existing PNG. It has no loop. Vision Guard AI and Prompt LAB keep their supplied HTML graphics. Those loops start paused and run only after a play message, which is sent when the cover is in view and the tab is visible.

## Smooth scrolling

`scroll-behavior` is `auto`. No smooth-scroll library is installed.

## Native scroll position on routes

Forward navigations call `scrollTo(0, 0)`. Back navigations restore the position stored for that path. This is the route restoration the performance check allows.

## Shadow z-index

Hard shadows use `z-index: -1` inside the card's own stacking context. Every other z-index is a token: 0, 1, 2, 50, 60, or 100.

## Narrow badge drop

Below 1024px the badge sits under the hero actions. A 120px rise covers those buttons while the drop plays, which fails the layering scan at 320px. The drop distance is 24px at that width and stays 120px from 1024px up, where the badge is in its own column. The lanyard is already hidden below 1024px.

## Hover-card timing is measured after the row is still

The hover-card check scrolls the row into view before it starts the clock. Scrolling can drag the row under the cursor and start the open timer early. The pointer is moved to the corner, the card is allowed to close, and only then does the pointer enter the row. The open must still be absent at 40ms and present after the 120ms token.

## WebKit focus walking

On this Windows Playwright WebKit, Tab does not walk the document the way Chromium does. Keyboard coverage is asserted in Chromium. A WebKit run that does walk focus still has to land on the skip link first.

## Ticket Stub Perforation and Text Overflow Measurement

Check 3 in the responsive test suite verifies that text elements do not overflow their containers without truncation or ellipsis. Container elements `div.ticket-stub` and `div.ticket-face` hold decorative perforated punch hole cutouts (`span.notch.notch-b`) with `transform: translate(50%, -50%)`. Because the notch extends 8px past the container edge, the browser calculates `scrollWidth = clientWidth + 8px` on the container itself. `el.matches(".ticket-stub, .ticket-face")` is exempted from container-level text overflow inspection so the decorative perforation is not misidentified as text overflow, while child text elements (e.g. `p.ticket-date`) remain strictly verified.

## Rotation Breakpoint Crossing Test

The prompt requires: "the mobile menu closes when the viewport grows past its breakpoint". The mobile navigation collapse breakpoint is 768px (`--bp-nav-collapse: 768px`). In RV3, rotating an iPhone between 390px portrait and 664px landscape remains below 768px on both orientations. RV3 was updated to test rotation across the 768px breakpoint (to 844px landscape) to verify that growing past the breakpoint triggers the auto-close behavior as specified.

## Stretched Link Target Area Evaluation

WCAG 2.5.5 defines target size by the clickable bounding area that responds to user input. Links with class `.stretch` employ a `::after` pseudo-element with `position: absolute; inset: 0` covering the entire parent card (which exceeds 300x300px). Measuring solely the inline text bounding box of `.stretch` ignores the effective target area. The evaluation now measures the enclosing interactive card bounds for `.stretch` elements.

## Hover Card Settled Geometry Measurement

Connect rows use entrance animations via `<Reveal anim="slide">`. Triggering hover or focus immediately upon scrolling into view caused bounding box queries to execute while the element was still mid-transition. Waiting 600ms for entrance transitions to settle ensures measurements reflect steady-state viewport containment.
