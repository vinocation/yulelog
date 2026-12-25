#!/usr/bin/env python3
"""
Yulelog — Terminal TUI Easter Egg
Zero external dependencies (Python 3 stdlib + curses).

Reads the exact same `data/tree-data.json` as the 3D Web Scene.
Controls:
  ← / → or h / l : Select a gift under the tree
  Enter / Space  : Unwrap selected gift & read its story
  q / Esc        : Quit

Usage:
  python3 tui/tree_tui.py
  python3 tui/tree_tui.py --data data/tree-data.json
  python3 tui/tree_tui.py --static
"""

from __future__ import annotations

import argparse
import curses
import json
import random
import textwrap
import time
from pathlib import Path

TREE_TEMPLATE = [
    "              ★              ",
    "             /^\\             ",
    "            /*o*\\            ",
    "           /o*+*o\\           ",
    "          /^o*^*o^\\          ",
    "         /*+o^*+o*o\\         ",
    "        /o*^*+o*^*+o\\        ",
    "       /^*o+^*o+^*o+^\\       ",
    "      /*o+^*o*+^*o*+^*\\      ",
    "     /o*+^o*+^o*+^o*+^o\\     ",
    "    /^*o+^*o+^*o+^*o+^*o\\    ",
    "            |||||            ",
    "       ═════╩═══╩═════       ",
]


