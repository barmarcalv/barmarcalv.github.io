#!/usr/bin/env python3
"""
Rebuild public/img/grid/*.webp from the originals in _incoming/grid/.

The originals are what Bárbara exports; this is the one place that turns
them into what the site serves, so the recipe lives in the repo rather
than in whoever ran the conversion last.

Each piece's panel colour comes from the `bg` in its own entry under
src/content/grid/, because a cut-out drawing has to be composited onto
the colour it will sit on — a transparent PNG flattened onto the wrong
base is the difference between a logotype at 12:1 and one at 1.3:1.

    python3 scripts/build-grid-images.py            # only what changed
    python3 scripts/build-grid-images.py --force    # everything
"""

import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCES = ROOT / "_incoming" / "grid"
OUT = ROOT / "public" / "img" / "grid"
ENTRIES = ROOT / "src" / "content" / "grid"

MAX_EDGE = 1200
QUALITY = 86
DEFAULT_BG = "#e9e6e1"

# The mockup is a frame, not a picture: the loop plays through the hole
# its screen fill leaves behind, so that fill is knocked out instead of
# being composited onto anything.
KNOCKOUT = {"mobile-mockup": (0xD9, 0xD9, 0xD9)}


def key(name: str) -> str:
    """Match 'Suggestions_Bottom-sheet' to 'suggestions-bottom-sheet'."""
    return re.sub(r"[^a-z0-9]", "", name.lower())


def wanted() -> dict[str, str]:
    """Every grid image the content asks for, with the panel it sits on."""
    out: dict[str, str] = {}
    for entry in ENTRIES.glob("*.md"):
        text = entry.read_text(encoding="utf-8")
        bg = re.search(r"^bg:\s*'([^']+)'", text, re.M)
        for field in ("src", "frame", "poster"):
            m = re.search(rf"^{field}:\s*'/img/grid/([^']+)\.webp'", text, re.M)
            if m:
                out[m.group(1)] = bg.group(1) if bg else DEFAULT_BG
    return out


def build(stem: str, bg: str, force: bool) -> str:
    sources = {key(p.stem): p for p in SOURCES.glob("*.png")}
    src = sources.get(key(stem))
    if src is None:
        return f"  no original for {stem}.webp"

    dest = OUT / f"{stem}.webp"
    if dest.exists() and not force and dest.stat().st_mtime > src.stat().st_mtime:
        return f"  {stem}.webp up to date"

    im = Image.open(src).convert("RGBA")

    if stem in KNOCKOUT:
        target = KNOCKOUT[stem]
        px = im.load()
        w, h = im.size
        for y in range(h):
            for x in range(w):
                r, g, b, a = px[x, y]
                if a > 0 and abs(r - target[0]) < 8 and abs(g - target[1]) < 8 and abs(b - target[2]) < 8:
                    px[x, y] = (r, g, b, 0)
    elif im.getchannel("A").getextrema()[0] < 250:
        # Transparent artwork is composited onto the panel it will sit on,
        # never onto the black that RGB conversion would otherwise give it.
        im = Image.alpha_composite(Image.new("RGBA", im.size, bg), im)

    if stem in KNOCKOUT:
        im.thumbnail((MAX_EDGE, MAX_EDGE), Image.LANCZOS)
        im.save(dest, "WEBP", quality=QUALITY, method=6, lossless=False, exact=True)
    else:
        im = im.convert("RGB")
        im.thumbnail((MAX_EDGE, MAX_EDGE), Image.LANCZOS)
        im.save(dest, "WEBP", quality=QUALITY, method=6)

    return f"  {stem}.webp {im.size[0]}x{im.size[1]} {dest.stat().st_size // 1024}kB"


def main() -> int:
    force = "--force" in sys.argv
    if not SOURCES.is_dir():
        print(f"No originals at {SOURCES}")
        return 1
    OUT.mkdir(parents=True, exist_ok=True)
    print(f"Grid images from {SOURCES.relative_to(ROOT)}")
    for stem, bg in sorted(wanted().items()):
        print(build(stem, bg, force))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
