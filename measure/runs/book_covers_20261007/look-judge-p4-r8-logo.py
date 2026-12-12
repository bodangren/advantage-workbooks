"""Look judge p4 r8 (run 10505): the logo letter heights in mm on the real fronts, and the level bar rows.

Compares Quest 4 (levels 1 to 4, logo scale 1) with the 11 level 5-9 fronts (scale 0.736):
  - white letter rows in the banner text zone: for each front, the row segments where at least MINW pixels of the columns
    X0..X1 are near white. The two long segments are PRIMARY and ADVANTAGE; the cap height is the segment length.
    1 front px = 210 / 1474 mm = 0.14247 mm.
  - the width of the banner at the ribbon row (the widest row) from the logo columns of the frame (see look-judge-p4-r8-banner.py).
  - the level bar: the first rows from the top edge of the front where the pixel is not the art (bar rim), by row luma profile at x=737,
    and the rows of the "LV" and level number glyphs (white pixels inside the bar's left cell, x 80..260).

Run with: python3 -I look-judge-p4-r8-logo.py
Reads assets/. Writes nothing; prints.
"""
from PIL import Image

ROOT = "/home/daniebo/Desktop/Workbooks"
MM = 210.0 / 1474
BOOKS = ["Quest-4", "Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1",
         "Adventure-8.2", "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]


def segments(counts, minw, y0):
    segs, start = [], None
    for i, c in enumerate(counts):
        if c >= minw and start is None:
            start = i
        if c < minw and start is not None:
            segs.append((start + y0, i - 1 + y0))
            start = None
    if start is not None:
        segs.append((start + y0, len(counts) - 1 + y0))
    return segs


def main():
    for b in BOOKS:
        im = Image.open(f"{ROOT}/assets/PA-{b}-Front Cover.png").convert("RGB")
        px = im.load()
        scaled = b != "Quest-4"
        # the letter zone: x 560..920 (center 737 +- 180), rows 200..600
        y0, y1, x0, x1 = 200, 620, 600, 880
        counts = []
        for y in range(y0, y1):
            n = 0
            for x in range(x0, x1):
                r, g, bl = px[x, y]
                if r >= 235 and g >= 235 and bl >= 235:
                    n += 1
            counts.append(n)
        segs = [s for s in segments(counts, 12, y0) if s[1] - s[0] >= 25]
        out = [(a, c, c - a + 1, round((c - a + 1) * MM, 2)) for a, c in segs]
        print(f"{b:14s} white segments (top, bottom, px, mm): {out}")
        # level bar profile at x=737
        prof = []
        for y in range(0, 14):
            prof.append(sum(px[737, y]) // 3)
        print(f"{'':14s} level bar luma rows 0..13 at x=737: {prof}")


main()
