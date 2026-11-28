"""Head clearance re-measure (r5), step 1: ruler crops of the NEW wide pictures.

Modes (argv[1]):
  heads  x 1000..1760, y 470..700 at 2x: boy and girl head tops. Lines: every 10 wide px (labelled every 50),
         banner bottom 522.45 (red), rule limit 548.1 (green), Forge target 568 (yellow).
  fox    x 1400..1900, y 880..1110 at 2x: fox ear tip, chin, paws. Lines as above plus the title card top 1065.1
         (orange) and the request limit 1045 (green).
  feet   x 960..1920, y 1090..1280 at 1x: the feet of the heroes and the fox, the spine (x 960) and the trim.
Optional argv[2]: a readings JSON (head-clearance-r5-<short head>.json); with it the measured values are drawn in blue.
Three books on one sheet: /home/daniebo/.cache/covers-heads-r5/grid/<mode>-<n>[-marked].png.

Run with: python3 -I head-clearance-r5-grid.py <mode> [readings.json]
Reads assets/ (read only). Writes only under /home/daniebo/.cache/covers-heads-r5/grid/.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

REPO = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-heads-r5/grid"
os.makedirs(OUT, exist_ok=True)
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
MODES = {
    "heads": ((1000, 470, 1760, 700), 2),
    "fox": ((1400, 880, 1900, 1110), 2),
    "feet": ((960, 1090, 1920, 1280), 1),
}
mode = sys.argv[1]
(X0, Y0, X1, Y1), Z = MODES[mode]
BANNER, LIMIT, TARGET, CARD, FOXMAX = 522.45, 548.1, 568, 1065.1, 1045
font = ImageFont.load_default(size=13)
marks = None
if len(sys.argv) > 2:
    marks = {b["book"]: b for b in json.load(open(sys.argv[2]))["books"]}

tiles = []
for book in BOOKS:
    wide = Image.open(f"{REPO}/assets/PA-{book}-wide.png").convert("RGB")
    crop = wide.crop((X0, Y0, X1, Y1)).resize(((X1 - X0) * Z, (Y1 - Y0) * Z), Image.LANCZOS).convert("RGBA")
    ov = Image.new("RGBA", crop.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    step = 10 if mode != "feet" else 10
    for y in range(Y0 - Y0 % step, Y1 + 1, step):
        py = (y - Y0) * Z
        if y % 50 == 0:
            d.line([(0, py), (crop.width, py)], fill=(255, 0, 255, 150), width=1)
            d.text((2, py + 1), str(y), fill=(255, 255, 0, 255), font=font)
        else:
            d.line([(0, py), (crop.width, py)], fill=(0, 255, 255, 50), width=1)
    for x in range(X0 - X0 % 50 + 50, X1, 50):
        px = (x - X0) * Z
        d.line([(px, 0), (px, crop.height)], fill=(255, 0, 255, 90), width=1)
        d.text((px + 2, crop.height - 16), str(x), fill=(255, 255, 0, 255), font=font)

    def hline(y, col, w=2):
        if Y0 <= y <= Y1:
            d.line([(0, (y - Y0) * Z), (crop.width, (y - Y0) * Z)], fill=col, width=w)

    if mode == "heads":
        hline(BANNER, (255, 0, 0, 255))
        hline(LIMIT, (0, 255, 0, 255))
        hline(TARGET, (255, 220, 0, 255))
    elif mode == "fox":
        hline(CARD, (255, 140, 0, 255))
        hline(FOXMAX, (0, 255, 0, 255))
    else:
        hline(CARD, (255, 140, 0, 255))
        d.line([(0, 0), (0, crop.height)], fill=(255, 0, 0, 255), width=3)  # spine x 960
        d.line([((1902 - X0) * Z, 0), ((1902 - X0) * Z, crop.height)], fill=(255, 0, 0, 255), width=2)  # trim x 1902
    if marks and book in marks:
        for h in marks[book]["heroes"]:
            if mode == "heads" and h["name"] in ("boy", "girl"):
                y = h["head_top_wide_px"]
                xa, xb = h["x0_wide"], h["x1_wide"]
            elif mode == "fox" and h["name"] == "fox":
                y = h["head_top_wide_px"]
                xa, xb = h["x0_wide"], h["x1_wide"]
                for key, col in (("chin_wide_px", (0, 200, 255, 255)), ("paws_bottom_wide_px", (255, 0, 255, 255))):
                    if h.get(key):
                        d.line([((xa - X0) * Z, (h[key] - Y0) * Z), ((xb - X0) * Z, (h[key] - Y0) * Z)], fill=col, width=2)
            else:
                continue
            if Y0 <= y <= Y1:
                d.line([((xa - X0) * Z, (y - Y0) * Z), ((xb - X0) * Z, (y - Y0) * Z)], fill=(0, 110, 255, 255), width=3)
                d.text(((xa - X0) * Z, (y - Y0) * Z - 16), f"{h['name']} {y}", fill=(0, 200, 255, 255), font=font)
    d.text((crop.width - 120, 4), book, fill=(255, 255, 255, 255), font=font)
    tiles.append(Image.alpha_composite(crop, ov).convert("RGB"))

per = 3 if mode != "feet" else 4
n = 0
for i in range(0, len(tiles), per):
    grp = tiles[i:i + per]
    s = Image.new("RGB", (grp[0].width, sum(t.height for t in grp) + 6 * (len(grp) - 1)), (255, 0, 255))
    y = 0
    for t in grp:
        s.paste(t, (0, y))
        y += t.height + 6
    s.save(f"{OUT}/{mode}-{n}{'-marked' if marks else ''}.png")
    n += 1
print("ok", mode, n, "sheets")
