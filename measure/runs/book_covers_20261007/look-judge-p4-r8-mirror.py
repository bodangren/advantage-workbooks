"""Look judge p4 r8 (run 10505): mirror-band and hard-line test on the 9 restored wide pictures (the defect tests of look r6).

Method of look-r6-analyze.py, at half resolution (rows halved, strips 25 columns): for each axis a in the right 260 columns and the
left 260 columns, the mean absolute difference between the strip left of a and the mirrored strip right of it. A deep minimum
against the median of all axes (the r6 failures: 13.6 against 49.7 and 8.1 against 35.9, ratio about 0.27 and 0.23) means a mirror band.
Also the column step at the best axis (max over the 13 columns around it) against the baseline 30 to 60 columns away.

Run with: python3 -I look-judge-p4-r8-mirror.py
Reads assets/PA-<Book>-wide.png. Writes nothing; prints.
"""
from PIL import Image, ImageChops, ImageStat

ROOT = "/home/daniebo/Desktop/Workbooks"
BOOKS = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
         "Adventure-9.1", "Adventure-9.2"]
K = 25


def md(a, b):
    return sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3.0


def scores(img, x0, x1):
    out = []
    H = img.size[1]
    for a in range(x0, x1):
        k = min(K, img.size[0] - a, a)
        left = img.crop((a - k, 0, a, H))
        right = img.crop((a, 0, a + k, H)).transpose(Image.FLIP_LEFT_RIGHT)
        out.append((a, md(left, right)))
    return out


def step(img, x):
    H = img.size[1]
    return md(img.crop((x - 1, 0, x, H)), img.crop((x, 0, x + 1, H)))


def main():
    for b in BOOKS:
        wide = Image.open(f"{ROOT}/assets/PA-{b}-wide.png").convert("RGB")
        img = wide.resize((960, 640), Image.BOX)
        res = []
        for name, (x0, x1) in (("right", (830, 950)), ("left", (10, 130))):
            sc = scores(img, x0, x1)
            best = min(sc, key=lambda t: t[1])
            med = sorted(v for _, v in sc)[len(sc) // 2]
            st = max(step(img, x) for x in range(best[0] - 6, best[0] + 7))
            base = sum(step(img, x) for x in range(best[0] - 60, best[0] - 30)) / 30
            res.append(f"{name}: best axis wide x {best[0] * 2} score {best[1]:.1f} median {med:.1f} ratio {best[1] / med:.2f}; col step at axis max {st:.1f} baseline {base:.1f}")
        print(f"{b:14s} " + " | ".join(res), flush=True)


main()
