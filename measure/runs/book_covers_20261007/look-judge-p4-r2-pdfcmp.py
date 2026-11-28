"""Look judge p4 re-check (r2) helper: the 3 rebuilt PDFs against their PNGs and against the first run.

For each of Adventure 8.2, 9.1, 9.2 and each page (80 dpi poppler render):
  - new PDF page against the new PNG (blurred 12 x 16 block comparison, mean shift);
  - new PDF page against the first-run PDF page (box of the changed pixels, and the changed area outside
    the title box);
  - the title zone side by side (PDF new, PNG new).

Run with: python3 -I look-judge-p4-r2-pdfcmp.py
Writes only under /home/daniebo/.cache/covers-look-p4/.
"""
import os

from PIL import Image, ImageChops, ImageFilter, ImageStat

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
OUT = "/home/daniebo/.cache/covers-look-p4"
NEW = ["Adventure-8.2", "Adventure-9.1", "Adventure-9.2"]
GX, GY = 12, 16
os.makedirs(OUT + "/r2", exist_ok=True)


def mean(im):
    return sum(ImageStat.Stat(im).mean) / 3


tiles = []
for b in NEW:
    for page, kind in ((1, "Front"), (2, "Back")):
        n = Image.open(f"{OUT}/pdf-r2/Primary-Advantage-{b}-Cover-{page}.png").convert("RGB")
        o = Image.open(f"{OUT}/pdf/Primary-Advantage-{b}-Cover-{page}.png").convert("RGB")
        png = Image.open(f"{H}/{kind.lower()}/PA-{b}-{kind} Cover.png").convert("RGB").resize(n.size, Image.LANCZOS)
        W, Ht = n.size
        # 1. new PDF against new PNG, blurred
        nb, pb = n.filter(ImageFilter.GaussianBlur(5)), png.filter(ImageFilter.GaussianBlur(5))
        d = ImageChops.difference(nb, pb)
        worst = (0, 0, 0)
        for gy in range(GY):
            for gx in range(GX):
                box = (gx * W // GX, gy * Ht // GY, (gx + 1) * W // GX, (gy + 1) * Ht // GY)
                m = mean(d.crop(box))
                if m > worst[0]:
                    worst = (m, gx, gy)
        sp, sn = ImageStat.Stat(n).mean, ImageStat.Stat(png).mean
        shift = [round(sp[i] - sn[i], 1) for i in range(3)]
        # 2. new PDF against the first-run PDF
        dd = ImageChops.difference(n, o)
        changed = dd.convert("L").point(lambda v: 255 if v > 24 else 0)
        bbox = changed.getbbox()
        # title zone of the 80 dpi page: PNG rows 1715 to 1845 map to 80 dpi rows by Ht / 2000
        ty0, ty1 = int(1715 * Ht / 2000), int(1845 * Ht / 2000)
        outside = changed.copy()
        outside.paste(0, (0, ty0, W, ty1))
        print(
            f"{b} p{page} {kind}: size {n.size}; vs PNG blurred mean {mean(d):.2f}, worst block (col,row)=({worst[1]},{worst[2]}) {worst[0]:.1f}, shift RGB {shift}; "
            f"vs first-run PDF: changed (diff>24) bbox {bbox}, changed px outside the title rows {sum(1 for v in outside.getdata() if v)}"
        )
        if page == 1:
            box = (int(240 * W / 1474), ty0 - 6, int(1220 * W / 1474), ty1 + 6)
            tiles.append((b, o.crop(box), n.crop(box), png.crop(box)))

w, h = tiles[0][1].size
s = Image.new("RGB", (w, (h + 6) * 3 * 1), (255, 0, 255))
for i, (b, o, n, p) in enumerate(tiles):
    row = Image.new("RGB", (w * 3 + 8, h), (255, 0, 255))
    row.paste(o, (0, 0))
    row.paste(n, (w + 4, 0))
    row.paste(p, (2 * w + 8, 0))
    row.save(f"{OUT}/r2/pdf-title-{b}.png")
print("title rows: left first-run PDF, middle new PDF, right new PNG")
