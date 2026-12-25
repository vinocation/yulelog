<p align="center">
  <img src="./assets/favicon.svg" width="72" height="72" alt="Yulelog" />
</p>

<h1 align="center">Yulelog</h1>

<p align="center">
  Turn your year of AI logs and shipped creations into a living 3D Christmas tree.<br />
  把你这一年的 AI 对话与代码作品，点亮成一棵可交互的 3D 圣诞树与树下礼盒。
</p>

<p align="center">
  <a href="https://vinocation.github.io/yulelog/"><strong>Live Demo ↗</strong></a>
</p>

---

## About

**Yulelog** (*Yule Log · Your Log*) scans your local AI histories and Git projects 100% offline, strips private info, and turns your year of creations into an interactive 3D Christmas tree with project icon gift cubes, 4 themes, visual effects, music-box BGM, and a terminal TUI.

100% 本地扫描你这一年的 AI 对话记录与代码作品，自动脱敏隐私信息，生成专属 3D 圣诞树、树下图标礼盒与终端 TUI 彩蛋。

## Usage

### 1. Copy Prompt to Your AI

Send this to Claude Code, Codex, OpenCode, Cursor, or Cindy:

```text
Clone https://github.com/vinocation/yulelog and follow skills/yulelog/SKILL.md:
1. Scan my local projects & 2026 AI histories (Claude Code, Codex, OpenCode, Cindy) via scripts/scan.py --extract-icons.
2. Extract each project's real icon into assets/icons/ (or draw clean minimal SVG emblems if missing).
3. Strip private IPs, emails & paths, show me the gift list to approve, then run npm install && npm run dev to launch my 3D Yulelog tree.
```

### 2. Install as Agent Skill

```bash
git clone https://github.com/vinocation/yulelog.git
cp -r yulelog/skills/yulelog ~/.agents/skills/
# Then tell your AI: "Build my 2026 Yulelog tree"
```

### 3. Run Locally

```bash
# Scan local repos & AI histories (Python 3 stdlib, zero dependencies)
python3 scripts/scan.py --owner "yourname" --dev-dir ~/Dev --year 2026 --extract-icons --output data/tree-data.json

# Start 3D web tree
npm install && npm run dev

# Optional: terminal TUI
python3 tui/tree_tui.py
```

## License

[MIT](./LICENSE)
