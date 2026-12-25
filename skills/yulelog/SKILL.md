---
name: yulelog
description: Turn a developer's local year of AI logs and shipped repositories into an interactive 3D Christmas tree with icon-faced gift cubes, bilingual UI, hover previews, social-ready poster export, and a terminal TUI. Use when the user asks to create, grow, or update their Yulelog, AI Christmas Tree, or AI year-in-review tree.
---

# Yulelog Builder Skill

Generate a personalized, privacy-safe **3D Yulelog Christmas Tree** (plus matching terminal TUI & social-ready holiday posters) from a developer's real local activity.

## What You Need

This skill works inside the `yulelog` repository (or after cloning `https://github.com/vinocation/yulelog`).

## Workflow

### Step 1 — Scan Local Activity (100% Local, Auto-Sanitized)

Ask the user (or infer cleanly from their environment) for:
- Their preferred **display name / signature** (`--owner`)
- Their main **projects directory** (default `~/Dev`, or check `~/Projects`, `~/code`, `~/workspace`)
- Target **year** (default current year)

Run the zero-dependency scanner:

```bash
python3 scripts/scan.py \
  --owner "<OWNER>" \
  --dev-dir "<PROJECTS_DIR>" \
  --year 2026 \
  --extract-icons \
  --output data/tree-data.json
```

The scanner inspects:
- Git repositories & commit dates/counts in `--dev-dir`
- Local AI coding tool histories: Claude Code (`~/.claude/projects`), Codex (`~/.codex/session_index.jsonl`), OpenCode (`~/.local/share/opencode/opencode.db`), Cindy dialogues (macOS)
- Project icon/logo assets (`app-icon`, `logo`, `mark`, `favicon`) and copies them into `assets/icons/`

### Step 2 — Privacy Review & Bilingual Gift Curation (MANDATORY before sharing)

Never publish raw local paths, private server IPs, emails, API keys, or confidential company repo names.
Present a concise summary to the user showing:
1. Total AI sessions across tools & monthly cadence
2. The proposed 8–12 gift cubes (`large` flagship, `medium` featured, `small` experiments), with each gift's extracted icon path (or note which projects need a custom SVG emblem)
3. Ask the user if they want to add, remove, rename, or polish any gift's tagline / story. Optionally populate bilingual fields (`taglineZh` / `taglineEn`, `storyZh` / `storyEn`, plus optional `socialHandle`) for seamless `中文 / EN` switching.

### Step 3 — Synthesize Missing Project Icons

For any approved gift in `data/tree-data.json` that does not yet have an `"icon"` file:
- Create a crisp, minimal square `128×128` SVG emblem in `assets/icons/<gift-id>.svg` reflecting that project's theme and wrap/ribbon colors.
- Link `"icon": "./assets/icons/<gift-id>.svg"` in `data/tree-data.json`.
- Resize any large raster PNG icons to `<= 256px` so WebGL gift-cube textures load instantly.

### Step 4 — Launch & Export Social Posters

1. Start the local Vite + TypeScript dev server:
   ```bash
   npm install
   npm run dev
   ```
   Direct the user to the local Vite URL (default `http://localhost:5173/`) where they can:
   - Toggle `中 / EN` language and switch between 4 luxury pine themes (`Twin Gold`, `Rose Quartz`, `Ice Galaxy`, `Emerald Fir`) with live theme-synced Campfire Yule Logs favicon
   - Hover or click the icon gift cubes or the 10-project Gift Dock to rotate the tree, unwrap lids, and read stories (`← / →` keyboard navigation)
   - Toggle the 4 independent visual effects (`Snow`, `Lights`, `Halo`, `Fireworks`) and click the crystal star topper for the starlight cascade easter egg
   - Unlock private social poster export via `?poster=1` or `Shift + P` to save `3:4` (Xiaohongshu / Instagram / Threads / X) or `9:16` (Douyin / Stories) PNGs with real project icon medals
2. Optionally run the matching terminal TUI easter egg:
   ```bash
   python3 tui/tree_tui.py
   ```
3. Optionally publish to **GitHub Pages** using the bundled `.github/workflows/pages.yml` workflow (`Settings → Pages → Source: GitHub Actions`).

## Privacy Redlines

- Never include raw conversation transcripts, prompts, IP addresses, emails, hostnames, or `/Users/...` paths in `data/tree-data.json`.
- Never include private/NDA work repositories unless explicitly requested by the user.
