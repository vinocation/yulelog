# Yulelog

Turn your year of AI logs and shipped creations into a living, optical-starburst **3D Christmas tree** — with **each project's real icon rendered onto an interactive gift cube beneath the tree**, a 10-project Gift Dock, bilingual (`中文 / EN`) switching, 4 cohesive luxury pine themes with live theme-synced tab favicon, progressive milestone effects (`Snow → Lights → Halo → Fireworks`), social-ready poster export (`3:4` & `9:16` with real project icon medals for X, Xiaohongshu, Douyin, Instagram & Threads), and a matching terminal TUI.

**Yulelog**（Yule Log 圣诞原木 × AI Logs）—— 把你这一年的 AI 对话轨迹与实际产物，点亮成一棵 **58,000 颗锐利羽状松针与十字星芒的 3D 圣诞树**：支持中英双语切换、4 套全界面联动主题与随主题变色浏览器图标、每个项目的真实图标 Gift 方块与 Gift Dock 快速定位、5 档里程碑特效、适配小红书 / X / Instagram / Threads（3:4）与抖音（9:16）的带真实项目图标勋章海报导出，以及终端 TUI。

---

## Let Your AI Build Yours (Agent Skill / 1-Click Prompt)

### Option 1 — Copy & Paste to Your AI (Claude Code, Codex, OpenCode, Cursor, Cindy)

```text
Clone https://github.com/vinocation/yulelog and follow skills/yulelog/SKILL.md:
1. Scan my local projects & AI CLI histories for 2026 using scripts/scan.py --extract-icons.
2. Synthesize clean SVG emblems for any project without an icon.
3. Strip all private IPs, emails, and local paths, show me the sanitized gift list for approval.
4. Write data/tree-data.json and start a local preview server so I can explore my tree & save my poster.
```

### Option 2 — Install as a Standard Agent Skill

```bash
cp -r skills/yulelog ~/.agents/skills/
# Then simply tell your AI: "Build my 2026 Yulelog tree"
```

### Option 3 — Direct Zero-Dependency CLI

```bash
python3 scripts/scan.py \
  --owner "yourname" \
  --dev-dir ~/Dev \
  --year 2026 \
  --extract-icons \
  --output data/tree-data.json

python3 -m http.server 8080
# Open http://localhost:8080
```

---

## Features & Terminal TUI

- **Flagship Living Pine Tree (`index.html`)**:
  - **58,000-needle 3D WebGL pine** with 1.2s spiral opening ignition ritual & 4-point cinema starburst glints
  - **Bilingual (`中 / EN`) UI & Data** with CJK serif typography (`Noto Serif SC`) while keeping copied Prompt & Skill commands in universal English
  - **4 Cohesive Themes + Dynamic Favicon**: `Rose Quartz`, `Ice Galaxy`, `Twin Gold`, `Emerald Fir`
  - **Interactive Gift Cubes + Gift Dock**: hover or click cubes/icons to smoothly rotate the tree, unwrap lids, and read project stories (`← / →` keyboard navigation)
  - **Social Poster Export**: `3:4` (`1200×1600`, Xiaohongshu / IG / Threads / X) and `9:16` (`1080×1920`, Douyin / Stories) PNGs featuring all project icon medals
- **Terminal TUI Easter Egg**:
  ```bash
  python3 tui/tree_tui.py
  ```

## Project Structure

```text
yulelog/
├── index.html                        # Flagship Living Pine Tree showcase
├── src/
│   ├── flagship.js / flagship.css    # 58k pine shader, i18n, Gift Dock, social poster export
│   └── shared.js                     # Data loader, bilingual persona, Web Audio music box
├── assets/
│   ├── favicon.svg                   # Starburst Pine brand & tab icon
│   └── icons/                        # Extracted / synthesized project icons
├── data/
│   ├── tree-data.json                # Bilingual sanitized data (Web + TUI)
│   └── tree-data.example.json
├── scripts/scan.py                   # Zero-dependency local scanner + icon extractor
├── skills/yulelog/SKILL.md           # Reusable Agent Skill for any AI coding tool
├── tui/tree_tui.py                   # Interactive terminal Christmas tree
└── docs/DESIGN.md                    # Winter Atelier visual system notes
```

## License

MIT
