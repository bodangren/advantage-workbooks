"""Head clearance job, cross-check on the real front PNGs (assets/PA-<Book>-Front Cover.png, 1474 x 2000).

A. Banner bottom as it shows in the front PNG: the banner-free rebuild of the front (the wide picture cut
   and scaled as compose.ts does, made by head-clearance-transform.py in /home/daniebo/.cache/covers-heads/nobanner/,
   moved by the measured constant (dx=1, dy=1)) is subtracted from the PNG. The lowest row in 700..900 that holds
   at least 30 pixels with a difference above T is the banner bottom in the PNG. Printed for T = 15, 40, 80.
B. The rule against the picture: for Quest 5, Adventure 8.1, Adventure 9.3 (and Adventure 7.2) a side by side of the
   PNG (left, with the banner) and the banner-free rebuild (right) for x 150..800, y 600..900, with
     red   = banner bottom 816.4,   green = banner bottom + 40 (856.4),   blue = measured boy head top,
     cyan  = measured girl head top (when in the crop).
   If the measure is right, the blue line touches the hair top on the right side, and on the left side the hair above
   the banner bottom is hidden.
Run with: python3 -I head-clearance-crosscheck.py head-clearance-<short head>.json
Reads assets/ and the rebuild (read only). Writes only under /home/daniebo/.cache/covers-heads/cross/.
"""
import json
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont

REPO = "/home/daniebo/Desktop/Workbooks"
NOB = "/home/daniebo/.cache/covers-heads/nobanner"
OUT = "/home/daniebo/.cache/covers-heads/cross"
os.makedirs(OUT, exist_ok=True)
data = json.load(open(sys.argv[1]))
font = ImageFont.load_default(size=13)

print("A. banner bottom row in the front PNG (rows 700..900, columns 100..1250, >= 30 px over T)")
print("   book           T=15  T=40  T=80   (kit value 816.4; alpha>=128 value 815.2)")
for b in data["books"]:
    key = b["book"]
    png = Image.open(f"{REPO}/assets/PA-{key}-Front Cover.png").convert("L")
    nob = ImageChops.offset(Image.open(f"{NOB}/{key}.png").convert("L"), 1, 1)
    diff = ImageChops.difference(png, nob).crop((100, 0, 1250, 2000))
    px = diff.load()
    res = []
    for T in (15, 40, 80):
        low = None
        for y in range(900, 699, -1):
            n = sum(1 for x in range(diff.width) if px[x, y] > T)
            if n >= 30:
                low = y
                break
        res.append(low)
    print(f"   {key:14s} {res[0]!s:5} {res[1]!s:5} {res[2]!s:5}")

print("B. side by side crops written to", OUT)
for key in ("Quest-5", "Adventure-8.1", "Adventure-9.3", "Adventure-7.2"):
    b = next(x for x in data["books"] if x["book"] == key)
    png = Image.open(f"{REPO}/assets/PA-{key}-Front Cover.png").convert("RGB")
    nob = Image.open(f"{NOB}/{key}.png").convert("RGB")
    box = (150, 600, 800, 900)
    tiles = []
    for im in (png, nob):
        t = im.crop(box).convert("RGBA")
        ov = Image.new("RGBA", t.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        W = t.width
        d.line([(0, 816.4 - box[1]), (W, 816.4 - box[1])], fill=(255, 0, 0, 255), width=1)
        d.line([(0, 856.4 - box[1]), (W, 856.4 - box[1])], fill=(0, 255, 0, 255), width=1)
        for h in b["heroes"]:
            if h["name"] == "fox":
                continue
            y = h["head_top_front_px"] - box[1]
            if 0 <= y <= box[3] - box[1]:
                col = (0, 110, 255, 255) if h["name"] == "boy" else (0, 255, 255, 255)
                d.line([(0, y), (W, y)], fill=col, width=1)
                d.text((4 if h["name"] == "boy" else 200, y - 15), f"{h['name']} top {h['head_top_front_px']}", fill=col, font=font)
        t = Image.alpha_composite(t, ov).convert("RGB")
        tiles.append(t.resize((t.width * 2, t.height * 2), Image.LANCZOS))
    s = Image.new("RGB", (tiles[0].width * 2 + 8, tiles[0].height), (255, 0, 255))
    s.paste(tiles[0], (0, 0))
    s.paste(tiles[1], (tiles[0].width + 8, 0))
    s.save(f"{OUT}/{key}.png")
    print("  ", f"{OUT}/{key}.png")
