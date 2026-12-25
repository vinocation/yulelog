#!/usr/bin/env python3
"""
Yulelog — Local Activity Scanner & Sanitizer
Zero external dependencies (Python 3 stdlib only).

Scans your local Git repositories and AI coding tool histories
(Claude Code, Codex, OpenCode, Cindy) to generate a privacy-safe
`tree-data.json` for both the 3D Web Scene and the Terminal TUI.

Usage:
  python3 scripts/scan.py --owner "yourname" --dev-dir ~/Dev --year 2026 --output data/my-tree.json
"""

from __future__ import annotations

import argparse
import datetime
import json
import os
import re
import shutil
import sqlite3
import subprocess
from collections import Counter
from pathlib import Path

WRAP_PALETTE = [
    ("#9b2c2c", "#e9c46a"),
    ("#264653", "#f4d58d"),
    ("#e8dfd1", "#8c2f39"),
    ("#2d5a43", "#e9c46a"),
    ("#b5653d", "#f7ebd9"),
    ("#4a4e69", "#f2cc8f"),
    ("#c98a3e", "#2a2420"),
    ("#1d3557", "#a8dadc"),
    ("#7f4f24", "#f4d58d"),
    ("#52796f", "#f6e7cb"),
]

TOOL_COLORS = {
    "Cindy": "#E2BC6B",
    "Codex": "#7CC4B8",
    "OpenCode": "#D97D54",
    "Claude Code": "#B993D6",
}

IP_RE = re.compile(r"\b(?:\d{1,3}\.){3}\d{1,3}\b")
EMAIL_RE = re.compile(r"\b[\w.+-]+@[\w-]+\.[\w.-]+\b")
PATH_RE = re.compile(r"(?:/Users/[^/\s]+|/home/[^/\s]+|[A-Za-z]:\\Users\\[^\\\s]+)")


