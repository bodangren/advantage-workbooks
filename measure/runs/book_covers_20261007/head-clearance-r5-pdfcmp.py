"""Head clearance re-measure (r5), step 7: the 11 print PDFs (page 1 front, page 2 back, 80 dpi) against their PNG pairs.

For each book and page: the blurred (radius 5) mean absolute difference, the mean RGB shift (PDF minus PNG), and the 12 x 16 block with
the largest difference. The same numbers were measured in rounds 1 to 3 (fronts 6.5 to 8.6, backs 7.2 to 8.9; template blocks
front (8,4) and back (1,2)). A larger value, or another worst block, points at a lost or moved element.
Also writes side by side images of the PDF page and the PNG page under /home/daniebo/.cache/covers-heads-r5/pdfcmp/.

Run with: python3 -I head-clearance-r5-pdfcmp.py
Reads the 80 dpi renders in /home/daniebo/.cache/covers-heads-r5/pdf/ and the handoff PNGs. Writes only under /home/daniebo/.cache/covers-heads-r5/.
"""
import os

from PIL import Image, ImageChops, ImageFilter, ImageStat

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
OUT = "/home/daniebo/.cache/covers-heads-r5"
os.makedirs(OUT + "/pdfcmp", exist_ok=True)
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
GX, GY = 12, 16


def mean(im):
    return sum(ImageStat.Stat(im).mean) / 3


print("book page kind | pdf size | blurred mean | shift RGB (PDF minus PNG) | worst blocks (value, col, row)")
for b in BOOKS:
    for page, kind in ((1, "Front"), (2, "Back")):
        n = Image.open(f"{OUT}/pdf/Primary-Advantage-{b}-Cover-{page}.png").convert("RGB")
        png = Image.open(f"{H}/{kind.lower()}/PA-{b}-{kind} Cover.png").convert("RGB").resize(n.size, Image.LANCZOS)
        d = ImageChops.difference(n.filter(ImageFilter.GaussianBlur(5)), png.filter(ImageFilter.GaussianBlur(5)))
        W, Ht = n.size
        blocks = []
        for gy in range(GY):
            for gx in range(GX):
                box = (gx * W // GX, gy * Ht // GY, (gx + 1) * W // GX, (gy + 1) * Ht // GY)
                blocks.append((round(mean(d.crop(box)), 1), gx, gy))
        blocks.sort(reverse=True)
        sp, sn = ImageStat.Stat(n).mean, ImageStat.Stat(png).mean
        shift = [round(sp[i] - sn[i], 1) for i in range(3)]
        print(f"{b:14s} p{page} {kind:5s} | {n.size} | {mean(d):.2f} | {shift} | {blocks[:3]}")
        sbs = Image.new("RGB", (W * 2 + 6, Ht), (255, 0, 255))
        sbs.paste(n, (0, 0))
        sbs.paste(png, (W + 6, 0))
        sbs.save(f"{OUT}/pdfcmp/sbs-{b}-p{page}.png")
print("ok")
