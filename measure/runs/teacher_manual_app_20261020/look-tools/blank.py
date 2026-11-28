"""Distance from the body bottom to the page bottom edge, per live page (100 dpi renders). Numbers only."""
import glob
import re

from PIL import Image

C = "/home/daniebo/.cache/tm-look/"
MM = 25.4 / 100.0
res = {}
for f in sorted(glob.glob(C + "live/p100-*.png")):
    n = int(re.search(r"-(\d+)\.png$", f).group(1))
    if n == 1:
        continue
    im = Image.open(f).convert("L")
    w, h = im.size
    m = im.point(lambda v: 255 if v < 200 else 0)
    px = m.load()
    rows = [any(px[x, y] for x in range(w)) for y in range(h)]
    y = h - 1
    while not rows[y]:
        y -= 1
    while rows[y]:
        y -= 1
    while not rows[y]:
        y -= 1
    res[n] = round((h - y) * MM, 1)
top = sorted(res.items(), key=lambda kv: -kv[1])[:16]
print("largest body-bottom distance from page edge (mm):", top)
print("pages with body bottom more than 150 mm from the edge:", sorted(n for n, v in res.items() if v > 150))
print("count of pages more than 120 mm from the edge:", len([1 for n, v in res.items() if v > 120]))
for n in (8, 9, 12, 13, 15, 16, 17, 19, 20, 181, 182):
    print("p%d: %s" % (n, res[n]))
