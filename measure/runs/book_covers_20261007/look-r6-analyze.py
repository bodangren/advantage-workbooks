"""Look check r6 (Quest 5 and Adventure 7.1, Forge r4 pictures): measures behind the D1 and D5 verdicts.

1. Mirror axis: for each candidate axis a in the right 260 wide px of the wide picture, the mean absolute difference between
   the strip left of a and the mirrored strip right of a (K columns). A deep minimum means the band is a mirror image of the painting.
2. Column step: mean absolute difference between neighbouring columns (the hard vertical edge test) along the right 260 columns,
   in the full height and in the sky rows 0..520 (above the title banner).
3. Detail per 20-column block (mean absolute vertical gradient and horizontal gradient) from x 1400 to 1920.
4. Evidence crops (front 1:1) into /home/daniebo/.cache/covers-r6/judge/.

Run with: python3 -I look-r6-analyze.py
Reads assets/PA-<Book>-wide.png and the front PNGs of the look folder. Writes only under /home/daniebo/.cache/covers-r6/judge/.
"""
import os

from PIL import Image, ImageChops, ImageStat

ROOT = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-r6/judge"
LOOK = "/home/daniebo/.cache/covers-r6/look"
os.makedirs(OUT, exist_ok=True)
BOOKS = ["Quest-5", "Adventure-7.1"]
K = 50


def mean_diff(a, b):
    return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3.0


def mirror_scores(img, x0, x1, y0=0, y1=1280):
    out = []
    for a in range(x0, x1):
        k = min(K, 1920 - a)
        left = img.crop((a - k, y0, a, y1))
        right = img.crop((a, y0, a + k, y1)).transpose(Image.FLIP_LEFT_RIGHT)
        out.append((a, mean_diff(left, right)))
    return out


def col_steps(img, x0, x1, y0=0, y1=1280):
    out = []
    for x in range(x0, x1):
        c0 = img.crop((x - 1, y0, x, y1))
        c1 = img.crop((x, y0, x + 1, y1))
        out.append((x, mean_diff(c0, c1)))
    return out


def block_detail(img, x0, x1, step=20, y0=0, y1=1280):
    rows = []
    for x in range(x0, x1, step):
        blk = img.crop((x, y0, x + step, y1))
        w, h = blk.size
        dh = mean_diff(blk.crop((0, 0, w - 1, h)), blk.crop((1, 0, w, h)))
        dv = mean_diff(blk.crop((0, 0, w, h - 1)), blk.crop((0, 1, w, h)))
        rows.append((x, dh, dv))
    return rows


def main():
    for b in BOOKS:
        wide = Image.open(f"{ROOT}/assets/PA-{b}-wide.png").convert("RGB")
        print(f"=== {b} wide {wide.size}")
        ms = mirror_scores(wide, 1660, 1900)
        best = sorted(ms, key=lambda t: t[1])[:5]
        med = sorted(v for _, v in ms)[len(ms) // 2]
        print("mirror: five best axes (wide x, score):", [(a, round(v, 2)) for a, v in best], "median over axes", round(med, 2))
        print("mirror in sky rows 0..520: five best:", [(a, round(v, 2)) for a, v in sorted(mirror_scores(wide, 1660, 1900, 0, 520), key=lambda t: t[1])[:5]])
        axis = best[0][0]
        print(f"axis wide x {axis} -> front x {1.56309 * (axis - 960):.1f} of 1474, {1474 - 1.56309 * (axis - 960):.0f} front px from the right edge")
        st = col_steps(wide, axis - 6, axis + 7)
        base = col_steps(wide, axis - 60, axis - 30)
        print("column step around the axis:", [(x, round(v, 1)) for x, v in st])
        print("column step baseline (axis-60..axis-30) mean:", round(sum(v for _, v in base) / len(base), 2))
        sky = col_steps(wide, axis - 6, axis + 7, 0, 520)
        skyb = col_steps(wide, axis - 60, axis - 30, 0, 520)
        print("sky rows 0..520 column step around the axis:", [(x, round(v, 1)) for x, v in sky])
        print("sky rows baseline mean:", round(sum(v for _, v in skyb) / len(skyb), 2))
        print("block detail x, mean |dx|, mean |dy| (20 col blocks):")
        for x, dh, dv in block_detail(wide, 1400, 1920):
            print(f"  {x:5d} {dh:6.2f} {dv:6.2f}")
        print()


main()
