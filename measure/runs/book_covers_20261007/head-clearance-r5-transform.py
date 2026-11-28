"""Head clearance re-measure (r5), step 4: the front PNGs against the NEW wide pictures, and the 8.3 shift.

A. For each book: the banner-free rebuild of the front (the front half of the wide picture, cut and scaled as
   compose.ts does: x 960..1902, cover scale to 2480 x 3366, PNG 1474 x 2000) against the front PNG, in the area the
   kit frame leaves free. Mean absolute difference at shift 0 and at the best shift (the constant (1,1) of round 4).
   A small difference at the best shift proves that the front PNG was built from the wide picture that was measured.
B. Adventure 8.3 (Forge manifest: the old picture placed at y 21, scale 1): the best vertical shift between the old
   wide picture (git 44cabc67) and the new one, so that the head top can be compared with 548 + shift.
Run with: python3 -I head-clearance-r5-transform.py
Reads assets/ and git objects (read only). Writes only under /home/daniebo/.cache/covers-heads-r5/.
"""
import math
import os
import subprocess

from PIL import Image, ImageChops, ImageFilter, ImageStat

REPO = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-heads-r5"
os.makedirs(OUT + "/nobanner", exist_ok=True)
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
KIT_W, KIT_H, PNG_W, PNG_H = 2480, 3366, 1474, 2000
half = math.floor((1280 * 210 / 285 * 2) / 2)
front_left = math.floor((1920 - half * 2) / 2) + half
frame = Image.open(f"{REPO}/assets/cover-kit/front-frame.png").convert("RGBA")
mask = frame.getchannel("A").resize((PNG_W, PNG_H), Image.LANCZOS).point(lambda v: 255 if v < 2 else 0).filter(ImageFilter.MinFilter(9))
print(f"cut: front crop x={front_left}..{front_left + half - 1}")
print("A. book  free-area mean diff at shift (0,0) | best shift and its diff")
for b in BOOKS:
    wide = Image.open(f"{REPO}/assets/PA-{b}-wide.png").convert("RGB")
    nob = wide.crop((front_left, 0, front_left + half, 1280)).resize((KIT_W, KIT_H), Image.LANCZOS).resize((PNG_W, PNG_H), Image.LANCZOS)
    nob.save(f"{OUT}/nobanner/{b}.png")
    png = Image.open(f"{REPO}/assets/PA-{b}-Front Cover.png").convert("RGB")
    best, d0 = None, None
    for dy in range(-3, 4):
        for dx in range(-2, 3):
            diff = ImageChops.difference(ImageChops.offset(nob, dx, dy), png).convert("L")
            v = ImageStat.Stat(diff, mask=mask).mean[0]
            if (dx, dy) == (0, 0):
                d0 = v
            if best is None or v < best[0]:
                best = (v, dx, dy)
    print(f"   {b:14s} {d0:6.2f} | best (dx={best[1]}, dy={best[2]}) {best[0]:6.2f}")

print("B. Adventure 8.3: vertical shift of the old wide picture inside the new one")
blob = subprocess.check_output(["git", "-C", REPO, "show", "44cabc67:assets/PA-Adventure-8.3-wide.png"])
with open(f"{OUT}/old-8.3-wide.png", "wb") as fh:
    fh.write(blob)
old = Image.open(f"{OUT}/old-8.3-wide.png").convert("RGB")
new = Image.open(f"{REPO}/assets/PA-Adventure-8.3-wide.png").convert("RGB")
res = []
for dy in range(0, 41):
    a = old.crop((1000, 600, 1900, 900))
    c = new.crop((1000, 600 + dy, 1900, 900 + dy))
    res.append((sum(ImageStat.Stat(ImageChops.difference(a, c)).mean) / 3, dy))
res.sort()
print("   best dy (mean diff):", [(dy, round(v, 2)) for v, dy in res[:4]], "; diff at dy=21:", round([v for v, dy in res if dy == 21][0], 2))
