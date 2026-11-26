#!/usr/bin/env python3
"""
Rebuild public/img/work/<case>/*.webp from the originals in _incoming/work.

Same deal as build-grid-images.py, one folder per case: _incoming/work/codex
holds the originals for src/content/work/codex.md, and each image is
composited onto the panel colour its own entry declares — a transparent
screenshot flattened onto the wrong base is the whole difference between a
card that floats on white and one stamped on black.

    python3 scripts/build-work-images.py            # only what changed
    python3 scripts/build-work-images.py --force    # everything
"""

import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / "_incoming" / "work"
OUT = ROOT / "public" / "img" / "work"
CASES = ROOT / "src" / "content" / "work"

MAX_EDGE = 1600
QUALITY = 86
DEFAULT_BG = "#ffffff"


def key(name: str) -> str:
    """Match 'EditCheck_Desktop' to 'editcheck-desktop'."""
    return re.sub(r"[^a-z0-9]", "", name.lower())


def wanted(case: Path) -> dict[str, str]:
    """Every image this case asks for, with the panel it sits on."""
    out: dict[str, str] = {}
    text = case.read_text(encoding="utf-8")
    for block in re.split(r"\n  - ", text):
        m = re.search(rf"src:\s*'/img/work/{case.stem}/([^']+)\.webp'", block)
        if not m:
            continue
        bg = re.search(r"bg:\s*'([^']+)'", block)
        out[m.group(1)] = bg.group(1) if bg else DEFAULT_BG
    return out


def build(folder: Path, stem: str, bg: str, dest_dir: Path, force: bool) -> str:
    sources = {key(p.stem): p for p in folder.glob("*.png")}
    src = sources.get(key(stem))
    if src is None:
        return f"  no original for {folder.name}/{stem}.webp"

    dest = dest_dir / f"{stem}.webp"
    if dest.exists() and not force and dest.stat().st_mtime > src.stat().st_mtime:
        return f"  {folder.name}/{stem}.webp up to date"

    im = Image.open(src).convert("RGBA")
    if im.getchannel("A").getextrema()[0] < 250:
        im = Image.alpha_composite(Image.new("RGBA", im.size, bg), im)
    im = im.convert("RGB")
    im.thumbnail((MAX_EDGE, MAX_EDGE), Image.LANCZOS)
    dest_dir.mkdir(parents=True, exist_ok=True)
    im.save(dest, "WEBP", quality=QUALITY, method=6)

    return f"  {folder.name}/{stem}.webp {im.size[0]}x{im.size[1]} {dest.stat().st_size // 1024}kB"


def main() -> int:
    force = "--force" in sys.argv
    if not SOURCES.is_dir():
        print(f"No originals at {SOURCES}")
        return 1
    print(f"Work images from {SOURCES.relative_to(ROOT)}")
    for case in sorted(CASES.glob("*.md")):
        asked = wanted(case)
        if not asked:
            continue
        folder = SOURCES / case.stem
        if not folder.is_dir():
            print(f"  no folder {folder.relative_to(ROOT)} for {case.name}")
            continue
        for stem, bg in sorted(asked.items()):
            print(build(folder, stem, bg, OUT / case.stem, force))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
