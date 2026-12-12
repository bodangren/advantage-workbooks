"""Look judge p4 r8 delta (run 10648): logo letter heights in mm from the white rows of the banner text, Quest 4 against Quest 5.

Run with: python3 -I look-judge-p4-r8-9ee54ea3-letters.py
For each front the number of near white pixels (min channel >= 215) per row in the banner text zone (x 380..1100). The text rows
are the two runs of rows where that count passes a threshold. Three thresholds (4, 8, 16 pixels per row) show how much the
reading depends on the threshold. 1 front px = 210 / 1474 mm = 0.14247 mm. Prints only.
"""
from PIL import Image

ROOT = "/home/daniebo/Desktop/Workbooks"
MM = 210.0 / 1474


def runs(counts, thr, y0):
    out, start = [], None
    for i, c in enumerate(counts):
        if c >= thr and start is None:
            start = i
        if c < thr and start is not None:
            out.append((y0 + start, y0 + i - 1))
            start = None
    if start is not None:
        out.append((y0 + start, y0 + len(counts) - 1))
    return out


for name, y0, y1 in (("Quest-4", 230, 560), ("Quest-5", 170, 420), ("Adventure-9.1", 170, 420)):
    im = Image.open(f"{ROOT}/assets/PA-{name}-Front Cover.png").convert("RGB")
    px = im.load()
    counts = []
    for y in range(y0, y1):
        counts.append(sum(1 for x in range(380, 1100) if min(px[x, y]) >= 215))
    for thr in (4, 8, 16):
        r = [(a, b, b - a + 1, round((b - a + 1) * MM, 2)) for a, b in runs(counts, thr, y0) if b - a + 1 >= 20]
        print(f"{name:14s} thr {thr:2d}: runs (top, bottom, px, mm) {r}")
