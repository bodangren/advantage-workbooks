"""Look judge p4 r8 (run 10505): the 11 print PDFs against their PNG pairs.

Page images are the poppler 80 dpi renders in /home/daniebo/.cache/covers-look-r8/pdf/ (made by one heavy-run).
For each book: page 1 against the front PNG (assets/), page 2 against the back PNG (assets/; for Adventure 7.2 and 9.3 the
back in assets/ is the unchanged back), blurred 12 x 16 block comparison (mean, worst 3 blocks), the mean RGB shift (CMYK),
and the same for the top strip (level bar + logo, rows 0..700 of 2000) and the card strip (rows 1700..1900) of the front.

Run with: python3 -I look-judge-p4-r8-pdfcmp.py
Writes a side by side of PDF page and PNG for the front of Quest 5 and Adventure 9.1 under /home/daniebo/.cache/covers-look-r8/.
"""
from PIL import Image, ImageChops, ImageFilter, ImageStat

ROOT = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-look-r8"
BOOKS = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1",
         "Adventure-8.2", "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]
GX, GY = 12, 16


def mean(im):
    return sum(ImageStat.Stat(im).mean) / 3


def compare(pdf_page, png, box=None):
    n = Image.open(pdf_page).convert("RGB")
    p = Image.open(png).convert("RGB").resize(n.size, Image.LANCZOS)
    if box:
        W, H = n.size
        b = (0, int(box[0] * H), W, int(box[1] * H))
        n, p = n.crop(b), p.crop(b)
    d = ImageChops.difference(n.filter(ImageFilter.GaussianBlur(5)), p.filter(ImageFilter.GaussianBlur(5)))
    W, H = n.size
    blocks = []
    for gy in range(GY):
        for gx in range(GX):
            bx = (gx * W // GX, gy * H // GY, (gx + 1) * W // GX, (gy + 1) * H // GY)
            if bx[3] > bx[1]:
                blocks.append((round(mean(d.crop(bx)), 1), gx, gy))
    blocks.sort(reverse=True)
    sp, sn = ImageStat.Stat(n).mean, ImageStat.Stat(p).mean
    return n.size, round(mean(d), 2), [round(sp[i] - sn[i], 1) for i in range(3)], blocks[:3], n, p


def main():
    for b in BOOKS:
        for page, kind in ((1, "Front"), (2, "Back")):
            pdf = f"{OUT}/pdf/{b}-Cover_PDFX-1a.pdf-{page}.png"
            png = f"{ROOT}/assets/PA-{b}-{kind} Cover.png"
            size, m, shift, worst, n, p = compare(pdf, png)
            line = f"{b:14s} p{page} {kind:5s} size {size} blurred mean {m:5.2f} shift RGB {shift} worst {worst}"
            if page == 1:
                _, mt, _, _, _, _ = compare(pdf, png, (0.0, 0.35))
                _, mc, _, _, _, _ = compare(pdf, png, (0.85, 0.95))
                line += f" | top strip {mt:5.2f} card strip {mc:5.2f}"
                if b in ("Quest-5", "Adventure-9.1"):
                    sbs = Image.new("RGB", (n.size[0] * 2 + 6, n.size[1]), (255, 0, 255))
                    sbs.paste(n, (0, 0))
                    sbs.paste(p, (n.size[0] + 6, 0))
                    sbs.save(f"{OUT}/sbs-{b}-front.png")
            print(line, flush=True)


main()
