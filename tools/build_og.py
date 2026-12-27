#!/usr/bin/env python3
"""Link preview images, 1200 by 630 JPEG, one per page, in assets/img/og/.

    python3 tools/build_og.py            all pages that have no preview yet
    python3 tools/build_og.py novaid     (re)build one page

Uses the page's own hero image. A wide image fills the frame; a tall one sits whole on its own plain
background, or on the site's dark paper.
Needs Pillow (pip install pillow). Assets are cached for a year, so give a changed preview a new page version
only if it matters: LinkedIn keeps its own copy until the link is refreshed in its Post Inspector.
"""
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "img" / "og"
W, H = 1200, 630
PAPER = (22, 22, 22)


def hero(slug):
    if slug == "home":
        return ROOT / "assets/img/portrait.webp"
    page = next((p for p in (ROOT / d / f"{slug}.html" for d in ("work", "workshops")) if p.exists()), None)
    if not page:
        raise SystemExit(f"{slug}: no such page in work/ or workshops/")
    html = page.read_text(encoding="utf-8")
    main = html[html.index("<main"):]
    start = main.find("vc-hero")
    m = re.search(r'src="\.\./(assets/img/[^"?]+)', main[start if start > 0 else 0:])
    if not m:
        raise SystemExit(f"{slug}: no hero image found in the page")
    return ROOT / m.group(1)


def build(slug):
    im = Image.open(hero(slug)).convert("RGBA")
    base = Image.new("RGBA", im.size, PAPER + (255,))
    im = Image.alpha_composite(base, im).convert("RGB")
    ratio = im.width / im.height
    if ratio >= 1.3:
        s = max(W / im.width, H / im.height)
        im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        x, y = (im.width - W) // 2, (im.height - H) // 2
        card = im.crop((x, y, x + W, y + H))
    else:
        s = H / im.height
        im = im.resize((round(im.width * s), H), Image.LANCZOS)
        corners = [im.getpixel((x, y)) for x in (2, im.width - 3) for y in (2, H - 3)]
        plain = all(max(abs(a - b) for a, b in zip(c, corners[0])) < 12 for c in corners)
        card = Image.new("RGB", (W, H), corners[0] if plain else PAPER)
        card.paste(im, ((W - im.width) // 2, 0))
    OUT.mkdir(parents=True, exist_ok=True)
    card.save(OUT / f"{slug}.jpg", quality=84, optimize=True, progressive=True)
    print(f"assets/img/og/{slug}.jpg")


slugs = sys.argv[1:] or [s for s in ["home", *sorted(p.stem for d in ("work", "workshops") for p in (ROOT / d).glob("*.html"))] if not (OUT / f"{s}.jpg").exists()]
for s in slugs:
    build(s)
