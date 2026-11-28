"""Look check r6 (Quest 5 and Adventure 7.1): left-side mirror test and evidence crops.

1. Left edge of the wide picture (feeds the back cover left edge): mirror axis test for axes 40..300, the same method as look-r6-analyze.py.
2. Evidence crops into /home/daniebo/.cache/covers-r6/judge/:
   <Book>-mirror-right.png  wide strip around the right axis: top = as is, bottom = the right half replaced by the mirror of the left half.
   <Book>-fox-3x.png        front fox zone (x 780..1180, y 1380..1700) at 3x.
   <Book>-chin-4x.png       front chin against the title card (Adventure only needs it, both written) at 4x.
   <Book>-front-topright-2x.png  front top right corner (x 1074..1474, y 0..700) at 2x.
   Quest-5-front-rightedge-low-3x.png  front right edge low (x 1334..1474, y 1480..1760) at 3x.

Run with: python3 -I look-r6-evidence.py
Reads assets/PA-<Book>-wide.png and the look folder PNGs. Writes only under /home/daniebo/.cache/covers-r6/judge/.
"""
import os

from PIL import Image, ImageChops, ImageStat

ROOT = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-r6/judge"
LOOK = "/home/daniebo/.cache/covers-r6/look"
os.makedirs(OUT, exist_ok=True)
BOOKS = {"Quest-5": 1742, "Adventure-7.1": 1835}
K = 50


def mean_diff(a, b):
    return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3.0


def main():
    for b, axis in BOOKS.items():
        wide = Image.open(f"{ROOT}/assets/PA-{b}-wide.png").convert("RGB")
        ms = []
        for a in range(40, 300):
            k = min(K, a)
            left = wide.crop((a - k, 0, a, 1280)).transpose(Image.FLIP_LEFT_RIGHT)
            right = wide.crop((a, 0, a + k, 1280))
            ms.append((a, mean_diff(left, right)))
        best = sorted(ms, key=lambda t: t[1])[:4]
        med = sorted(v for _, v in ms)[len(ms) // 2]
        print(f"{b} left mirror: best axes (wide x, score) {[(a, round(v, 2)) for a, v in best]} median {med:.2f}")
        # mirror-over comparison strip on the right axis
        half = 170
        x0, x1 = axis - half, axis + half
        top = wide.crop((x0, 100, x1, 500))
        left_half = wide.crop((x0, 100, axis, 500))
        mir = top.copy()
        mir.paste(left_half.transpose(Image.FLIP_LEFT_RIGHT), (half, 0))
        sheet = Image.new("RGB", (top.width, top.height * 2 + 6), (255, 0, 255))
        sheet.paste(top, (0, 0))
        sheet.paste(mir, (0, top.height + 6))
        sheet = sheet.resize((sheet.width * 2, sheet.height * 2), Image.LANCZOS)
        sheet.save(f"{OUT}/{b}-mirror-right.png")
        front = Image.open(f"{LOOK}/{b}-front-full.png").convert("RGB")
        front.crop((780, 1380, 1180, 1700)).resize((1200, 960), Image.LANCZOS).save(f"{OUT}/{b}-fox-3x.png")
        front.crop((780, 1560, 1180, 1700)).resize((1600, 560), Image.LANCZOS).save(f"{OUT}/{b}-chin-4x.png")
        front.crop((1074, 0, 1474, 700)).resize((800, 1400), Image.LANCZOS).save(f"{OUT}/{b}-front-topright-2x.png")
    q = Image.open(f"{LOOK}/Quest-5-front-full.png").convert("RGB")
    q.crop((1334, 1480, 1474, 1760)).resize((420, 840), Image.LANCZOS).save(f"{OUT}/Quest-5-front-rightedge-low-3x.png")


main()
