# Responsive and Compatibility Test Report (v5)

Date: 2026-11-10T12:49:17.741Z
Total Tests: 16
Total Failures: 2
Overall Status: FAIL

| Test ID | Name | Status | Details |
| --- | --- | --- | --- |
| RV1 | Device matrix checks across 28 devices | **PASS** | All checks passed |
| RV2 | Continuous responsive sweep (280-3440px) | **PASS** | All checks passed |
| RV3 | Orientation rotations and state reset | **PASS** | All checks passed |
| RV4 | Reflow and zoom (320px reflow, 200% font, WCAG text spacing) | **FAIL** | 200% font-size: Element exceeds viewport: svg right=1359 > 1280; Element exceeds viewport: div.badge-parallax right=1359 > 1280; Element exceeds viewport: div.badge-drop right=1359 > 1280; Element exceeds viewport: div.badge-drag right=1359 > 1280; Element exceeds viewport: div.badge-sway right=1380 > 1280; Element exceeds viewport: div.badge right=1380 > 1280; Text overflow: div.card-pad scrollWidth=260 > clientWidth=254 |
| RV5 | Safe area insets static & dynamic tests | **PASS** | All checks passed |
| RV6 | Touch, pointer targets (44x44px minimum) & hover isolation | **PASS** | All checks passed |
| RV7 | Dynamic viewport height resizing (svh/dvh) | **PASS** | All checks passed |
| RV8 | Font fallback layout stability (all fonts blocked) | **FAIL** | Fonts blocked at 280px: Text overflow: div.skill-tile scrollWidth=100 > clientWidth=98; Text overflow: div scrollWidth=104 > clientWidth=102; Text overflow: div.skill-tile scrollWidth=102 > clientWidth=98; Text overflow: div.skill-logo-grid scrollWidth=214 > clientWidth=212; Text overflow: div scrollWidth=104 > clientWidth=102; Text overflow: div.skill-tile scrollWidth=102 > clientWidth=98; Fonts blocked at 390px: Text overflow: div.skill-logo-grid scrollWidth=324 > clientWidth=322; Text overflow: div.skill-tile scrollWidth=100 > clientWidth=98; Text overflow: div scrollWidth=104 > clientWidth=102; Text overflow: div.skill-tile scrollWidth=102 > clientWidth=98; Text overflow: div scrollWidth=104 > clientWidth=102; Text overflow: div.skill-tile scrollWidth=102 > clientWidth=98 |
| RV9 | Classic scrollbars layout fit (1024-1920px) | **PASS** | All checks passed |
| RV10 | Images: explicit dimensions, no upscaling, no waste | **PASS** | All checks passed |
| RV11 | Color modes: dark mode light stability & forced-colors compliance | **PASS** | All checks passed |
| RV12 | Mobile menu dialog semantics, focus trap & scroll lock | **PASS** | All checks passed |
| RV13 | Hover cards on small widths clamped with 16px margin | **PASS** | All checks passed |
| RV14 | Cross-engine verification across Chromium, WebKit, Firefox | **PASS** | All checks passed |
| RV15 | Mobile performance & 60fps frame rate audit | **PASS** | All checks passed |
| RV16 | Layout sanity per page type (home, case studies, 404) | **PASS** | All checks passed |
