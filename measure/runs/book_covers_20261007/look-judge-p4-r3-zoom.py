"""Look judge p4 re-check (r3) helper: zoom crops for the last open questions.

Makes (1) the boy's head top against the banner edge on Adventure 7.1 and 8.1 at 2x, with the banner
lower edge row measured on the kit frame, (2) the girl's staff crystal zone on 7.1 and 9.3, (3) the
floating pages and the magic circles of 8.3 (front and back) for text-like marks, (4) the head top
against the banner on all 5 as numbers: the first row below the banner edge where a brown hair pixel
starts, in page px of 2000 and mm.

Run with: python3 -I look-judge-p4-r3-zoom.py
Reads the handoff folder and assets/cover-kit. Writes only under /home/daniebo/.cache/covers-look-p4/r3/.
"""
import os

from PIL import Image

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
REPO = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-look-p4/r3"
os.makedirs(OUT, exist_ok=True)
MM_PER_PX = 210 / 1474


def front(b):
    return Image.open(f"{H}/front/PA-{b}-Front Cover.png").convert("RGB")


def back(b):
    return Image.open(f"{H}/back/PA-{b}-Back Cover.png").convert("RGB")


# 1. head top against the banner, 2x
tiles = []
for b, box in (("Adventure-7.1", (250, 740, 650, 900)), ("Adventure-8.1", (250, 730, 650, 890))):
    tiles.append(front(b).crop(box).resize((800, 320), Image.LANCZOS))
s = Image.new("RGB", (800, 646), (255, 0, 255))
s.paste(tiles[0], (0, 0))
s.paste(tiles[1], (0, 326))
s.save(OUT + "/headtop-zoom-71-81.png")

# 2. staff crystal zones
f71, f93 = front("Adventure-7.1"), front("Adventure-9.3")
a = f71.crop((1050, 560, 1474, 900)).resize((848, 680), Image.LANCZOS)
c = f93.crop((1000, 640, 1474, 980)).resize((948, 680), Image.LANCZOS)
s = Image.new("RGB", (848 + 948 + 6, 680), (255, 0, 255))
s.paste(a, (0, 0))
s.paste(c, (854, 0))
s.save(OUT + "/staff-zoom-71-93.png")

# 3. text-like marks of 8.3: floating pages and circles
f83, b83 = front("Adventure-8.3"), back("Adventure-8.3")
t1 = f83.crop((0, 700, 520, 1500)).resize((520, 800))
t2 = b83.crop((900, 500, 1474, 1500)).resize((574, 1000))
t3 = b83.crop((0, 1100, 500, 1800)).resize((500, 700))
s = Image.new("RGB", (520 + 574 + 500 + 12, 1000), (255, 0, 255))
s.paste(t1, (0, 0))
s.paste(t2, (526, 0))
s.paste(t3, (1106, 0))
s.save(OUT + "/glyph-zoom-83.png")

# 4. head top rows: first row (from y 700) where the boy's hair brown starts, per the 5 books
# hair brown: R 90..170, G 50..110, B 20..70, R > G > B; the banner lower edge: the last row
# of the banner light blue border in the same columns
print("book  x_range(hair columns)  first_hair_row  banner_edge_row  overlap_px  overlap_mm")
for b, xr in (("Adventure-7.1", (330, 600)), ("Adventure-7.2", (500, 800)), ("Adventure-8.1", (330, 600)),
              ("Adventure-8.3", (480, 800)), ("Adventure-9.3", (480, 780))):
    im = front(b)
    px = im.load()
    hair = None
    edge = None
    for y in range(700, 1100):
        n = 0
        for x in range(xr[0], xr[1]):
            r, g, bl = px[x, y]
            if 70 <= r <= 190 and 35 <= g <= 120 and 10 <= bl <= 80 and r > g > bl and (r - bl) > 50:
                n += 1
        if n >= 6 and hair is None:
            hair = y
    # banner bottom edge in these columns: last row (from y 700 down) where a strong banner blue shows
    for y in range(700, 900):
        n = 0
        for x in range(xr[0], xr[1]):
            r, g, bl = px[x, y]
            if bl > 150 and r < 110 and g > 70:  # banner border cyan or blue
                n += 1
        if n >= 20:
            edge = y
    ov = (edge - hair) if (hair is not None and edge is not None) else None
    print(f"{b:14s} {xr} hair_row={hair} banner_edge_row={edge} overlap_px={ov} mm={round(ov * MM_PER_PX, 1) if ov is not None else None}")
print("ok")
