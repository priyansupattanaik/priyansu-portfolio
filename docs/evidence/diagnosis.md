# Blank sections

## What the screenshots showed

Work, Experience, Certifications, Skills, and Contact rendered as empty bands. Education showed a horizontal rule with a circle at each end (the same rule turns vertical from 320px to 390px).

## Server HTML

The section markup, headings, cards, and copy are in the server render. Education's rule is not a separate broken component. It is the `ol.edu-rail::before` line and the `li.edu-stop::before` circles in `src/components/sections/Education.tsx` and `src/styles/globals.css`.

## Why they looked empty

Root cause: `src/styles/globals.css` (the rule that used to sit with `.reveal` under `@media (prefers-reduced-motion: no-preference) and (scripting: enabled)`) set `.reveal { opacity: 0; transform: translateY(24px) }` before hydration. `Reveal` always rendered `class="reveal"` and only added `.show` after `IntersectionObserver` (`src/components/motion/Reveal.tsx` in commit `dd42bd7`). `(scripting: enabled)` matches as soon as the browser supports script, so the first paint, a failed hydration, and a missed observer all left the cards at opacity 0. The education rail is not inside `Reveal`, so the line and circles stayed visible while the cards did not.

## What changed

`Reveal` now paints the final state first (`data-reveal="final"`, opacity 1, no transform). A hidden `from` state is applied in `useLayoutEffect` only when motion is allowed, `IntersectionObserver` exists, and the element is below the fold. `useFailSafe` forces the final state 2000ms after the section is observed, 3000ms after load if it was never observed, on `beforeprint`, when reduced motion is set, and when the document becomes visible after being hidden. `<noscript>` and `@media (scripting: none)` repeat that final state. `Scrub` uses the same fail-safe and does not apply a hidden style on the server or the first client render.

The education rail stays. It is the timeline for the two schools. It looked like the whole section because the cards were transparent.
