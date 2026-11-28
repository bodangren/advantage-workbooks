"""Look judge p4 re-check (r3) helper: the 5 rebuilt PDFs against their PNGs, and the title gap to the stars.

For each of Adventure 7.1, 7.2, 8.1, 8.3, 9.3 and each page (80 dpi poppler render):
  - the PDF page against the PNG (blurred 12 x 16 block comparison and the mean shift per channel);
  - the same numbers for the first-run PDF page (pdf/) so the CMYK shift can be compared;
  - the title ink gap to the banner stars on the front PNG (the method of look-judge-p4-r2-measure.py);
  - a side by side image of the PDF page and the PNG page.

Run with: python3 -I look-judge-p4-r3-pdfcmp.py
Writes only under /home/daniebo/.cache/covers-look-p4/r3/.
"""
import os

from PIL import Image, ImageChops, ImageFilter, ImageStat

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
REPO = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-look-p4"
NEW5 = ["Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.3", "Adventure-9.3"]
GX, GY = 12, 16
PX_PER_PX = 794 / 1474  # CSS px per PNG px
os.makedirs(OUT + "/r3", exist_ok=True)


def mean(im):
    return sum(ImageStat.Stat(im).mean) / 3


print("A. PDF page against PNG page (blurred radius 5)")
for b in NEW5:
    for page, kind in ((1, "Front"), (2, "Back")):
        n = Image.open(f"{OUT}/pdf-r3/Primary-Advantage-{b}-Cover-{page}.png").convert("RGB")
        png = Image.open(f"{H}/{kind.lower()}/PA-{b}-{kind} Cover.png").convert("RGB").resize(n.size, Image.LANCZOS)
        d = ImageChops.difference(n.filter(ImageFilter.GaussianBlur(5)), png.filter(ImageFilter.GaussianBlur(5)))
        W, Ht = n.size
        blocks = []
        for gy in range(GY):
            for gx in range(GX):
                box = (gx * W // GX, gy * Ht // GY, (gx + 1) * W // GX, (gy + 1) * Ht // GY)
                blocks.append((mean(d.crop(box)), gx, gy))
        blocks.sort(reverse=True)
        sp, sn = ImageStat.Stat(n).mean, ImageStat.Stat(png).mean
        shift = [round(sp[i] - sn[i], 1) for i in range(3)]
        top3 = [(round(v, 1), c, r) for v, c, r in blocks[:3]]
        print(f"  {b} p{page} {kind}: size {n.size}; blurred mean {mean(d):.2f}; shift RGB {shift}; worst blocks (v,col,row) {top3}")
        sbs = Image.new("RGB", (W * 2 + 6, Ht), (255, 0, 255))
        sbs.paste(n, (0, 0))
        sbs.paste(png, (W + 6, 0))
        sbs.save(f"{OUT}/r3/sbs-{b}-p{page}.png")

# the title gap, on the front PNG with the kit frame as the guide
frame = Image.open(f"{REPO}/assets/cover-kit/front-frame.png").convert("RGB").resize((1474, 2000), Image.LANCZOS)
fp = frame.load()
CX = 737


def free_interval(y):
    mid = fp[CX, y]

    def near(x):
        p = fp[x, y]
        return sum((p[i] - mid[i]) ** 2 for i in range(3)) ** 0.5 < 45

    l = CX
    while l > 0 and near(l - 1):
        l -= 1
    r = CX
    while r < 1473 and near(r + 1):
        r += 1
    return l, r


def title_measure(im):
    px = im.load()
    rows = []
    for y in range(1715, 1845):
        l, r = free_interval(y)
        if r - l < 700:
            continue
        runs = []
        start = prev = None
        for x in range(l + 1, r):
            p = px[x, y]
            f = fp[x, y]
            if min(p) > 170 and sum((p[i] - f[i]) ** 2 for i in range(3)) ** 0.5 > 70:
                if start is None:
                    start = prev = x
                elif x == prev + 1:
                    prev = x
                else:
                    runs.append((start, prev))
                    start = prev = x
        if start is not None:
            runs.append((start, prev))
        runs = [t for t in runs if t[1] - t[0] + 1 >= 4]
        rows.append((y, l, r, runs[0][0] if runs else -1, runs[-1][1] if runs else -1))
    ink = [t for t in rows if t[3] >= 0]
    gl = min(t[3] - t[1] for t in ink)
    gr = min(t[2] - t[4] for t in ink)
    xmin, xmax = min(t[3] for t in ink), max(t[4] for t in ink)
    mid_t = ink[len(ink) // 2]
    return {
        "ink_w": xmax - xmin + 1, "ink_h": ink[-1][0] - ink[0][0] + 1,
        "gap_left_px": gl, "gap_right_px": gr,
        "gap_left_css": round(gl * PX_PER_PX, 1), "gap_right_css": round(gr * PX_PER_PX, 1),
        "center_off_px": round((xmin + xmax) / 2 - (mid_t[1] + mid_t[2]) / 2, 1),
    }


print("B. title ink and star gap (front PNG, px of 1474; CSS px)")
for b in NEW5 + ["Adventure-8.2", "Adventure-9.1", "Adventure-9.2", "Quest-5"]:
    m = title_measure(Image.open(f"{H}/front/PA-{b}-Front Cover.png").convert("RGB"))
    print(f"  {b:14s} {m}")
