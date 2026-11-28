"""Look judge p4 helper: title band crops, and a numeric seam check between the back and front pages.

Run with: python3 -I look-judge-p4-crops2.py
Writes only under /home/daniebo/.cache/covers-look-p4/.
"""
import os

from PIL import Image, ImageChops, ImageStat

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
OUT = "/home/daniebo/.cache/covers-look-p4/crops"
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
os.makedirs(OUT, exist_ok=True)

# bottom zone: fox, feet, title band (y 1380 to 2000), x 700 to 1474
box = (700, 1380, 1474, 2000)
w, h = box[2] - box[0], box[3] - box[1]
groups = [BOOKS[0:4], BOOKS[4:8], BOOKS[8:11]]
for gi, g in enumerate(groups):
    sheet = Image.new("RGB", (w * 2, h * ((len(g) + 1) // 2)), (255, 255, 255))
    for i, b in enumerate(g):
        im = Image.open(f"{H}/front/PA-{b}-Front Cover.png").convert("RGB").crop(box)
        sheet.paste(im, ((i % 2) * w, (i // 2) * h))
    sheet.save(f"{OUT}/bottom-{gi}.png")

# seam check: abs difference of columns across the join (back last col vs front first col)
# against the typical neighbor-column difference near the edges
Y0, Y1 = 380, 1620  # away from the top overlays and the bottom band


def col(im, x):
    return im.crop((x, Y0, x + 1, Y1))


def diff(a, b):
    return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3


print("book  join_diff  baseline(neighbor column diff, columns 5..30 from each edge)  join/baseline")
for b in BOOKS:
    k = Image.open(f"{H}/back/PA-{b}-Back Cover.png").convert("RGB")
    f = Image.open(f"{H}/front/PA-{b}-Front Cover.png").convert("RGB")
    join = diff(col(k, 1473), col(f, 0))
    kb = sum(diff(col(k, 1473 - c), col(k, 1473 - c - 1)) for c in range(5, 30)) / 25
    fb = sum(diff(col(f, c), col(f, c + 1)) for c in range(5, 30)) / 25
    base = (kb + fb) / 2
    print(f"{b:14s} {join:6.2f}  base={base:6.2f}  ratio={join / base:5.2f}")
