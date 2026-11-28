"""Look judge p4 helper: compare each 80 dpi PDF page render with its PNG, block by block.

For each book and page: overall mean absolute difference, mean signed shift per channel (PDF minus PNG),
and the 12 x 16 grid block with the largest mean difference (to find a lost or moved element).
Also writes a contact sheet of the 22 PDF renders and a side-by-side image for the worst block of each page.

Run with: python3 -I look-judge-p4-pdfcmp.py
Writes only under /home/daniebo/.cache/covers-look-p4/.
"""
import glob
import os

from PIL import Image, ImageChops, ImageDraw, ImageStat

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
OUT = "/home/daniebo/.cache/covers-look-p4"
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
os.makedirs(OUT + "/pdfcmp", exist_ok=True)
GX, GY = 12, 16
rows = []
thumbs = []
for b in BOOKS:
    for page, kind in ((1, "Front"), (2, "Back")):
        cands = glob.glob(f"{OUT}/pdf/Primary-Advantage-{b}-Cover-{page}.png")
        assert len(cands) == 1, (b, page, cands)
        pdf = Image.open(cands[0]).convert("RGB")
        png = Image.open(f"{H}/{kind.lower()}/PA-{b}-{kind} Cover.png").convert("RGB").resize(pdf.size, Image.LANCZOS)
        diff = ImageChops.difference(pdf, png)
        mean_abs = sum(ImageStat.Stat(diff).mean) / 3
        sp = ImageStat.Stat(pdf).mean
        sn = ImageStat.Stat(png).mean
        shift = [round(sp[i] - sn[i], 1) for i in range(3)]
        W, Ht = pdf.size
        worst = (0, 0, 0)
        for gy in range(GY):
            for gx in range(GX):
                box = (gx * W // GX, gy * Ht // GY, (gx + 1) * W // GX, (gy + 1) * Ht // GY)
                m = sum(ImageStat.Stat(diff.crop(box)).mean) / 3
                if m > worst[0]:
                    worst = (m, gx, gy)
        rows.append((b, kind, pdf.size, round(mean_abs, 2), shift, round(worst[0], 1), worst[1], worst[2]))
        thumbs.append((b, kind, pdf.resize((220, int(220 * Ht / W)), Image.LANCZOS)))
        # side by side of the PDF render and the PNG at the same size, only for the page's worst block neighborhood
        gx, gy = worst[1], worst[2]
        box = (max(0, gx * W // GX - W // GX), max(0, gy * Ht // GY - Ht // GY),
               min(W, (gx + 2) * W // GX), min(Ht, (gy + 2) * Ht // GY))
        a, c = pdf.crop(box), png.crop(box)
        sbs = Image.new("RGB", (a.width * 2 + 6, a.height), (255, 0, 255))
        sbs.paste(a, (0, 0))
        sbs.paste(c, (a.width + 6, 0))
        sbs.save(f"{OUT}/pdfcmp/{b}-{kind}-worst.png")

print("book page size mean_abs shift(R,G,B; PDF minus PNG) worst_block_diff at(col,row)")
for r in rows:
    print(r)

cw = 220
ch = max(t[2].height for t in thumbs)
sheet = Image.new("RGB", (cw * 11, (ch + 16) * 2), (255, 255, 255))
d = ImageDraw.Draw(sheet)
for i, (b, kind, t) in enumerate(thumbs):
    col = i // 2
    row = 0 if kind == "Front" else 1
    sheet.paste(t, (col * cw, row * (ch + 16) + 16))
    d.text((col * cw + 2, row * (ch + 16) + 2), f"{b} {kind} PDF", fill=(0, 0, 0))
sheet.save(OUT + "/pdf-contact.png")
print("sheet", sheet.size)
