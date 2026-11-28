"""Head clearance re-measure (r5), step 3: the whole fox (head, body, paws) of the NEW wide pictures.

Crop x 1440..1800, y 880..1270 (wide px) at 2x, a line every 10 wide px (labelled every 50), the title card top
1065.1 (orange), the request limit 1045 (green). Three books side by side: /home/daniebo/.cache/covers-heads-r5/foxfull/foxfull-<n>.png.
With a readings JSON as argv[1], the measured ear tip (blue), chin (cyan) and paws bottom (magenta) are drawn.

Run with: python3 -I head-clearance-r5-foxfull.py [readings.json]
Reads assets/ (read only). Writes only under /home/daniebo/.cache/covers-heads-r5/foxfull/.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

REPO = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-heads-r5/foxfull"
os.makedirs(OUT, exist_ok=True)
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
X0, Y0, X1, Y1, Z = 1440, 880, 1800, 1270, 2
CARD, FOXMAX = 1065.1, 1045
font = ImageFont.load_default(size=13)
marks = {}
if len(sys.argv) > 1:
    marks = {b["book"]: next(h for h in b["heroes"] if h["name"] == "fox") for b in json.load(open(sys.argv[1]))["books"]}
tiles = []
for book in BOOKS:
    wide = Image.open(f"{REPO}/assets/PA-{book}-wide.png").convert("RGB")
    crop = wide.crop((X0, Y0, X1, Y1)).resize(((X1 - X0) * Z, (Y1 - Y0) * Z), Image.LANCZOS).convert("RGBA")
    ov = Image.new("RGBA", crop.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for y in range(Y0, Y1 + 1, 10):
        py = (y - Y0) * Z
        if y % 50 == 0:
            d.line([(0, py), (crop.width, py)], fill=(255, 0, 255, 140), width=1)
            d.text((2, py + 1), str(y), fill=(255, 255, 0, 255), font=font)
        else:
            d.line([(0, py), (crop.width, py)], fill=(0, 255, 255, 40), width=1)
    d.line([(0, (CARD - Y0) * Z), (crop.width, (CARD - Y0) * Z)], fill=(255, 140, 0, 255), width=2)
    d.line([(0, (FOXMAX - Y0) * Z), (crop.width, (FOXMAX - Y0) * Z)], fill=(0, 255, 0, 255), width=2)
    if book in marks:
        h = marks[book]
        for key, col in (("head_top_wide_px", (0, 110, 255, 255)), ("chin_wide_px", (0, 230, 255, 255)), ("paws_bottom_wide_px", (255, 0, 255, 255))):
            if h.get(key):
                d.line([((h["x0_wide"] - X0) * Z, (h[key] - Y0) * Z), ((h["x1_wide"] - X0) * Z, (h[key] - Y0) * Z)], fill=col, width=3)
                d.text(((h["x0_wide"] - X0) * Z, (h[key] - Y0) * Z - 15), f"{key.split('_')[0]} {h[key]}", fill=col, font=font)
    d.text((crop.width - 130, 4), book, fill=(255, 255, 255, 255), font=font)
    tiles.append(Image.alpha_composite(crop, ov).convert("RGB"))
n = 0
for i in range(0, len(tiles), 3):
    grp = tiles[i:i + 3]
    s = Image.new("RGB", (sum(t.width for t in grp) + 6 * (len(grp) - 1), grp[0].height), (255, 0, 255))
    x = 0
    for t in grp:
        s.paste(t, (x, 0))
        x += t.width + 6
    s.save(f"{OUT}/foxfull-{n}{'-marked' if marks else ''}.png")
    n += 1
print("ok", n)
