"""Head clearance re-measure (r5), step 5: look crops of the real fronts and backs, and a blur measure.

1. foxfront-<n>.png: the fox zone of each FRONT PNG (front x 700..1474, y 1380..1700, 1:1), three books on a sheet.
2. sideband-front-right.png / sideband-back-left.png: the outer 374 px band of the 11 fronts (right edge) and of the 11 backs (left
   edge), full height at 0.5, side by side. The 9 rebuilt books carry the side extension of the Forge headroom picture there.
3. top-front.png: the top 560 px of the 11 fronts at 0.5 (the sky extension, behind the level bar and the PA logo).
4. A blur measure: the mean edge energy (PIL FIND_EDGES on the grey picture) in the outer band (the last 100 px at the trim) against
   the picture next to it (the 100 px left of the seam), in rows 900..1600. A ratio far below 1 means a smeared band. The seam column
   is taken from the Forge manifest (oldPicturePlacedAt) and checked against the column profile of the edge energy.

Run with: python3 -I head-clearance-r5-look.py
Reads the handoff folder (front, back PNGs) and the Forge manifest. Writes only under /home/daniebo/.cache/covers-heads-r5/look/.
"""
import json
import os

from PIL import Image, ImageDraw, ImageFilter, ImageStat

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
MAN = "/home/daniebo/Desktop/handoff/levels-5-9-cover-art-headroom-2026-11-28/results/manifest.json"
OUT = "/home/daniebo/.cache/covers-heads-r5/look"
os.makedirs(OUT, exist_ok=True)
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
SY = 2.62990 * 2000 / 3366
SX = 2.62990 * 1474 / 2480
placed = {r["book"].replace(" ", "-"): r["oldPicturePlacedAt"] for r in json.load(open(MAN))["rows"]}


def front(b):
    return Image.open(f"{H}/front/PA-{b}-Front Cover.png").convert("RGB")


def back(b):
    return Image.open(f"{H}/back/PA-{b}-Back Cover.png").convert("RGB")


font = ImageFont = None
try:
    from PIL import ImageFont as _IF
    font = _IF.load_default(size=14)
except Exception:  # pragma: no cover
    font = None

# 1. fox zone of the real fronts
box = (700, 1380, 1474, 1700)
w, h = box[2] - box[0], box[3] - box[1]
for i in range(0, len(BOOKS), 3):
    grp = BOOKS[i:i + 3]
    s = Image.new("RGB", (w, (h + 18) * len(grp)), (255, 0, 255))
    d = ImageDraw.Draw(s)
    for j, b in enumerate(grp):
        s.paste(front(b).crop(box), (0, j * (h + 18) + 18))
        d.text((4, j * (h + 18) + 2), b, fill=(255, 255, 255), font=font)
    s.save(f"{OUT}/foxfront-{i // 3}.png")

# 2. outer bands
bw = 374
tiles_r = Image.new("RGB", (11 * (bw // 2 + 4), 1000 + 18), (255, 0, 255))
tiles_l = Image.new("RGB", (11 * (bw // 2 + 4), 1000 + 18), (255, 0, 255))
dr, dl = ImageDraw.Draw(tiles_r), ImageDraw.Draw(tiles_l)
for i, b in enumerate(BOOKS):
    x = i * (bw // 2 + 4)
    tiles_r.paste(front(b).crop((1474 - bw, 0, 1474, 2000)).resize((bw // 2, 1000), Image.LANCZOS), (x, 18))
    tiles_l.paste(back(b).crop((0, 0, bw, 2000)).resize((bw // 2, 1000), Image.LANCZOS), (x, 18))
    dr.text((x + 2, 2), b[:12], fill=(255, 255, 255), font=font)
    dl.text((x + 2, 2), b[:12], fill=(255, 255, 255), font=font)
tiles_r.save(f"{OUT}/sideband-front-right.png")
tiles_l.save(f"{OUT}/sideband-back-left.png")

# 3. top of the fronts
tw = 737
s = Image.new("RGB", (4 * (tw // 2 + 4), 3 * (280 + 18)), (255, 0, 255))
d = ImageDraw.Draw(s)
for i, b in enumerate(BOOKS):
    x, y = (i % 4) * (tw // 2 + 4), (i // 4) * (280 + 18)
    s.paste(front(b).crop((0, 0, 1474, 560)).resize((tw // 2 + 0, 280), Image.LANCZOS), (x, y + 18))
    d.text((x + 2, y + 2), b, fill=(255, 255, 255), font=font)
s.save(f"{OUT}/top-front.png")


# 4. blur measure
def edge_mean(im, x0, x1, y0=900, y1=1600):
    g = im.convert("L").filter(ImageFilter.FIND_EDGES)
    return ImageStat.Stat(g.crop((x0, y0, x1, y1))).mean[0]


print("book | right seam front x (manifest) | band px | edge energy: band (last 100 px) / next (100 px left of seam) / ratio | back left seam x | band px | edge: band / next / ratio")
res = {}
for b in BOOKS:
    f, k = front(b), back(b)
    if b in placed:
        p = placed[b]
        rs = round((p["x"] + p["width"] - 960) * SX)  # right seam on the front
        ls = round((p["x"] - 17) * SX)  # left seam on the back
    else:
        rs, ls = None, None
    if rs is not None and rs < 1474 - 5:
        band = edge_mean(f, 1474 - 100, 1474)
        nxt = edge_mean(f, max(0, rs - 130), rs - 30)
        r_right = (band, nxt, band / nxt)
    else:
        band = edge_mean(f, 1474 - 100, 1474)
        nxt = edge_mean(f, 1474 - 330, 1474 - 230)
        r_right = (band, nxt, band / nxt)
    if ls is not None and ls > 5:
        bandl = edge_mean(k, 0, 100)
        nxtl = edge_mean(k, ls + 30, ls + 130)
    else:
        bandl = edge_mean(k, 0, 100)
        nxtl = edge_mean(k, 230, 330)
    res[b] = {"right_seam_front_x": rs, "left_seam_back_x": ls, "right": r_right, "left": (bandl, nxtl, bandl / nxtl)}
    rr, ll = res[b]["right"], res[b]["left"]
    print(f"{b:14s} | {rs} | {None if rs is None else 1474 - rs} | {rr[0]:.2f} / {rr[1]:.2f} / {rr[2]:.2f} | {ls} | {ls} | {ll[0]:.2f} / {ll[1]:.2f} / {ll[2]:.2f}")

# column profile of the edge energy in rows 900..1600, front, to find the seam by the data (Quest 5, 7.1, 9.1, 8.3)
print("column profile of the edge energy (mean over rows 900..1600, columns of 20 px, front, x 1000..1474):")
for b in ("Quest-5", "Adventure-7.1", "Adventure-9.1", "Adventure-8.3", "Adventure-7.2"):
    g = front(b).convert("L").filter(ImageFilter.FIND_EDGES)
    prof = [round(ImageStat.Stat(g.crop((x, 900, x + 20, 1600))).mean[0], 1) for x in range(1000, 1474, 20)]
    print(f"  {b:14s}", prof)
json.dump(res, open(f"{OUT}/blur-measure.json", "w"), indent=1)
print("ok")
