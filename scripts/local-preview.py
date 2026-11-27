#!/usr/bin/env python3
"""
Copy dist/ to dist-local/ with every link rewritten relative.

Astro builds for a web server, so its pages ask for /_astro/… and /work/.
Opened straight off disk there is no server and no site root, so those
all miss and the page arrives unstyled. This makes a second copy whose
links are relative to each page, which opens by double-clicking.

dist/ stays as it is, because that is what gets deployed.

    python3 scripts/local-preview.py && open dist-local/index.html
"""

import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
OUT = ROOT / "dist-local"

# Every page Astro writes as a folder, so /work has to become
# ../work/index.html rather than a link to a directory.
PAGES = {"", "work", "writing", "illustration", "other-work", "contact"}


def rewrite(html: str, depth: int) -> str:
    up = "../" * depth

    def asset(m: re.Match) -> str:
        return f'{m.group(1)}="{up}{m.group(2)}'

    # data-full is the full-size source a gallery shot opens; it is a path
    # like any other, and missing it means the dialog opens on a 404.
    html = re.sub(r'\b(href|src|content|data-full)="/(_astro/|img/|video/|favicon)', asset, html)

    # A link to a place on the home — /#selected-work — is still a link to
    # a page, and off disk that page is a file. Without this it resolves to
    # the root of the drive and the browser lists the filesystem.
    html = re.sub(r'href="/#([^"]+)"', rf'href="{up}index.html#\1"', html)

    def page(m: re.Match) -> str:
        slug = m.group(1).strip("/")
        if slug and slug not in PAGES:
            return m.group(0)
        return f'href="{up}{slug + "/" if slug else ""}index.html"'

    html = re.sub(r'href="(/[a-z-]*/?)"', page, html)
    # Nothing on disk serves these, and a dead link in a preview is noise.
    html = re.sub(r'<link rel="sitemap"[^>]*>', "", html)
    return html


def main() -> int:
    if not DIST.is_dir():
        print("No dist/ — run npm run build first")
        return 1
    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(DIST, OUT)

    count = 0
    for page in OUT.rglob("*.html"):
        depth = len(page.relative_to(OUT).parts) - 1
        page.write_text(rewrite(page.read_text(encoding="utf-8"), depth), encoding="utf-8")
        count += 1

    # The stylesheets ask for their webfonts at /_astro/ too. Those sit in
    # the same folder as the stylesheet, so the path is simply the filename
    # — without this the fonts all miss and the page falls back to a system
    # serif, which reads as the typography having been changed.
    fonts = 0
    for sheet in OUT.rglob("*.css"):
        text = sheet.read_text(encoding="utf-8")
        fixed = re.sub(r"url\(/_astro/", "url(", text)
        if fixed != text:
            sheet.write_text(fixed, encoding="utf-8")
            fonts += len(re.findall(r"url\(/_astro/", text))
    print(f"{fonts} font urls made relative")

    left = sum(
        len(re.findall(r'(?:href|src)="/[^"]*"', p.read_text(encoding="utf-8")))
        for p in OUT.rglob("*.html")
    )
    print(f"dist-local/ — {count} pages, {left} absolute links left")
    print(f"open {OUT / 'index.html'}")
    return 0 if left == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
