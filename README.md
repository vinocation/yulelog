# Yulelog

Turn your year of AI logs and shipped creations into a living, optical-starburst **3D Christmas tree** — powered by **Vite + TypeScript + Three.js** with **90,000 herringbone pine needles + 30 tiers of instanced 3D feathered pine sprigs**, theme-unified interactive icon gift cubes, a 10-project Gift Dock, bilingual (`中文 / EN`) switching, 4 cohesive luxury pine themes with live theme-synced Campfire Yule Logs tab favicon, 4 independent real-time visual effect toggles (`Snow · Lights · Halo · Fireworks`), zero-dependency Web Audio crystalline music-box BGM & chimes, private-mode social poster export (`3:4` & `9:16`), built-in GitHub Pages & CI workflows, and a matching terminal TUI.

**Yulelog**（Yule Log 圣诞原木 × Your Log 你的年度日志）—— 基于 **Vite + TypeScript + Three.js** 打造的年度 AI 造物展厅，把你这一年的 AI 对话轨迹与真实代码作品，点亮成一棵 **90,000 颗羽状松针与 30 层立体松枝交织的 3D 圣诞树**：支持中英双语切换、4 套全界面联动主题与随主题变色的篝火原木浏览器图标、树下项目图标礼盒与 Gift Dock 定位拆箱、4 项独立实时特效开关（飘雪 / 彩灯 / 星环 / 烟花）、纯 Web Audio 圣诞八音盒背景音乐与交互音效、私密模式社媒海报导出（`3:4` / `9:16`）、开箱即用的 GitHub Pages 自动构建部署与 CI 校验配置，以及零依赖终端 TUI 彩蛋。

Live Demo: **https://vinocation.github.io/yulelog/**

---

## Let Your AI Build Yours (Agent Skill / 1-Click Prompt)

### Option 1 — Copy & Paste to Your AI (Claude Code, Codex, OpenCode, Cursor, Cindy)

```text
Clone https://github.com/vinocation/yulelog and follow skills/yulelog/SKILL.md:
1. Scan my local projects & 2026 AI histories (Claude Code, Codex, OpenCode, Cindy) via scripts/scan.py --extract-icons.
2. Extract each project's real icon into assets/icons/ (or draw clean minimal SVG emblems if missing).
3. Strip private IPs, emails & paths, show me the gift list to approve, then run npm install && npm run dev to launch my 3D Yulelog tree.
```

### Option 2 — Install as a Standard Agent Skill

```bash
git clone https://github.com/vinocation/yulelog.git
cp -r yulelog/skills/yulelog ~/.agents/skills/
# Then simply tell your AI: "Build my 2026 Yulelog tree"
```

### Option 3 — Local CLI + Vite Dev Server

```bash
# 1. Scan local Git repos & AI histories (Python 3 stdlib only, zero pip deps)
python3 scripts/scan.py \
  --owner "yourname" \
  --dev-dir ~/Dev \
  --year 2026 \
  --extract-icons \
  --output data/tree-data.json

# 2. Install & launch Vite + TypeScript dev server
npm install
npm run dev

# Optional: typecheck & build production static bundle into dist/
npm run build
npm run preview
```

---

## Tech Stack & Highlights

- **Frontend**: `Vite 6` + strict `TypeScript` + local bundled `Three.js` (no external CDN dependency for WebGL runtime, clean `three` vendor chunk splitting, relative `./` base path ready for both local preview and GitHub Pages).
- **Local Scanner & TUI**: Zero-dependency `Python 3` standard library (`scripts/scan.py` & `tui/tree_tui.py`) reading and writing the same `data/tree-data.json`.
- **Flagship Living Pine Tree**:
  - **90,000-needle + 30-tier 3D instanced sprig WebGL pine** with 1.25s spiral opening ignition ritual (`prefers-reduced-motion` aware), 4-point cinema starburst glints, frost crown, spiral garland, baubles, and clickable crystal star topper cascade pulse
  - **Bilingual (`中 / EN`) UI & Data** with editorial serif typography (`Cormorant Garamond` / `Noto Serif SC`) while keeping copied AI Prompt & Skill commands in universal English
  - **4 Cohesive Themes + Dynamic Campfire Favicon**: `Twin Gold` (default), `Rose Quartz`, `Ice Galaxy`, `Emerald Fir` — syncing WebGL scene, UI tokens, gift icons, and tab favicon in real time
  - **4 Independent Visual Effect Toggles**: toggle `Snow` (飘雪), `Lights` (彩灯), `Halo` (星环), and `Fireworks` (烟花) freely at any time
  - **Interactive Icon Gift Cubes + Gift Dock**: hover for 3D-projected tooltips, click cubes or dock tiles to smoothly rotate the tree, unwrap lids, and open the origin-anchored story modal (`← / →` cycle gifts, `Esc` close)
  - **Web Audio Crystalline Music-Box Synth**: zero external audio files — continuous looping *We Wish You a Merry Christmas* & *Silent Night* lullaby with soft echo, interactive chimes/unwrap chords, and auto-pause on tab hide
  - **Private Social Poster Export**: hidden by default to keep the public showcase uncluttered; unlock with `?poster=1` in the URL or press `Shift + P` to export `3:4` (`1200×1600`, Xiaohongshu / Instagram / Threads / X) and `9:16` (`1080×1920`, Douyin / Stories / Reels) PNGs with project icon medals
