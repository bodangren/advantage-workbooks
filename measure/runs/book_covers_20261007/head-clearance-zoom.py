"""Head clearance job: 4x crops around each measured head top, with a ruler and the measured line.

For each hero of each book in head-clearance-<short head>.json: the wide picture crop
x (top_x - 100 .. top_x + 100), y (top - 50 .. top + 35) at 4x, with
  - a thin line every 5 wide px (cyan, alpha 60) and a line every 10 (magenta, alpha 130), labelled in wide px;
  - the measured head top (blue, thick);
  - the banner bottom (red) and the 40 px limit (green) when they fall in the crop.
Saves each crop to the path in the JSON field `crop`, and one sheet per book (all heroes side by side) as
/home/daniebo/.cache/covers-heads/zoom/sheet-<Book>.png.

Run with: python3 -I head-clearance-zoom.py <head-clearance json> [Book ...]
Reads assets/ (read only). Writes only under /home/daniebo/.cache/covers-heads/zoom/.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

REPO = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-heads/zoom"
os.makedirs(OUT, exist_ok=True)
Z = 4
SY = 2.62990 * 2000 / 3366
BANNER_W = 1374 * 2000 / 3366 / SY
LIMIT_W = BANNER_W + 40 / SY
font = ImageFont.load_default(size=13)
data = json.load(open(sys.argv[1]))
only = set(sys.argv[2:])
for b in data["books"]:
    if only and b["book"] not in only:
        continue
    wide = Image.open(f"{REPO}/assets/PA-{b['book']}-wide.png").convert("RGB")
    tiles = []
    for h in b["heroes"] + b.get("props_info_only", []):
        tx, top = h["head_top_x_wide"], h["head_top_wide_px"]
        x0, x1 = max(0, tx - 100), min(wide.width, tx + 100)
        y0, y1 = top - 50, top + 35
        crop = wide.crop((x0, y0, x1, y1)).resize(((x1 - x0) * Z, (y1 - y0) * Z), Image.LANCZOS).convert("RGBA")
        ov = Image.new("RGBA", crop.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        for y in range(y0 - y0 % 5, y1 + 1, 5):
            py = (y - y0) * Z
            if y % 10 == 0:
                d.line([(0, py), (crop.width, py)], fill=(255, 0, 255, 130), width=1)
                d.text((2, py + 1), str(y), fill=(255, 255, 0, 255), font=font)
            else:
                d.line([(0, py), (crop.width, py)], fill=(0, 255, 255, 60), width=1)
        for name, yy, col in (("banner", BANNER_W, (255, 0, 0, 255)), ("limit", LIMIT_W, (0, 255, 0, 255))):
            if y0 <= yy <= y1:
                d.line([(0, (yy - y0) * Z), (crop.width, (yy - y0) * Z)], fill=col, width=2)
        py = (top - y0) * Z
        d.line([(0, py), (crop.width, py)], fill=(0, 110, 255, 255), width=2)
        d.text((crop.width - 150, py - 16), f"{h['name']} top {top}", fill=(0, 200, 255, 255), font=font)
        img = Image.alpha_composite(crop, ov).convert("RGB")
        os.makedirs(os.path.dirname(h["crop"]), exist_ok=True)
        img.save(h["crop"])
        tiles.append(img)
    w = sum(t.width for t in tiles) + 6 * (len(tiles) - 1)
    hh = max(t.height for t in tiles)
    s = Image.new("RGB", (w, hh), (255, 0, 255))
    x = 0
    for t in tiles:
        s.paste(t, (x, 0))
        x += t.width + 6
    s.save(f"{OUT}/sheet-{b['book']}.png")
print("ok")
