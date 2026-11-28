"""Head clearance job, step 2: check the compose transform against the real front PNGs.

compose.ts (cutWide + placeArt) cuts the front half of the wide picture (943 x 1280 px at x 960),
scales it to the kit page 2480 x 3366 (cover, centered), and the front PNG is the page at
1474 x 2000 px. This script rebuilds that picture WITHOUT the banner from each wide picture and
compares it with the front PNG where the kit frame is transparent:
  - the mean absolute difference (RGB) in the free area;
  - the best vertical and horizontal shift in px of the 1474 x 2000 PNG (expected 0).

It also prints the banner bottom (kit px, front px, wide px) and the bottom contour of the banner
for the head x ranges.

Run with: python3 -I head-clearance-transform.py
Reads assets/ (read only). Writes only under /home/daniebo/.cache/covers-heads/.
"""
import math
import os

from PIL import Image, ImageChops, ImageFilter, ImageStat

REPO = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-heads"
os.makedirs(OUT + "/nobanner", exist_ok=True)
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
PAGE_RATIO = 210 / 285
KIT_W, KIT_H = 2480, 3366
PNG_W, PNG_H = 1474, 2000

# 1. the cut, as in compose.ts
WW, WH = 1920, 1280
half = math.floor((WH * PAGE_RATIO * 2) / 2)
left = math.floor((WW - half * 2) / 2)
front_left = left + half
print(f"cut: half={half} left={left} front crop x={front_left}..{front_left + half - 1}, y=0..{WH - 1}")
scale_kit = max(KIT_W / half, KIT_H / WH)
print(f"cover scale wide->kit = {scale_kit:.5f} (width {KIT_W / half:.5f}, height {KIT_H / WH:.5f}); excess height {WH * scale_kit - KIT_H:.2f} kit px, cropped at the center")
sy = scale_kit * PNG_H / KIT_H
sx = scale_kit * PNG_W / KIT_W
print(f"front px (1474 x 2000) = wide px x {sy:.5f} (y) ; (wide x - {front_left}) x {sx:.5f} (x)")

# 2. the banner from the kit
frame = Image.open(f"{REPO}/assets/cover-kit/front-frame.png").convert("RGBA")
alpha = frame.getchannel("A")
ap = alpha.load()
# the banner run: rows 338 to 1374 (from head-clearance-frame.py); the bottom contour per kit column
bottom = {}
for x in range(0, KIT_W):
    last = None
    for y in range(1374, 1100, -1):
        if ap[x, y] >= 1:
            last = y
            break
    bottom[x] = last
lowest_any = max(v for v in bottom.values() if v)
print(f"banner bottom (alpha>=1, kit px) = {lowest_any}; front px = {lowest_any * PNG_H / KIT_H:.2f}; wide px = {lowest_any * PNG_H / KIT_H / sy:.2f}")
lo128 = 0
for y in range(1374, 1100, -1):
    if any(ap[x, y] >= 128 for x in range(0, KIT_W, 2)):
        lo128 = y
        break
print(f"banner bottom (alpha>=128, kit px) = {lo128}; front px = {lo128 * PNG_H / KIT_H:.2f}; wide px = {lo128 * PNG_H / KIT_H / sy:.2f}")


def contour(x0f, x1f):
    """Banner bottom row (front px) over the front x range [x0f, x1f]: the largest, and the value at the ends."""
    xs = range(int(x0f * KIT_W / PNG_W), int(x1f * KIT_W / PNG_W))
    vals = [bottom[x] for x in xs if bottom.get(x)]
    return (max(vals) * PNG_H / KIT_H, min(vals) * PNG_H / KIT_H) if vals else (None, None)


print("banner bottom contour in front px at some x ranges (max, min):")
for r in ((0, 300), (300, 600), (600, 900), (900, 1200), (1200, 1474)):
    print("  x", r, contour(*r))

# 3. the front without the banner, from each wide picture, against the front PNG
mask_src = alpha.resize((PNG_W, PNG_H), Image.LANCZOS).point(lambda v: 255 if v < 2 else 0)
mask_src = mask_src.filter(ImageFilter.MinFilter(9))  # erode: stay clear of the banner, the glow, and the text
print("book  mean_abs_diff_in_free_area  best_shift(dx,dy)  diff_at_best  diff_at_0")
for b in BOOKS:
    wide = Image.open(f"{REPO}/assets/PA-{b}-wide.png").convert("RGB")
    assert wide.size == (WW, WH)
    art = wide.crop((front_left, 0, front_left + half, WH)).resize((KIT_W, KIT_H), Image.LANCZOS)
    nob = art.resize((PNG_W, PNG_H), Image.LANCZOS)
    nob.save(f"{OUT}/nobanner/{b}.png")
    png = Image.open(f"{REPO}/assets/PA-{b}-Front Cover.png").convert("RGB")
    best = None
    d0 = None
    for dy in range(-3, 4):
        for dx in range(-2, 3):
            sh = ImageChops.offset(nob, dx, dy)
            diff = ImageChops.difference(sh, png).convert("L")
            val = ImageStat.Stat(diff, mask=mask_src).mean[0]
            if (dx, dy) == (0, 0):
                d0 = val
            if best is None or val < best[0]:
                best = (val, dx, dy)
    print(f"{b:14s} {d0:6.2f}  best (dx={best[1]}, dy={best[2]})  {best[0]:6.2f}  {d0:6.2f}")
