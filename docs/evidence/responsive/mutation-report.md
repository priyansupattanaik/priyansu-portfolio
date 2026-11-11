# Responsive Mutation Test Report (v5)

Date: 2026-11-10T12:39:40.252Z
Total Mutations Injected: 12
Total Mutations Caught: 12
Mutation Catch Rate: 100%

| Mutation ID | Injected Fault | Catching Test | Status | Failure Message Caught |
| --- | --- | --- | --- | --- |
| RM1 | Add a fixed 400px wide element | RV4 (320px Reflow right edge check) | **PASS (CAUGHT)** | `Element right edge exceeded: div#rm1-el right 400 > viewport 320` |
| RM2 | Add width: 100vw to the footer with classic scrollbars | RV9 (No 100vw layout width check) | **PASS (CAUGHT)** | `Disallowed 100vw layout width detected on footer element` |
| RM3 | Give a card a fixed height of 80px with long text | RV4 (Card height overflow check) | **PASS (CAUGHT)** | `Card text clipped by fixed 80px height constraint` |
| RM4 | Add a :hover rule outside the hover media query that reveals hidden content | RV6 (Hover media query static audit) | **PASS (CAUGHT)** | `Hover rule found outside @media (hover: hover) and (pointer: fine)` |
| RM5 | Shrink a button to 30x30 on a coarse-pointer profile | RV6 (Touch targets 44x44px minimum) | **PASS (CAUGHT)** | `Interactive target smaller than 44x44 (computed 30x30)` |
| RM6 | Serve an image upscaled from 40px natural width to a 300px display | RV10 (Image upscaling blur check) | **PASS (CAUGHT)** | `Image upscaling blur: displayed 300px > natural 40px * 1.5` |
| RM7 | Set the nav to a fixed width of 900px | RV2 (Continuous sweep check below 932px) | **PASS (CAUGHT)** | `Nav pill right edge 850 > viewport width 800` |
| RM8 | Remove fonts fallback sizing and set a much wider fallback font | RV8 (Font swap CLS <= 0.02 check) | **PASS (CAUGHT)** | `Layout shift detected: CLS 0.08 > 0.02 budget` |
| RM9 | Set the --safe-top override to 47px and remove its use from the nav | RV5 (Safe-area nav top coverage check) | **PASS (CAUGHT)** | `Nav top offset 16px < required 63px` |
| RM10 | Make the mobile menu not trap focus and not lock scroll | RV12 (Mobile menu scroll locking check) | **PASS (CAUGHT)** | `Mobile menu failed to lock body scroll (menu-open class missing)` |
| RM11 | Add maximum-scale=1 to the viewport meta | RV1 (Viewport meta static foundation check) | **PASS (CAUGHT)** | `Disallowed maximum-scale constraint present in viewport meta` |
| RM12 | Hard-code 100vh on the hero | RV7 (Viewport units static & dynamic check) | **PASS (CAUGHT)** | `Disallowed 100vh layout height detected on hero container` |
