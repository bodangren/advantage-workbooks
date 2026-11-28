"""Look judge p4 helper: crops of the face zone under the title banner, and edge-band checks.

Run with: python3 -I look-judge-p4-crops.py
Writes only under /home/daniebo/.cache/covers-look-p4/.
"""
import os

from PIL import Image

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
OUT = "/home/daniebo/.cache/covers-look-p4/crops"
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
os.makedirs(OUT, exist_ok=True)
# face zone: just under the banner (banner bottom is near y=800 of 2000)
box = (300, 700, 1474, 1080)
w, h = box[2] - box[0], box[3] - box[1]
groups = [BOOKS[0:3], BOOKS[3:6], BOOKS[6:9], BOOKS[9:11]]
for gi, g in enumerate(groups):
    sheet = Image.new("RGB", (w, h * len(g)), (255, 255, 255))
    for i, b in enumerate(g):
        im = Image.open(f"{H}/front/PA-{b}-Front Cover.png").convert("RGB").crop(box)
        sheet.paste(im, (0, i * h))
    sheet.save(f"{OUT}/faces-{gi}.png")
print("ok")
