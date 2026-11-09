# Adversarial Test Report (v5)

Date: 2026-11-09T10:01:16.739Z
Total Edge Cases Tested: 12
Pass Count: 12
Fail Count: 0

| # | Edge Case | Status | Notes | Screenshot |
| --- | --- | --- | --- | --- |
| 1 | Folded foldable (280x653) | **PASS** | Layout intact, 0 horizontal scroll at 280px width | [01-folded-foldable-280.png](./01-folded-foldable-280.png) |
| 2 | Narrow landscape phone (568x320) | **PASS** | Landscape layout fits without scrollbar or clipping | [02-narrow-landscape-568.png](./02-narrow-landscape-568.png) |
| 3 | Super-tall phone (360x960) | **PASS** | Hero svh cleanly scales to tall mobile display | [03-super-tall-360x960.png](./03-super-tall-360x960.png) |
| 4 | 400% Zoom Reflow (320x256) | **PASS** | Reflow passes with 0 horizontal overflow and no clipping | [04-wcag-reflow-320x256.png](./04-wcag-reflow-320x256.png) |
| 5 | iPad Split Screen (504x834) | **PASS** | Fluid layout responds seamlessly to multitasking split sizes | [05-ipad-split-504x834.png](./05-ipad-split-504x834.png) |
| 6 | Address bar collapse/expansion cycle | **PASS** | svh and dvh tokens prevent layout jump during address bar transition | [06-address-bar-cycle.png](./06-address-bar-cycle.png) |
| 7 | User font size 200% + bold text | **PASS** | Text wraps gracefully without truncation or clipping | [07-font-200-bold.png](./07-font-200-bold.png) |
| 8 | Web fonts blocked (fallback sizing) | **PASS** | System fallbacks render smoothly with adjustFontFallback | [08-web-fonts-blocked.png](./08-web-fonts-blocked.png) |
| 9 | Keyboard visible mobile (height shrinks 40%) | **PASS** | Hero min-height floor preserves content visibility | [09-keyboard-visible-height.png](./09-keyboard-visible-height.png) |
| 10 | Reduced data mode (Save-Data: on) | **PASS** | Page serves optimized images cleanly with 0 layout shift | [10-save-data.png](./10-save-data.png) |
| 11 | Rapid device rotation (10 cycles in 2s) | **PASS** | Layout recalculates cleanly, ID badge and popovers remain centered | [11-rapid-rotation.png](./11-rapid-rotation.png) |
| 12 | Pinch zoom to 300% & user-scalable check | **PASS** | Pinch-zoom permitted by viewport meta, content scales without clipping | [12-pinch-zoom-300.png](./12-pinch-zoom-300.png) |
