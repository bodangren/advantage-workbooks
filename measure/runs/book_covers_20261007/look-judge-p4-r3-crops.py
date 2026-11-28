"""Look judge p4 re-check (r3) helper: crops of the 5 rebuilt fronts and a seam measure.

Makes (1) the face zone under the title banner, (2) the title band, (3) the back text panel of each
rebuilt book, (4) the title ink gap to the banner stars (same method as look-judge-p4-r2-measure.py),
(5) the seam column difference at the join of back and front, (6) a side by side of each rebuilt
front against its first-run front (git 073a72ab) and against Quest 4.

Run with: python3 -I look-judge-p4-r3-crops.py
Reads the handoff folder, assets/, and git objects (read only). Writes only under
/home/daniebo/.cache/covers-look-p4/.
"""
import os
import subprocess

from PIL import Image, ImageChops, ImageStat

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
REPO = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-look-p4/r3"
OLD_HEAD = "073a72ab7b8b5a05cd27510417ad6e6d65f7b618"
NEW5 = ["Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.3", "Adventure-9.3"]
ALL = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
os.makedirs(OUT, exist_ok=True)
os.makedirs(OUT + "/old", exist_ok=True)


def front(b):
    return Image.open(f"{H}/front/PA-{b}-Front Cover.png").convert("RGB")


def back(b):
    return Image.open(f"{H}/back/PA-{b}-Back Cover.png").convert("RGB")


# 1. face zone: right 1174 px, y 480 to 1100 (the banner ends near y 800 of 2000)
box = (300, 700, 1474, 1080)
w, h = box[2] - box[0], box[3] - box[1]
s = Image.new("RGB", (w, h * len(NEW5)), (255, 255, 255))
for i, b in enumerate(NEW5):
    s.paste(front(b).crop(box), (0, i * h))
s.save(OUT + "/faces-new5.png")

# 2. wider head zone for the new 5, one image each (top 40 to 60 percent of the front)
for b in NEW5:
    front(b).crop((0, 600, 1474, 1500)).resize((1105, 675), Image.LANCZOS).save(f"{OUT}/heroes-{b}.png")

# 3. title band for the new 5
bb = (140, 1640, 1334, 1960)
bw, bh = bb[2] - bb[0], bb[3] - bb[1]
s = Image.new("RGB", (bw, bh * len(NEW5)), (255, 255, 255))
for i, b in enumerate(NEW5):
    s.paste(front(b).crop(bb), (0, i * bh))
s.resize((bw * 3 // 4, bh * len(NEW5) * 3 // 4), Image.LANCZOS).save(OUT + "/band-new5.png")

# 4. back text panel crops of the new 5
for b in NEW5:
    back(b).crop((190, 380, 1290, 1600)).save(f"{OUT}/backtext-{b}.png")

# 5. the seam: abs difference of the join column pair against the neighbor-column baseline
Y0, Y1 = 380, 1620


def col(im, x):
    return im.crop((x, Y0, x + 1, Y1))


def diff(a, c):
    return sum(ImageStat.Stat(ImageChops.difference(a, c)).mean) / 3


print("seam: book join_diff baseline ratio")
for b in ALL:
    k, f = back(b), front(b)
    join = diff(col(k, 1473), col(f, 0))
    kb = sum(diff(col(k, 1473 - c), col(k, 1473 - c - 1)) for c in range(5, 30)) / 25
    fb = sum(diff(col(f, c), col(f, c + 1)) for c in range(5, 30)) / 25
    base = (kb + fb) / 2
    print(f"  {b:14s} join={join:6.2f} base={base:6.2f} ratio={join / base:5.2f}")

# 6. flat seam band view of the new 5 (340 px across the join)
tiles = []
for b in NEW5:
    k, f = back(b), front(b)
    flat = Image.new("RGB", (2948, 2000))
    flat.paste(k, (0, 0))
    flat.paste(f, (1474, 0))
    tiles.append(flat.crop((1474 - 170, 200, 1474 + 170, 1750)).resize((255, 1162), Image.LANCZOS))
s = Image.new("RGB", (260 * 5, 1162), (255, 0, 255))
for i, t in enumerate(tiles):
    s.paste(t, (i * 260, 0))
s.save(OUT + "/seam-new5.png")

# 7. before and after of the new 5 fronts (first-run front from git 073a72ab), small
pairs = []
for b in NEW5:
    blob = subprocess.check_output(["git", "-C", REPO, "show", f"{OLD_HEAD}:assets/PA-{b}-Front Cover.png"])
    p = f"{OUT}/old/{b}.png"
    with open(p, "wb") as fh:
        fh.write(blob)
    o = Image.open(p).convert("RGB").resize((368, 500), Image.LANCZOS)
    n = front(b).resize((368, 500), Image.LANCZOS)
    pairs.append((o, n))
s = Image.new("RGB", (368 * 2 + 6, 500 * len(NEW5) + 6 * (len(NEW5) - 1)), (255, 0, 255))
for i, (o, n) in enumerate(pairs):
    s.paste(o, (0, i * 506))
    s.paste(n, (374, i * 506))
s.save(OUT + "/old-vs-new-new5.png")
print("ok")
