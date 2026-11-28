"""Head clearance job, step 3: zoomed grid crops of the wide pictures for reading the head tops.

For each wide picture: the crop x 1000..1800, y 340..700 (wide px) at ZOOM x, with
  - a thin line every 10 wide px (cyan) and a stronger line every 50 (magenta), labelled in wide px;
  - the banner bottom (red, wide y 522.45) and the 40 px limit (green, wide y 548.1);
  - optional marks from a measurement file (blue horizontal tick at each measured head top).

Run with: python3 -I head-clearance-grid.py [measure.json]
Reads assets/ (read only). Writes only under /home/daniebo/.cache/covers-heads/grid/.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

REPO = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-heads/grid"
os.makedirs(OUT, exist_ok=True)
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
X0, X1, Y0, Y1, ZOOM = 1000, 1800, 340, 700, 2
BANNER_W = 522.45
LIMIT_W = 522.45 + 40 / 1.56263
font = ImageFont.load_default(size=13)

marks = {}
if len(sys.argv) > 1:
    d = json.load(open(sys.argv[1]))
    for b in d["books"]:
        marks[b["book"]] = b["heroes"]

for book in BOOKS:
    wide = Image.open(f"{REPO}/assets/PA-{book}-wide.png").convert("RGB")
    crop = wide.crop((X0, Y0, X1, Y1)).resize(((X1 - X0) * ZOOM, (Y1 - Y0) * ZOOM), Image.LANCZOS).convert("RGBA")
    ov = Image.new("RGBA", crop.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for y in range(Y0, Y1 + 1, 10):
        py = (y - Y0) * ZOOM
        if y % 50 == 0:
            d.line([(0, py), (crop.width, py)], fill=(255, 0, 255, 150), width=1)
            d.text((2, py + 1), str(y), fill=(255, 255, 0, 255), font=font)
            d.text((crop.width - 34, py + 1), str(y), fill=(255, 255, 0, 255), font=font)
        else:
            d.line([(0, py), (crop.width, py)], fill=(0, 255, 255, 55), width=1)
    for x in range(X0, X1 + 1, 50):
        px = (x - X0) * ZOOM
        d.line([(px, 0), (px, crop.height)], fill=(255, 0, 255, 110), width=1)
        d.text((px + 2, crop.height - 16), str(x), fill=(255, 255, 0, 255), font=font)
    d.line([(0, (BANNER_W - Y0) * ZOOM), (crop.width, (BANNER_W - Y0) * ZOOM)], fill=(255, 0, 0, 255), width=2)
    d.line([(0, (LIMIT_W - Y0) * ZOOM), (crop.width, (LIMIT_W - Y0) * ZOOM)], fill=(0, 255, 0, 255), width=2)
    for h in marks.get(book, []):
        if h.get("head_top_wide_px") is None:
            continue
        py = (h["head_top_wide_px"] - Y0) * ZOOM
        xa, xb = (h["x0_wide"] - X0) * ZOOM, (h["x1_wide"] - X0) * ZOOM
        d.line([(xa, py), (xb, py)], fill=(0, 120, 255, 255), width=3)
        d.text((xa, py - 16), f'{h["name"]} {h["head_top_wide_px"]}', fill=(0, 200, 255, 255), font=font)
    Image.alpha_composite(crop, ov).convert("RGB").save(f"{OUT}/{book}{'-marked' if marks else ''}.png")
print("ok", len(BOOKS))
