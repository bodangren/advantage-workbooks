"""Look judge p4 r8 delta (run 10648): Quest 5 cowlick tip against the banner, local and global, with a sub-pixel edge.

Run with: python3 -I look-judge-p4-r8-9ee54ea3-q5.py
Reads assets/PA-Quest-5-Front Cover.png and the scaled frame that look-judge-p4-r8-banner.py wrote (my own PIL rebuild of the
logo at 0.736 from assets/cover-kit/front-frame.png) in /home/daniebo/.cache/covers-look-r8-r2/. Prints only; writes the
crop sheet q5-tip-zoom.png in the same folder.

1. Banner bottom over the whole logo (alpha >= 1 and alpha >= 128, front px) and over the columns near the tip (x 440 to 500).
2. The tip: for each column 462 to 480 the sub-pixel row where the luma falls to the half level between the pixel above the tip
   (the canopy, about 130) and the hair core (about 55): linear interpolation between the two rows that bracket the half level.
3. Margins: strict (alpha >= 1, global max) and local; visible edge (alpha >= 128).
"""
from PIL import Image, ImageDraw

ROOT = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-look-r8-r2"
FH, KIT_H = 2000, 3366
fr = Image.open(f"{ROOT}/assets/PA-Quest-5-Front Cover.png").convert("RGB")
mine = Image.open(f"{OUT}/my-scaled-frame.png").convert("RGBA")
a = mine.split()[3]
ap = a.load()
KW = mine.size[0]
FW = fr.size[0]


def bottom(thr, x0, x1):
    """Lowest kit row (rows 300..2000) with alpha >= thr in front columns x0..x1; front px of that row."""
    best = None
    kx0, kx1 = round(x0 * KW / FW), round(x1 * KW / FW)
    for y in range(2000, 299, -1):
        if any(ap[x, y] >= thr for x in range(kx0, kx1 + 1)):
            best = y
            break
    return best, round(best * FH / KIT_H, 2) if best is not None else None


for thr in (1, 128):
    print(f"banner bottom alpha>={thr}: global {bottom(thr, 0, FW - 1)}, near tip x 440..500 {bottom(thr, 440, 500)}")

px = fr.load()


def luma(p):
    return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]


canopy = luma(px[469, 626])
core = luma(px[469, 637])
half = (canopy + core) / 2
print(f"canopy luma above the tip (row 626) {canopy:.0f}, hair core (row 637) {core:.0f}, half level {half:.1f}")
edges = []
for x in range(462, 478):
    ys = [luma(px[x, y]) for y in range(625, 700)]
    # first row whose luma is below the half level, sub-pixel by interpolation with the row above
    # (scan starts at row 625: the canopy above the tip has darker leaves near rows 605 to 610 that are not the hair)
    for i in range(1, len(ys)):
        if ys[i] < half <= ys[i - 1]:
            t = (ys[i - 1] - half) / (ys[i - 1] - ys[i])
            edges.append((625 + i - 1 + t, x))
            break
edges.sort()
print("sub-pixel half-level edge rows (row, column), top 6:", [(round(e, 2), x) for e, x in edges[:6]])
tip = edges[0][0]
print(f"tip (half-level edge) at front row {tip:.2f}, column {edges[0][1]}")
for name, bb in (("strict alpha>=1 global", 593.58), ("visible alpha>=128 global", 591.80)):
    print(f"margin vs {name} {bb}: {tip - bb:.2f} px")
near1 = bottom(1, 440, 500)[1]
near128 = bottom(128, 440, 500)[1]
print(f"margin vs local banner bottom (x 440..500) alpha>=1 {near1}: {tip - near1:.2f} px; alpha>=128 {near128}: {tip - near128:.2f} px")

# crop sheet: x 430..510, y 570..660 at 10x with lines: cyan = strict banner bottom, magenta = visible edge, yellow = +40
x0, y0, x1, y1, z = 430, 570, 510, 660, 10
crop = fr.crop((x0, y0, x1, y1)).resize(((x1 - x0) * z, (y1 - y0) * z), Image.NEAREST)
d = ImageDraw.Draw(crop)
for yy, col in ((593.58, (0, 255, 255)), (591.8, (255, 0, 255)), (633.58, (255, 255, 0)), (tip, (255, 0, 0))):
    d.line([(0, (yy - y0) * z), (crop.size[0], (yy - y0) * z)], fill=col, width=1)
crop.save(f"{OUT}/q5-tip-zoom.png")
print("saved", f"{OUT}/q5-tip-zoom.png")
