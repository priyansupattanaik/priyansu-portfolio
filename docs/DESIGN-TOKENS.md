# Design tokens

Quiet technical notebook. A 768px column, hairline rails, Geist, cool neutrals, one blue accent. Values live in `src/styles/tokens.css`. Hex mirrors for images and the shader live in `src/config/design-tokens.ts`.

Cold palette only. No red, orange, yellow, green, or warm grey.

## Color

| Token | Light | Dark | Role |
|---|---|---|---|
| `--background` | `oklch(1 0 0)` `#FFFFFF` | `oklch(0 0 0)` `#000000` | Page |
| `--surface` | `oklch(0.985 0.002 264)` `#F9FAFB` | `oklch(0.12 0.005 264)` `#0F1012` | Tags, icon tiles, kbd |
| `--surface-2` | `oklch(0.967 0.003 264)` `#F3F4F6` | `oklch(0.16 0.006 264)` `#141518` | Hover fill, selected menu item |
| `--line` | `oklch(0.94 0.004 264)` `#EAEBEE` | `oklch(0.2 0.006 264)` `#18191C` | Hairlines, rails, stripes |
| `--border` | `oklch(0.905 0.006 264)` `#DDE0E4` | `oklch(0.25 0.007 264)` `#222428` | Control borders |
| `--border-strong` | `oklch(0.85 0.008 264)` `#CBCED3` | `oklch(0.34 0.008 264)` `#33353A` | Hovered control borders |
| `--foreground` | `oklch(0.18 0.008 264)` `#101215` | `oklch(0.97 0.003 264)` `#F4F5F7` | Headings, primary text |
| `--muted-foreground` | `oklch(0.46 0.014 264)` `#545860` | `oklch(0.735 0.012 264)` `#A5A9B1` | Body text |
| `--subtle-foreground` | `oklch(0.54 0.014 264)` `#6A6F77` | `oklch(0.64 0.012 264)` `#888C94` | Meta, captions, labels |
| `--accent` | `oklch(0.53 0.19 258)` `#0B66D6` | `oklch(0.72 0.14 250)` `#59AAF8` | Focus ring, live badge, selection |
| `--accent-hover` | `oklch(0.46 0.17 258)` `#0052B4` | `oklch(0.78 0.1 250)` `#85BCF5` | Accent hover |
| `--accent-foreground` | `oklch(1 0 0)` `#FFFFFF` | `oklch(0 0 0)` `#000000` | Text on accent fill |
| `--cover-1` | `#FFFFFF` | `#000000` | Shader stop 1 |
| `--cover-2` | `#EEF4FC` | `#071526` | Shader stop 2 |
| `--cover-3` | `#D2E3F9` | `#0A2D55` | Shader stop 3 |
| `--cover-4` | `#9BC1F1` | `#165DB0` | Shader stop 4 |

Accent is only for the focus ring, the Live badge, text selection, and the cover. Body text uses `--muted-foreground`. Selection is `color-mix(in oklab, var(--accent) 24%, transparent)`.

## Type

Geist Sans and Geist Mono. Weights 400 and 500 only. Mono features: `"ss11" 1, "zero" 1, "tnum" 1`.

| Class | Size | Line height | Tracking | Weight | Use |
|---|---|---|---|---|---|
| `text-display` | 32px | 40px | -0.03em | 500 | h1 below 768px |
| `text-display-lg` | 40px | 48px | -0.03em | 500 | h1 from 768px |
| `text-heading` | 24px | 32px | -0.02em | 500 | h2 below 768px |
| `text-heading-lg` | 28px | 36px | -0.02em | 500 | h2 from 768px |
| `text-title` | 16px | 24px | -0.01em | 500 | h3, item titles |
| `text-body-lg` | 16px | 24px | 0 | 400 | Hero summary |
| `text-body` | 15px | 24px | 0 | 400 | Paragraphs, bullets |
| `text-meta` | 14px | 20px | 0 | 400 | Nav, buttons, meta |
| `text-caption` | 12px | 16px | 0 | 400 mono | Tags, kbd, badges |
| `text-label` | 12px | 16px | 0.06em | 400 mono | Skill labels, menu headings, with `uppercase` |

Paragraph measure is `65ch`.

## Space

4px grid. Allowed steps: 0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 13, 14, 16, 20, 24, 28, 30. Hairlines may be 1px.

| Token | Value |
|---|---|
| `--container-page` | 48rem |
| `--page-gutter` | 0.5rem |
| `--panel-padding` | 1rem |
| `--header-height` | 3.5rem |
| `--separator-height` | 2rem |
| `--cover-height` | 8rem |
| `--cover-height-lg` | 10rem |
| `--label-col` | 11rem |
| `--measure` | 65ch |
| `--dialog-width` | 35rem |
| `--dialog-offset-top` | 20vh |

## Radius

Structural surfaces are square. Interactive radius: xs 4, sm 6, md 8, lg 12, xl 16, full 9999. Nested radius is `max(outer - inset, 4px)`.

## Shadow and motion

One shadow, `--shadow-overlay`, on the command dialog. Durations: 120, 160, 200, 400, 480, 600, and 2000ms. Ease out `cubic-bezier(0.22, 1, 0.36, 1)`. Spring is a sampled `linear()` with stiffness 400, damping 32, mass 1.
