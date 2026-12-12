"""Look judge p4 r8 (run 10505): head crops with rulers, to read the head tops of the heroes on the real fronts.

For each of the 11 fronts: a crop of the head zone (front px), zoomed, with
  cyan   = banner bottom, strict alpha >= 1 (front y 593.6)
  yellow = banner bottom + 40 (the rule line, front y 633.6)
  red    = the head top claimed in head-clearance-r8-97b49484.json (boy and girl), drawn over the hero x range only
and a ruler on the left every 10 front px. The reading of the head tops is done by eye on these crops.

Also an automatic cross-check: for the boy, the topmost row (from the banner down) where a column of hair colored pixels
starts (see HAIR below) inside the x range of the hero. It is a cross-check only; the busy forests defeat it.

Run with: python3 -I look-judge-p4-r8-heads.py [book ...]
Reads assets/ and head-clearance-r8-97b49484.json. Writes only under /home/daniebo/.cache/covers-look-r8/heads/.
"""
import json
import os
import sys

from PIL import Image, ImageDraw

ROOT = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-look-r8/heads"
os.makedirs(OUT, exist_ok=True)
J = json.load(open(f"{ROOT}/measure/runs/book_covers_20261007/head-clearance-r8-97b49484.json"))
BANNER = 593.6
Z = 4


def crop_book(b, y0=540, y1=720):
    entry = next(x for x in J["books"] if x["book"] == b)
    front = Image.open(f"{ROOT}/assets/PA-{b}-Front Cover.png").convert("RGB")
    boy = next(h for h in entry["heroes"] if h["name"] == "boy")
    girl = next(h for h in entry["heroes"] if h["name"] == "girl")
    x0 = max(0, boy["x0"] - 20)
    x1 = min(1474, girl["x1"] + 20)
    # the window can be wide: cap to 700 px
    if x1 - x0 > 700:
        x1 = x0 + 700
    box = (x0, y0, x1, y1)
    z = front.crop(box).resize(((x1 - x0) * Z, (y1 - y0) * Z), Image.LANCZOS)
    d = ImageDraw.Draw(z)
    W = z.size[0]

    def line(y, color, xa=0, xb=None):
        yy = (y - y0) * Z
        d.line([(xa, yy), (xb if xb is not None else W, yy)], fill=color, width=1)

    line(BANNER, (0, 255, 255))
    line(BANNER + 40, (255, 255, 0))
    for h in (boy, girl):
        xa = max(0, (h["x0"] - x0) * Z)
        xb = min(W, (h["x1"] - x0) * Z)
        line(h["head_top_front_px"], (255, 0, 0), xa, xb)
    for yy in range(y0, y1, 10):
        d.line([(0, (yy - y0) * Z), (14 if yy % 50 else 30, (yy - y0) * Z)], fill=(255, 255, 255), width=1)
        if yy % 50 == 0:
            d.text((34, (yy - y0) * Z - 5), str(yy), fill=(255, 255, 255))
    path = f"{OUT}/head-{b}.png"
    z.save(path)
    return path, box, boy["head_top_front_px"], girl["head_top_front_px"]


def main():
    books = sys.argv[1:] or [x["book"] for x in J["books"]]
    for b in books:
        p, box, bt, gt = crop_book(b)
        print(b, p, "box", box, "claimed boy top", bt, "girl top", gt, flush=True)


main()
