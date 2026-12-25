# Yulelog — Winter Atelier Design System (Flagship Spec)

> Evolved from Google Stitch Project `2751140101554285063` into **Yulelog**, a single-page flagship WebGL experience.

## Overview
Nordic Winter Atelier meets optical starburst jewelry — atmospheric dark surfaces, theme-cohesive ambient glows, bilingual editorial serif typography, and crisp monospace telemetry. Every surface stays quiet and gallery-like so the 90,000-needle + 30-tier instanced sprig living Christmas tree and its icon gift cubes command the room.

## Theme Palettes (Unified Surface & Stage Accent)
- **Twin Gold** (default): `--accent: #f4c553`, warm pine & brushed brass (`#154731 → #d4a546 → #fff1c7`)
- **Rose Quartz**: `--accent: #f2a2c4`, winter spruce & rose frost (`#185e43 → #cf92b0 → #ffe0ef`)
- **Ice Galaxy**: `--accent: #73d6f5`, midnight cobalt & ice cyan (`#123057 → #4ab5e8 → #eafbff`)
- **Emerald Fir**: `--accent: #4be0a2`, deep fir & aurora mint (`#0c3825 → #2ba372 → #e2fcf2`)

## Partner Light Colors
- `partner-cindy`: `#E2BC6B`
- `partner-codex`: `#7CC4B8`
- `partner-opencode`: `#D97D54`
- `partner-claudecode`: `#B993D6`

## Typography
- Display / Headlines (EN): `Cormorant Garamond` (600 / 700, italic masthead)
- Display / Headlines (ZH): `Noto Serif SC`, `Songti SC`, serif (non-italic masthead for optical sharpness)
- UI / Story Body: `Inter`, `PingFang SC`, `-apple-system`, sans-serif
- Telemetry / Labels: `JetBrains Mono`, monospace

## Iconography & Favicon
- **Campfire Yule Logs** (`assets/favicon.svg`): three stacked circular log end-grains with growth rings beneath a warm campfire flame, reflecting the **Yulelog / Your Log** wordplay.
- Tab favicon updates dynamically via SVG Data-URI to match the active theme accent.

## Motion & Accessibility
- Opening 1.2s bottom-to-top spiral ignition ritual (`uReveal`, skipped under `prefers-reduced-motion`).
- Background tab rendering pauses automatically on `document.hidden`.
- Full keyboard navigation (`Tab` with `:focus-visible` rings, `← / →` gift cycling, `Esc` close).
