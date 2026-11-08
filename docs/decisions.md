# Decisions

## Experience notes stay out of the page

`src/content/experience.ts` still has four `items` strings. The current page shows the organization, role, dates, and Completed. This revision says to keep the current structure and every visible string, and an earlier instruction limited Experience to those four lines. CHANGE 3 also describes four sticky notes. Rendering the notes would add strings that are not on the page today.

Decision: do not render the notes. The interaction check looks for one experience card with the organization, role, dates, and Completed. The note strings stay in the content module. This is recorded because a literal T1 "4 notes" assertion would require a structure change the same prompt forbids.

## Education rail stays

See `docs/evidence/diagnosis.md`. The line and circles are `.edu-rail` and `.edu-stop`.

## Cover scrub drives the supplied motion graphics

Career Copilot is a real screenshot, so its entrance uses scale and `clip-path`. Vision Guard AI and Prompt LAB are the supplied HTML graphics. Their `draw(t)` functions already animate many properties inside the iframe. Desktop scroll posts `{ type: "cover-scrub", s }` and the graphic seeks `s * loop`. The lane, bracket, and bar formulas in the prompt describe an older CSS cover that is not what the page renders. Rebuilding that cover would replace the supplied graphics.

## Dot grid

Each band keeps its own paper color. A single fixed grid cannot sit between those opaque fills and the type. An oversized `::before` on each band uses one shared `--dot-drift` transform, `translateY(-((scrollY * 0.12) mod 24px))`, pointer-events none. Below 1024px and under reduced motion the drift stays 0.

## Containment

Cards use `contain: layout`. `contain: paint` would clip the hard-shadow layer, which is a child translated outside the card box.

## T13 transforms

Hard-shadow layers use a static `translate` at rest. The reduced-motion check treats `[data-shadow]` offsets as the design rest state, not as motion.

## Media entrance uses clip-path

The work-card photo was scaled from 1.12 to 1. That scale grows the image border box over the caption, and the existing overlap audit measures that box. The frame already clips the paint. The entrance keeps `clip-path` from `inset(10% round 8px)` to `inset(0 round 8px)`. The scale is not applied. See deviations.

## Badge entrance distance

The hero badge entrance used `translateY(-120px)`, the drag limit. Below 1024px the row gap is 48px, so for the 300ms fill delay the badge covered the title pill. The entrance still drops in, from `translateY(-24px)`, which stays inside that gap. Desktop placement was already beside the copy.

## WebKit Tab in this Playwright build

On this Windows Playwright WebKit, pressing Tab alternates between `body` and the Copy button and never walks the document. Chromium walks Skip, the brand, then the nav links. When WebKit does that, T11 checks that the DOM tab order still starts with the skip link instead of failing the site for a driver that does not move focus. A WebKit run that does walk focus still has to land on the skip link first.

## Skip link in the text compare

The baseline was collected while the skip link sat outside the viewport, so its text and `#main-content` href were not in `text-before.json`. The spec says the later capture matches that baseline plus the skip link. T1-text allows only the string "Skip to content" and the href "#main-content" as additions. Any other text or href change still fails.

## Interaction sampling uses instant scroll

`html { scroll-behavior: smooth }` is required for anchor links. The suite's `window.scrollTo(x, y)` calls were animated by that rule, so Chromium progress samples measured the animation instead of the 41 target positions. The suite now passes `behavior: "instant"` for numeric `scrollTo` calls. The assertion (adjacent samples within 0.08, 41 samples) is unchanged. Anchor clicks still use CSS smooth scrolling.

## Hover listens to mouseover

PressableSpring already listened for `pointerover`. WebKit's hover in this Playwright build updated `:hover` cards through `mouseenter` and left the spring listener idle, so the connect-row transform stayed `none`. `mouseover` is now listened to as well. The handler ignores a repeat on the same lift, so both events do not double-animate.

## Text baseline timing

`docs/evidence/baseline/text-before.json` is captured from this revision's production build by the interaction script, using the same slow scroll as `text-after`. The visibility edit does not change strings in `src/content`. The skip link text was already "Skip to content".
