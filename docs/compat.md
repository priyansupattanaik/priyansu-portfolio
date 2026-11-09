# Compatibility Reference

This document tracks all non-trivial CSS and JavaScript features used across the portfolio against our target browserslist:
`last 2 versions, not dead, > 0.5%, iOS >= 15.4, Safari >= 15.4, Chrome >= 100, Firefox >= 100, Edge >= 100`.

## Feature Matrix and Fallback Strategy

| Feature | Support in Targets | Fallback Strategy | Verification |
|---|---|---|---|
| **Container Queries (`@container`, `container-type: inline-size`)** | Chrome >= 105, Safari >= 16.0, Firefox >= 110 | Standard media queries (`@media (min-width: ...)`) declared first to ensure graceful layout breakdown on iOS 15.4 and older engines. | Sweep tests verify 1-col to multi-col transitions across all engines. |
| **Small Viewport Height (`svh`)** | Chrome >= 108, Safari >= 15.4, Firefox >= 101 | Fallback `min-height: 45rem` (or px rem equivalent) declared immediately before `min-height: max(100svh, 45rem)`. | Hero height does not jump or overflow when address bars resize. |
| **Dynamic Viewport Height (`dvh`)** | Chrome >= 108, Safari >= 15.4, Firefox >= 101 | Fallback `height: 100vh` declared immediately before `height: 100dvh` for the mobile navigation panel. | Mobile menu fits viewport across dynamic toolbar shifts. |
| **Parent Selector (`:has()`)** | Chrome >= 105, Safari >= 15.4, Firefox >= 121 | Fallback styling applies default positioning; JavaScript event handlers explicitly set active data attributes (`data-open="true"`) directly on target container. | Tested in Chrome, WebKit, and Firefox. |
| **Aspect Ratio (`aspect-ratio`)** | Chrome >= 88, Safari >= 15.0, Firefox >= 89 | Baseline supported in all targets. Container maintains responsive dimensions natively. | Cover media retains 16/9 proportion without layout shift. |
| **Clip Path (`clip-path`)** | Chrome >= 55, Safari >= 13.1, Firefox >= 54 | Supported across all targets. Used for non-interfering screen-reader clip and notches. | Screen reader skip link and ticket card notches verify clean clipping. |
| **Inset (`inset`)** | Chrome >= 87, Safari >= 14.1, Firefox >= 66 | Supported across all targets. Standard shorthand for `top, right, bottom, left`. | Shorthand layers render accurately in all engines. |
| **Logical Properties (`margin-inline`, `padding-block`, etc.)** | Chrome >= 87, Safari >= 14.1, Firefox >= 66 | Supported across all targets. Centering and vertical spacing work consistently across LTR/RTL. | Section spacing and container alignment verify clean padding. |
| **Color Scheme (`color-scheme: light`)** | Chrome >= 81, Safari >= 13.0, Firefox >= 96 | Meta tag `<meta name="color-scheme" content="light">` plus CSS property `color-scheme: light` on root. | Prevents browser auto-dark heuristics from mutating background/ink tokens. |
