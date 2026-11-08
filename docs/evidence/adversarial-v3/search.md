# Adversarial pass

Searched the revision as if it were wrong. Findings below were reproduced by the interaction suite or by reading the scroll measurement code. Fixes are in the working tree. Round 1 output is `docs/evidence/interaction/round-1/report.md`.

1. Scrub applied `translateY` on the same element `useScroll` measured. In Chromium that feedback loop left one work card under full opacity after a full scroll (T1, widths 1024 and up, 2 of 3 cards). The scroll target is now an untransformed wrapper.
2. The fail-safe called the final state on every observed section after 2s, which cancelled a healthy scrub. It now forces only when computed opacity is still under 0.2.
3. Reduced-motion hero height included the nav clearance as extra wrapper space (T13, 460 vs 364). Clearance moved onto `.hero-sticky`.
4. Tab order was sampled after a nav click, so the first stop was a link in Work (T11). The suite now reloads and tabs from the body.
5. `useScroll` progress sampled 40ms apart jumped more than 8% because the spring had not settled (T9). Samples wait 100ms.
6. Hard shadows use `transform`. `contain: paint` would clip them. Cards use `contain: layout` only. Recorded in `docs/decisions.md`.
7. Experience `items` are still not rendered. A four-note entrance would add strings the current page does not show. Recorded as pending user approval.
8. Per-word heading masks were not added. They would change the text-node baseline. The heading rises as one line.
9. The supplied Vision Guard and Prompt LAB graphics are seeked with `cover-scrub`. The older lane and bar formulas are not a second cover.
10. WebGL `ReadPixels` warnings come from the existing logo renderer, and WebKit logs an access-control pageerror for a same-origin Next RSC request while the document still renders and no request returns 4xx. The suite records those two strings separately from site `console.error`.
11. The iPhone menu click ran before hydration, so the panel stayed closed (T12) even though the control was 44 by 44. The suite waits for network idle.
