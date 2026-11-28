"""Head clearance job: grid crops of the fox zone of the wide pictures, for reading the fox head tops.

For each wide picture: the crop x 1560..1903, y 680..1080 (wide px) at 2x, with a line every 10 wide px
(cyan) and every 50 (magenta, labelled), the banner bottom (red, if inside), and the title card top
(orange, wide y 1065: kit row 2801 = front 1664.2). Four sheets of 3 books (the last of 2) side by side:
/home/daniebo/.cache/covers-heads/fox/fox-sheet-<n>.png.
With a measurement JSON as argument it also draws the measured fox ear tip (blue).

Run with: python3 -I head-clearance-fox.py [measure.json]
Reads assets/ (read only). Writes only under /home/daniebo/.cache/covers-heads/fox/.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

REPO = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-heads/fox"
os.makedirs(OUT, exist_ok=True)
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
X0, X1, Y0, Y1, Z = 1560, 1903, 680, 1080, 2
CARD_TOP_W = 2801 * 2000 / 3366 / 1.56263
font = ImageFont.load_default(size=13)
marks = {}
if len(sys.argv) > 1:
    for b in json.load(open(sys.argv[1]))["books"]:
        for h in b["heroes"]:
            if h["name"] == "fox":
                marks[b["book"]] = h
tiles = []
for book in BOOKS:
    wide = Image.open(f"{REPO}/assets/PA-{book}-wide.png").convert("RGB")
    crop = wide.crop((X0, Y0, X1, Y1)).resize(((X1 - X0) * Z, (Y1 - Y0) * Z), Image.LANCZOS).convert("RGBA")
    ov = Image.new("RGBA", crop.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for y in range(Y0, Y1 + 1, 10):
        py = (y - Y0) * Z
        if y % 50 == 0:
            d.line([(0, py), (crop.width, py)], fill=(255, 0, 255, 150), width=1)
            d.text((2, py + 1), str(y), fill=(255, 255, 0, 255), font=font)
        else:
            d.line([(0, py), (crop.width, py)], fill=(0, 255, 255, 50), width=1)
    for x in range(X0 - X0 % 50 + 50, X1, 50):
        px = (x - X0) * Z
        d.line([(px, 0), (px, crop.height)], fill=(255, 0, 255, 100), width=1)
        d.text((px + 2, crop.height - 16), str(x), fill=(255, 255, 0, 255), font=font)
    d.line([(0, (CARD_TOP_W - Y0) * Z), (crop.width, (CARD_TOP_W - Y0) * Z)], fill=(255, 140, 0, 255), width=2)
    if book in marks:
        h = marks[book]
        py = (h["head_top_wide_px"] - Y0) * Z
        d.line([((h["x0_wide"] - X0) * Z, py), ((h["x1_wide"] - X0) * Z, py)], fill=(0, 110, 255, 255), width=3)
        d.text(((h["x0_wide"] - X0) * Z, py - 16), f"fox top {h['head_top_wide_px']}", fill=(0, 200, 255, 255), font=font)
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
    s.save(f"{OUT}/fox-sheet-{n}{'-marked' if marks else ''}.png")
    n += 1
print("ok", n)