def sanitize_text(text: str) -> str:
    """Strip private IPs, emails, local home paths, and excessive whitespace."""
    if not text:
        return ""
    cleaned = IP_RE.sub("[redacted-ip]", text)
    cleaned = EMAIL_RE.sub("[redacted-email]", cleaned)
    cleaned = PATH_RE.sub("~", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    return cleaned


def normalize_public_url(remote_url: str) -> str:
    """Convert git remote into a clean public GitHub HTTPS URL if applicable."""
    if not remote_url:
        return ""
    remote_url = remote_url.strip()
    if remote_url.startswith("git@github.com:"):
        path = remote_url.split("git@github.com:", 1)[1]
        if path.endswith(".git"):
            path = path[:-4]
        return f"https://github.com/{path}"
    if remote_url.startswith("https://github.com/"):
        return remote_url[:-4] if remote_url.endswith(".git") else remote_url
    return ""


def detect_tags(repo_path: Path) -> list[str]:
    tags: list[str] = []
    markers = [
        ("Cargo.toml", "Rust"),
        ("Package.swift", "Swift"),
        ("go.mod", "Go"),
        ("pyproject.toml", "Python"),
        ("requirements.txt", "Python"),
        ("bun.lock", "Bun"),
        ("bun.lockb", "Bun"),
        ("next.config.mjs", "Next.js"),
        ("next.config.ts", "Next.js"),
        ("next.config.js", "Next.js"),
        ("tsconfig.json", "TypeScript"),
        ("package.json", "JavaScript"),
    ]
    for filename, tag in markers:
        if (repo_path / filename).exists() and tag not in tags:
            if tag == "JavaScript" and "TypeScript" in tags:
                continue
            tags.append(tag)
        if len(tags) >= 4:
            break
    return tags or ["Project"]


def extract_readme_summary(repo_path: Path) -> tuple[str, str]:
    """Return (title, tagline) from README.md without leaking sensitive info."""
    for name in ("README.md", "readme.md", "README.MD"):
        p = repo_path / name
        if not p.exists():
            continue
        lines = p.read_text(errors="ignore").splitlines()
        title = ""
        tagline = ""
        for raw in lines[:40]:
            line = raw.strip()
            if not line or line.startswith("<") or line.startswith("![") or line.startswith("[![") or line.startswith("---"):
                continue
            if line.startswith("# ") and not title:
                title = sanitize_text(line.lstrip("# ").strip())
                continue
            if not line.startswith("#") and not line.startswith("```"):
                plain = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", line)
                plain = plain.lstrip("> -*").replace("**", "").replace("`", "").strip()
                if len(plain) >= 8:
                    tagline = sanitize_text(plain)[:140]
                    break
        return title, tagline
    return "", ""


def find_and_extract_icon(repo_path: Path, gift_id: str, icons_dir: Path | None) -> str:
    """Locate a project's best icon/logo file and optionally copy it into assets/icons/."""
    if not icons_dir:
        return ""
    skip = {"node_modules", ".git", "target", ".next", "dist", "build", ".build", ".venv"}
    preferred_names = ("app-icon", "appicon", "icon", "mark", "logo", "favicon")
    candidates: list[tuple[int, Path]] = []
    for f in repo_path.rglob("*"):
        if any(part in skip for part in f.parts):
            continue
        if not f.is_file() or f.suffix.lower() not in (".svg", ".png"):
            continue
        nl = f.name.lower()
        for rank, key in enumerate(preferred_names):
            if key in nl:
                # Prefer svg or clean smaller png
                bonus = 0 if f.suffix.lower() == ".svg" else 1
                candidates.append((rank * 2 + bonus, f))
                break
    if not candidates:
        return ""
    candidates.sort(key=lambda x: x[0])
    best = candidates[0][1]
    icons_dir.mkdir(parents=True, exist_ok=True)
    dest = icons_dir / f"{gift_id}{best.suffix.lower()}"
    shutil.copy2(best, dest)
    return f"./assets/icons/{dest.name}"


def scan_dev_repos(dev_dir: Path, year: int, max_gifts: int, icons_dir: Path | None = None) -> tuple[list[dict], int]:
    if not dev_dir.exists():
        return [], 0

    candidates = []
    total_commits = 0
    since = f"{year}-01-01"
    until = f"{year}-12-31 23:59:59"

    for entry in sorted(dev_dir.iterdir()):
        if not entry.is_dir() or entry.name.startswith("."):
            continue
        if not (entry / ".git").exists():
            continue
        try:
            dates = subprocess.check_output(
                [
                    "git", "-C", str(entry), "log",
                    f"--since={since}", f"--until={until}",
                    "--format=%ad", "--date=short",
                ],
                stderr=subprocess.DEVNULL,
            ).decode().splitlines()
        except Exception:
            continue

        if not dates:
            continue

        commits = len(dates)
        # Skip massive mirrored/forked histories (>500 commits in a single year unless user edits manually)
        if commits > 500:
            continue

        total_commits += commits
        first_m = dates[-1][:7]
        last_m = dates[0][:7]
        date_label = first_m if first_m == last_m else f"{first_m} ~ {last_m[5:]}"

        remote = ""
        try:
            remote = subprocess.check_output(
                ["git", "-C", str(entry), "remote", "get-url", "origin"],
                stderr=subprocess.DEVNULL,
            ).decode().strip()
        except Exception:
            pass

        readme_title, tagline = extract_readme_summary(entry)
        name = readme_title[:36] if readme_title else entry.name
        if not tagline:
            tagline = f"Built in {date_label} ({commits} commits)"

        candidates.append({
            "id": re.sub(r"[^a-z0-9_-]", "-", entry.name.lower()),
            "path": entry,
            "name": name,
            "tagline": tagline,
            "story": tagline,
            "commits": commits,
            "date": date_label,
            "tags": detect_tags(entry),
            "url": normalize_public_url(remote),
            "last_date": dates[0],
        })

    # Rank by recency + commit volume
    candidates.sort(key=lambda c: (c["commits"], c["last_date"]), reverse=True)
    selected = candidates[:max_gifts]

    gifts = []
    for idx, item in enumerate(selected):
        if idx < max(2, len(selected) // 3):
            size = "large"
        elif idx < max(5, (len(selected) * 3) // 4):
            size = "medium"
        else:
            size = "small"

        wrap, ribbon = WRAP_PALETTE[idx % len(WRAP_PALETTE)]
        icon_rel = find_and_extract_icon(item["path"], item["id"], icons_dir)
        entry_obj = {
            "id": item["id"],
            "name": item["name"],
            "tagline": item["tagline"],
            "story": item["story"],
            "size": size,
            "date": item["date"],
            "commits": item["commits"],
            "tags": item["tags"],
            "url": item["url"],
            "wrapColor": wrap,
            "ribbonColor": ribbon,
        }
        if icon_rel:
            entry_obj["icon"] = icon_rel
        gifts.append(entry_obj)

    return gifts, total_commits


def scan_ai_tools(year: int) -> tuple[list[dict], Counter, int]:
    home = Path.home()
    prefix = f"{year}-"
    monthly: Counter = Counter()
    late_night = 0
    tools: list[dict] = []

    # 1. Claude Code (~/.claude/projects)
    claude_dir = home / ".claude" / "projects"
    if claude_dir.exists():
        cnt = 0
        for f in claude_dir.rglob("*.jsonl"):
            dt = datetime.datetime.fromtimestamp(f.stat().st_mtime)
            if dt.year == year:
                cnt += 1
                monthly[dt.strftime("%Y-%m")] += 1
                if dt.hour in (23, 0, 1, 2, 3, 4):
                    late_night += 1
        if cnt:
            tools.append({"name": "Claude Code", "sessions": cnt, "color": TOOL_COLORS["Claude Code"]})

    # 2. Codex (~/.codex/session_index.jsonl)
    codex_idx = home / ".codex" / "session_index.jsonl"
    if codex_idx.exists():
        cnt = 0
        for line in codex_idx.read_text(errors="ignore").splitlines():
            if not line.strip():
                continue
            try:
                obj = json.loads(line)
                ts = obj.get("updated_at") or obj.get("created_at") or ""
                if ts.startswith(prefix):
                    cnt += 1
                    monthly[ts[:7]] += 1
            except Exception:
                pass
        if cnt:
            tools.append({"name": "Codex", "sessions": cnt, "color": TOOL_COLORS["Codex"]})

    # 3. OpenCode (~/.local/share/opencode/opencode.db)
    oc_db = home / ".local" / "share" / "opencode" / "opencode.db"
    if oc_db.exists():
        try:
            conn = sqlite3.connect(f"file:{oc_db}?mode=ro", uri=True)
            cur = conn.cursor()
            cols = [r[1] for r in cur.execute("PRAGMA table_info(session_v2)").fetchall()]
            ts_col = next((c for c in ("created_at", "time_created", "updated_at") if c in cols), None)
            cnt = 0
            if ts_col:
                for (val,) in cur.execute(f"SELECT {ts_col} FROM session_v2").fetchall():
                    dt = None
                    if isinstance(val, (int, float)):
                        dt = datetime.datetime.fromtimestamp(val / 1000.0 if val > 1e12 else val)
                    elif isinstance(val, str) and val.startswith(prefix):
                        cnt += 1
                        monthly[val[:7]] += 1
                        continue
                    if dt and dt.year == year:
                        cnt += 1
                        monthly[dt.strftime("%Y-%m")] += 1
                        if dt.hour in (23, 0, 1, 2, 3, 4):
                            late_night += 1
            conn.close()
            if cnt:
                tools.append({"name": "OpenCode", "sessions": cnt, "color": TOOL_COLORS["OpenCode"]})
        except Exception:
            pass

    # 4. Cindy dialogues (macOS)
    cindy_root = home / "Library" / "Application Support" / "CindyGlobal" / "owners"
    if cindy_root.exists():
        cnt = 0
        for owner_dir in cindy_root.iterdir():
            dlg_dir = owner_dir / "dialogues"
            if not dlg_dir.exists():
                continue
            for day_dir in dlg_dir.iterdir():
                if day_dir.is_dir() and day_dir.name.startswith(prefix):
                    for sess in day_dir.iterdir():
                        if sess.is_dir():
                            cnt += 1
                            monthly[day_dir.name[:7]] += 1
                            dt = datetime.datetime.fromtimestamp(sess.stat().st_mtime)
                            if dt.hour in (23, 0, 1, 2, 3, 4):
                                late_night += 1
        if cnt:
            tools.append({"name": "Cindy", "sessions": cnt, "color": TOOL_COLORS["Cindy"]})

    tools.sort(key=lambda t: t["sessions"], reverse=True)
    return tools, monthly, late_night


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate sanitized tree-data.json from local AI & Git activity.")
    parser.add_argument("--owner", default=os.getenv("USER", "developer"), help="Display name on the tree")
    parser.add_argument("--dev-dir", default=str(Path.home() / "Dev"), help="Directory containing your Git projects")
    parser.add_argument("--year", type=int, default=datetime.date.today().year, help="Target year to scan")
    parser.add_argument("--max-gifts", type=int, default=10, help="Maximum gift boxes under the tree (default: 10)")
    parser.add_argument("--output", default="data/tree-data.json", help="Output JSON path")
    parser.add_argument("--extract-icons", action="store_true", help="Discover and copy project icons into assets/icons/")
    parser.add_argument("--dry-run", action="store_true", help="Print JSON to stdout without writing a file")
    args = parser.parse_args()

    out_path = Path(args.output)
    icons_dir = (out_path.parent.parent / "assets" / "icons") if (args.extract_icons and not args.dry_run) else None

    tools, monthly, late_night = scan_ai_tools(args.year)
    gifts, total_commits = scan_dev_repos(Path(args.dev_dir).expanduser(), args.year, args.max_gifts, icons_dir=icons_dir)

    total_sessions = sum(t["sessions"] for t in tools)
    payload = {
        "schemaVersion": "1.0",
        "title": f"{args.owner}'s {args.year} Yulelog",
        "owner": args.owner,
        "year": args.year,
        "date": f"{args.year}-12-25",
        "subtitle": f"{total_sessions} conversations, {len(gifts)} creations, one warm winter night.",
        "stats": {
            "totalSessions": total_sessions,
            "activeMonths": len(monthly),
            "lateNightSessions": late_night,
            "totalCommits": total_commits,
            "tools": tools,
            "monthly": [{"month": m, "sessions": monthly[m]} for m in sorted(monthly)],
        },
        "gifts": gifts,
    }

    text = json.dumps(payload, indent=2, ensure_ascii=False)
    if args.dry_run:
        print(text)
        return

    out_path = Path(args.output)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(text + "\n", encoding="utf-8")
    print(f"Wrote {out_path} ({total_sessions} AI sessions across {len(tools)} tools, {len(gifts)} gifts).")
    print("Tip: Review and customize the story/tagline of each gift before sharing publicly!")


if __name__ == "__main__":
    main()
