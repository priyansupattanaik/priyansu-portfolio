# Deviations

pending user approval

- Experience does not render the four `experience.items` notes. See `docs/decisions.md`.
- Heading words are not split into per-word clip masks. Splitting would change the text-node list the baseline compares. The heading rises as one line inside `.title-mask`.
- Vision Guard and Prompt LAB scrub by seeking the supplied `draw(t)` timeline. The older lane, bracket, and bar math is not drawn.
- `contain: paint` is not set on cards because it clips `[data-shadow]`. Cards use `contain: layout`.
- The dot grid is one shared drift on each band's oversized layer, not one element behind every fill. See `docs/decisions.md`.
- Route changes use `document.startViewTransition` when the browser has it, otherwise a normal navigation. A shared-element name is not forced when the API is missing.
- Real project media does not also scale from 1.12 to 1. That scale expanded the image box over the caption. The entrance uses clip-path only. See `docs/decisions.md`.
