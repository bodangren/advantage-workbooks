"""Footer gap per page, body bottom margin, pixel identity of the two PDFs outside the diff pages, and a grayscale mark check.

Uses the 100 dpi pages of the live PDF and the 50 dpi pages of both PDFs made by render.py.
Prints numbers only.
"""
import glob
import json
import re

from PIL import Image, ImageChops

C = "/home/daniebo/.cache/tm-look/"
MM = 25.4 / 100.0


def page_no(f):
    return int(re.search(r"-(\d+)\.png$", f).group(1))


def ink_rows(im, thr=200):
    """Row flags: True when the row holds a pixel darker than thr."""
    g = im.convert("L")
    w, h = g.size
    mask = g.point(lambda v: 255 if v < thr else 0)
    rows = []
    px = mask.load()
    for y in range(h):
        rows.append(any(px[x, y] for x in range(0, w, 1)))
    return rows


gaps = {}
body_bottom_mm = {}
for f in sorted(glob.glob(C + "live/p100-*.png")):
    n = page_no(f)
    if n == 1:
        continue
    im = Image.open(f)
    h = im.size[1]
    rows = ink_rows(im)
    # footer = last ink band (the ink rows at the bottom); find its first row
    y = h - 1
    while y > 0 and not rows[y]:
        y -= 1
    foot_bottom = y
    while y > 0 and rows[y]:
        y -= 1
    foot_top = y + 1
    # body bottom = last ink row above the footer band
    while y > 0 and not rows[y]:
        y -= 1
    body_bottom = y
    gaps[n] = round((foot_top - body_bottom) * MM, 1)
    body_bottom_mm[n] = round((h - body_bottom) * MM, 1)
vals = sorted(gaps.items(), key=lambda kv: kv[1])
print("footer gap mm (body bottom to footer top): min/median/max:", vals[0], vals[len(vals) // 2], vals[-1])
print("pages with gap < 4 mm:", [(n, g) for n, g in vals if g < 4.0])
print("pages with gap < 6 mm:", len([1 for n, g in vals if g < 6.0]))
mb = sorted(body_bottom_mm.items(), key=lambda kv: kv[1])
print("body bottom margin from page edge mm: min", mb[0], "max", mb[-1])
print("pages whose body ink is closer than 25 mm to the bottom edge:", len([1 for n, v in mb if v < 25.0]))

# pixel identity of live vs after at 50 dpi outside the diff pages
diff_pages = [4, 5, 6, 7, 8, 12, 13]
same, differ = [], []
for f in sorted(glob.glob(C + "live/s50-*.png")):
    n = page_no(f)
    g = f.replace("/live/", "/after/")
    a, b = Image.open(f).convert("L"), Image.open(g).convert("L")
    bb = ImageChops.difference(a, b).getbbox()
    (same if bb is None else differ).append(n)
print("50 dpi pixel-identical pages:", len(same), "differing pages:", differ)

# grayscale mark visibility on pages 4 and 8 (live): luminance of mark circles is not tested; save gray crops for the eye
for n in (4, 7, 11):
    im = Image.open(C + "live/p100-%03d.png" % n).convert("L")
    im.save(C + "gray-live-p%03d.png" % n)
print("gray pages saved")