def load_data(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def print_static(data: dict) -> None:
    title = data.get("title", "Yulelog")
    stats = data.get("stats", {})
    gifts = data.get("gifts", [])

    GOLD = "\033[38;5;221m"
    GREEN = "\033[38;5;71m"
    RED = "\033[38;5;167m"
    AMBER = "\033[38;5;215m"
    CREAM = "\033[38;5;230m"
    WOOD = "\033[38;5;130m"
    DIM = "\033[2m"
    RESET = "\033[0m"

    print()
    print(f"  {GOLD}{title}{RESET}")
    print(f"  {DIM}{data.get('date', '2026-12-25')} · {stats.get('totalSessions', 0)} AI Sessions · {len(gifts)} Creations{RESET}\n")

    for line in TREE_TEMPLATE:
        out = []
        for ch in line:
            if ch == "★":
                out.append(f"{GOLD}★{RESET}")
            elif ch == "*":
                out.append(f"{GOLD}•{RESET}")
            elif ch == "o":
                out.append(f"{RED}o{RESET}")
            elif ch == "+":
                out.append(f"{AMBER}+{RESET}")
            elif ch in ("/", "\\", "^"):
                out.append(f"{GREEN}{ch}{RESET}")
            elif ch in ("|", "═", "╩"):
                out.append(f"{WOOD}{ch}{RESET}")
            else:
                out.append(ch)
        print("   " + "".join(out))

    print(f"\n  {GOLD}Gifts under the tree:{RESET}")
    for i, g in enumerate(gifts, 1):
        badge = {"large": "■", "medium": "▣", "small": "▪"}.get(g.get("size", "medium"), "▣")
        print(f"   {RED}{badge}{RESET} {CREAM}{i:2d}. {g.get('name')}{RESET} {DIM}({g.get('date', '')}) — {g.get('tagline', '')}{RESET}")
    print()


def run_tui(stdscr: curses.window, data: dict) -> None:
    curses.curs_set(0)
    stdscr.nodelay(True)
    stdscr.timeout(120)

    if curses.has_colors():
        curses.start_color()
        curses.use_default_colors()
        curses.init_pair(1, curses.COLOR_GREEN, -1)   # Pine
        curses.init_pair(2, curses.COLOR_YELLOW, -1)  # Gold star & lights
        curses.init_pair(3, curses.COLOR_RED, -1)     # Warm red bulbs & gifts
        curses.init_pair(4, curses.COLOR_CYAN, -1)    # Cool sparkle / snow
        curses.init_pair(5, curses.COLOR_WHITE, -1)   # Bright cream text
        curses.init_pair(6, curses.COLOR_MAGENTA, -1) # Coral accent

    gifts = data.get("gifts", [])
    stats = data.get("stats", {})
    title = data.get("title", "Yulelog")
    selected = 0
    unwrapped = False
    tick = 0
    rng = random.Random(2026)

    snow = [(rng.randint(0, 78), rng.randint(0, 16)) for _ in range(28)]

    while True:
        h, w = stdscr.getmaxyx()
        stdscr.erase()

        # Header
        header = f"✦ {title} ✦"
        sub = f"{data.get('date', '2026-12-25')} · {stats.get('totalSessions', 0)} AI Sessions · {len(gifts)} Creations"
        try:
            stdscr.addstr(1, max(0, (w - len(header)) // 2), header[: w - 1], curses.color_pair(2) | curses.A_BOLD)
            stdscr.addstr(2, max(0, (w - len(sub)) // 2), sub[: w - 1], curses.A_DIM)
        except curses.error:
            pass

        # Gentle snow backdrop
        for idx, (sx, sy) in enumerate(snow):
            if 3 <= sy < min(h - 6, 17) and 1 <= sx < w - 1:
                try:
                    stdscr.addch(sy, sx, "·" if idx % 2 == 0 else ".", curses.color_pair(4) | curses.A_DIM)
                except curses.error:
                    pass
            if tick % 2 == 0:
                ny = sy + 1
                if ny >= min(h - 6, 17):
                    ny = 3
                    sx = rng.randint(1, max(2, w - 2))
                snow[idx] = (sx, ny)

        # Draw twinkling Christmas tree
        tree_top = 4
        tree_w = len(TREE_TEMPLATE[0])
        tree_left = max(0, (w - tree_w) // 2)

        for r_idx, line in enumerate(TREE_TEMPLATE):
            y = tree_top + r_idx
            if y >= h - 5:
                break
            for c_idx, ch in enumerate(line):
                x = tree_left + c_idx
                if x >= w - 1 or ch == " ":
                    continue
                attr = curses.color_pair(1)
                draw_ch = ch
                if ch == "★":
                    attr = curses.color_pair(2) | (curses.A_BOLD if tick % 4 != 0 else 0)
                elif ch in ("*", "o", "+"):
                    phase = (r_idx * 7 + c_idx * 3 + tick) % 6
                    if ch == "*":
                        attr = curses.color_pair(2) | (curses.A_BOLD if phase < 3 else curses.A_DIM)
                        draw_ch = "✦" if phase == 0 else "•"
                    elif ch == "o":
                        attr = curses.color_pair(3) | (curses.A_BOLD if phase < 3 else 0)
                    else:
                        attr = curses.color_pair(5 if phase < 2 else 6) | (curses.A_BOLD if phase < 2 else curses.A_DIM)
                        draw_ch = "·" if phase > 3 else "+"
                elif ch in ("|", "═", "╩"):
                    attr = curses.color_pair(2) | curses.A_DIM
                try:
                    stdscr.addstr(y, x, draw_ch, attr)
                except curses.error:
                    pass

        # Draw selectable gifts row beneath the tree
        gift_y = tree_top + len(TREE_TEMPLATE) + 1
        if gifts and gift_y < h - 3:
            total_row_w = len(gifts) * 4 - 1
            start_x = max(2, (w - total_row_w) // 2)
            for idx, g in enumerate(gifts):
                gx = start_x + idx * 4
                if gx + 3 >= w:
                    break
                sym = {"large": "[■]", "medium": "[▣]", "small": "[▪]"}.get(g.get("size", "medium"), "[▣]")
                is_sel = idx == selected
                attr = (curses.color_pair(2) | curses.A_BOLD | curses.A_REVERSE) if is_sel else curses.color_pair(3)
                try:
                    stdscr.addstr(gift_y, gx, sym, attr)
                except curses.error:
                    pass

            # Selected gift preview / unwrapped story card
            g = gifts[selected]
            card_y = gift_y + 2
            if card_y < h - 2:
                if unwrapped:
                    box_w = min(66, w - 6)
                    left = max(2, (w - box_w) // 2)
                    head = f" 🎁 {g.get('name')}  ({g.get('date', '')}) "
                    try:
                        stdscr.addstr(card_y, left, "─" * box_w, curses.color_pair(2) | curses.A_DIM)
                        stdscr.addstr(card_y, left + 2, head[: box_w - 4], curses.color_pair(2) | curses.A_BOLD)
                        row = card_y + 1
                        tagline = g.get("tagline", "")
                        for ln in textwrap.wrap(tagline, box_w - 4)[:2]:
                            if row < h - 2:
                                stdscr.addstr(row, left + 2, ln, curses.color_pair(5) | curses.A_BOLD)
                                row += 1
                        story = g.get("story", "")
                        if story and story != tagline:
                            for ln in textwrap.wrap(story, box_w - 4)[:3]:
                                if row < h - 2:
                                    stdscr.addstr(row, left + 2, ln, curses.color_pair(5))
                                    row += 1
                        tags_str = " · ".join(g.get("tags", []))
                        meta = f"{g.get('commits', 0)} commits  |  {tags_str}" if g.get("commits") else tags_str
                        if row < h - 2 and meta:
                            stdscr.addstr(row, left + 2, meta[: box_w - 4], curses.color_pair(4) | curses.A_DIM)
                    except curses.error:
                        pass
                else:
                    prompt = f"▸ {g.get('name')}  —  Press Enter to unwrap ({selected + 1}/{len(gifts)})"
                    try:
                        stdscr.addstr(card_y, max(0, (w - len(prompt)) // 2), prompt[: w - 1], curses.color_pair(5))
                    except curses.error:
                        pass

        # Footer controls
        footer = "←/→ Select Gift   Enter Unwrap/Close   q Quit"
        try:
            stdscr.addstr(h - 1, max(0, (w - len(footer)) // 2), footer[: w - 1], curses.A_DIM)
        except curses.error:
            pass

        stdscr.refresh()
        tick += 1

        ch = stdscr.getch()
        if ch in (ord("q"), ord("Q"), 27):
            break
        elif ch in (curses.KEY_RIGHT, ord("l"), ord("L")) and gifts:
            selected = (selected + 1) % len(gifts)
        elif ch in (curses.KEY_LEFT, ord("h"), ord("H")) and gifts:
            selected = (selected - 1) % len(gifts)
        elif ch in (10, 13, curses.KEY_ENTER, ord(" ")) and gifts:
            unwrapped = not unwrapped

        time.sleep(0.05)


def main() -> None:
    parser = argparse.ArgumentParser(description="Interactive Terminal Christmas Tree reading tree-data.json")
    default_data = Path(__file__).resolve().parent.parent / "data" / "tree-data.json"
    parser.add_argument("--data", default=str(default_data), help="Path to tree-data.json")
    parser.add_argument("--static", action="store_true", help="Print a single static ANSI frame and exit")
    args = parser.parse_args()

    data = load_data(Path(args.data))
    if args.static:
        print_static(data)
    else:
        curses.wrapper(run_tui, data)


if __name__ == "__main__":
    main()
