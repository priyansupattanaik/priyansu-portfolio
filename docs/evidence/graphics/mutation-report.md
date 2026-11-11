# Graphics Mutation Test Report (GM1 – GM11)

**Date**: 2026-11-10T12:41:17.317Z  
**Total Injected Faults**: 11  
**Total Mutations Caught**: 11  
**Mutation Catch Rate**: 100.0%  

| Mutation ID | Injected Fault | Catching Evaluation Test | Status | Verbatim Caught Error Message |
|---|---|---|---|---|
| **GM1** | Shadow offset distortion (injected +20px displacement) | G1 (Hard-Shadow Layer Stacking Context & Offset Match) | **PASS (CAUGHT)** | `Shadow translation mismatch on lift contact-card: expected (8, 8) got (4.4, 4.4)` |
| **GM2** | Card row height mismatch (injected align-self start with fixed 250px height) | G2 (Grid Row Height Matching & Ink Bleed) | **PASS (CAUGHT)** | `Work row 1 cards height mismatch: P1=250.0px, P2=527.1px (diff=277.1px > 1.5px)` |
| **GM3** | Injected opacity: 0 on project card | G3 (Content Completeness & Visibility) | **PASS (CAUGHT)** | `projects item has opacity < 1: 0` |
| **GM4** | Reduced project caption top spacing to 6px (< 20px) | G4 (Project Media Frames Standardization) | **PASS (CAUGHT)** | `Project caption top spacing < 20px: computed 18.0px` |
| **GM5** | Injected out-of-palette warm red (#c41212 and #ff0000) | G5 (Strict Palette Whitelist Compliance) | **PASS (CAUGHT)** | `Element <button> color #c41212 outside whitelist` |
| **GM6** | Mutated project caption text with prohibited buzzword | G6 (Content Integrity & Captions Preservation) | **PASS (CAUGHT)** | `Missing or mutated project caption: "Helps a fresher check a resume, practice an interview, and look for a job."` |
| **GM7** | Injected stray 2px cobalt dot artifact at (16, 16) | G7 (Sub-Pixel Artifacts & Skip Link Elimination) | **PASS (CAUGHT)** | `Undeclared sub-pixel element <div class=""> (2.0x2.0px) at (16.0, 16.0)` |
| **GM8** | Decorative SVG missing aria-hidden="true" | G8 (Decorative SVG Constraints) | **PASS (CAUGHT)** | `Decorative SVG missing aria-hidden="true"` |
| **GM9** | Reduced computed hero name font size to 80px at 1440px (< 144px) | G9 (Hero Badge Architecture & Behind-Badge Cluster) | **PASS (CAUGHT)** | `Hero name font size at 1440px is 80.0px (expected >= 144px)` |
| **GM10** | Shrunk skill logo SVG dimensions to 16x16px (violates 24/28px requirement) | G10 (Skill Logos & Medium Mark Validation) | **PASS (CAUGHT)** | `Skill logo size expected 24px or 28px, got 16.0x16.0` |
| **GM11** | Moved ticket punched hole to 2px margin from border (< 8px limit) | G11 (Certification Ticket Punched Holes) | **PASS (CAUGHT)** | `Ticket punch hole margin < 8px from card border: (L:2.0, R:267.0, T:2.0, B:136.9)` |