- **Terminal TUI Easter Egg**:
  ```bash
  python3 tui/tree_tui.py
  # Or print a single static ANSI frame:
  python3 tui/tree_tui.py --static
  ```

---

## GitHub Configuration & Deployment（GitHub 配置与在线部署）

This repository ships with ready-to-use GitHub Actions workflows and issue templates under `.github/`:

| Config File | Purpose |
|---|---|
| `.github/workflows/pages.yml` | Runs `npm ci && npm run build` (`tsc --noEmit && vite build`) and deploys `dist/` (including bundled Three.js, `assets/`, `data/tree-data.json`, and `.nojekyll`) to **GitHub Pages** on every push to `main` or manual `workflow_dispatch`. |
| `.github/workflows/ci.yml` | Runs on every push and PR to validate `data/tree-data*.json` schema, guard privacy redlines (blocks leaked IPs, emails, `/Users/` or `/home/` paths), syntax-check `scripts/scan.py` & `tui/tree_tui.py` (with static TUI smoke test), and verify `npm run typecheck` & `npm run build`. |
| `.github/ISSUE_TEMPLATE/` | Structured YAML forms for bug reports (`bug_report.yml`) and feature requests (`feature_request.yml`). |
| `LICENSE` | MIT License recognized automatically by GitHub. |

### Publish Your Own Tree on GitHub Pages

1. **Fork** this repository on GitHub (or push your customized copy to your own repo).
2. Replace `data/tree-data.json` (and any custom icons in `assets/icons/`) with your sanitized yearly output from `scripts/scan.py`.
3. In your GitHub repository, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. Push to `main` (or trigger **Deploy Yulelog to GitHub Pages** manually in the **Actions** tab) — your live 3D tree will be published at `https://<your-username>.github.io/yulelog/`.

> **Tip**: `vite.config.ts` keeps `data/tree-data.json` and `assets/` at the repo root so `scripts/scan.py` and `tui/tree_tui.py` work unchanged, while automatically copying only the static runtime assets into `dist/` during `npm run build`.

---

## Project Structure

```text
yulelog/
├── index.html                        # Vite entry shell & semantic UI layout
├── package.json / tsconfig.json      # Vite + strict TypeScript + local Three.js toolchain
├── vite.config.ts                    # Relative base path, Three.js chunking & runtime asset copy plugin
├── src/
│   ├── main.ts                       # App bootstrap, DOM wiring, event handlers & animation loop
│   ├── scene.ts                      # Three.js WebGL stage (90k needles, 30-tier sprigs, gifts, fireworks)
│   ├── shaders.ts                    # 5 custom GLSL shaders (foliage, frost, starburst glints, ribbon, star)
│   ├── themes.ts                     # 4 luxury palettes, theme-unified SVG glyphs & dynamic favicon
│   ├── i18n.ts                       # Bilingual ZH/EN copy, AI Prompt/Skill snippets & field helpers
│   ├── audio.ts                      # Zero-dependency Web Audio music-box BGM & interactive SFX
│   ├── persona.ts                    # Bilingual AI archetype analyzer, data loader & seeded PRNG
│   ├── poster.ts                     # Private 3:4 & 9:16 social poster PNG exporter
│   ├── types.ts                      # Strict TypeScript domain contracts & JSON boundary parser
│   └── flagship.css                  # Winter Atelier visual system styles
├── assets/
│   ├── favicon.svg                   # Campfire Yule Logs brand icon
│   ├── og-preview.png                # Social share card preview image
│   └── icons/                        # Extracted / synthesized project SVG & PNG icons
├── data/
│   ├── tree-data.json                # Bilingual sanitized data (Web + TUI)
│   └── tree-data.example.json        # Starter schema template
├── scripts/scan.py                   # Zero-dependency local Git + AI tool scanner & sanitizer
├── skills/yulelog/SKILL.md           # Reusable Agent Skill for any AI coding tool
├── tui/tree_tui.py                   # Interactive terminal Christmas tree (Python stdlib curses)
├── docs/DESIGN.md                    # Winter Atelier visual system notes
├── .github/
│   ├── workflows/pages.yml           # Vite build + GitHub Pages deployment workflow
│   ├── workflows/ci.yml              # JSON schema, privacy redline, Python, tsc & Vite CI checks
│   └── ISSUE_TEMPLATE/               # Bug report & feature request forms
└── LICENSE                           # MIT License
```

## License

[MIT](./LICENSE)
