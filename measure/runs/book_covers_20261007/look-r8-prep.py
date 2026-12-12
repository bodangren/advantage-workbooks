"""Look inputs for the r8 look judge (track book_covers_20261007). Does not judge.

Writes to ~/.cache/covers-r8/look/:
  fronts/<Book>.png            the 11 level 5 to 9 fronts (1474 x 2000), copies of assets/PA-<Book>-Front Cover.png
  contact-11.png               the 11 fronts on one sheet at one scale (4 x 3 grid, each 368 x 500)
  quest4-vs-level5-9.png       the PRINTED Quest 4 front (page 1 of ~/Desktop/print-ready/Primary-Advantage-Quest-4-Cover_PDFX-1a.pdf)
                               next to Quest 5 and Adventure 9.1 at the SAME physical scale (each page 210 mm = 737 px, 3.51 px/mm)
  quest4-vs-level5-9-top.png   the top 100 mm of the same three at twice that scale (7.02 px/mm), so that the logo reads
  logo-size.txt                scale and logo size in mm (full logo of levels 1 to 4 and the scaled logo of levels 5 to 9)

Run with: python3 -I look-r8-prep.py     Reads assets/ and the print file (read only).
"""
import os
import shutil
import subprocess
import tempfile

from PIL import Image, ImageDraw

REPO = "/home/daniebo/Desktop/Workbooks"
OUT = os.path.expanduser("~/.cache/covers-r8/look")
BOOKS = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]
SCALE = 0.736
Q4_PDF = os.path.expanduser("~/Desktop/print-ready/Primary-Advantage-Quest-4-Cover_PDFX-1a.pdf")

os.makedirs(f"{OUT}/fronts", exist_ok=True)
fronts = {}
for b in BOOKS:
    dst = f"{OUT}/fronts/{b}.png"
    shutil.copyfile(f"{REPO}/assets/PA-{b}-Front Cover.png", dst)
    fronts[b] = Image.open(dst).convert("RGB")

# contact sheet, 4 x 3
cw, ch, pad = 368, 500, 12
sheet = Image.new("RGB", (4 * cw + 5 * pad, 3 * (ch + 22) + 4 * pad), "white")
d = ImageDraw.Draw(sheet)
for i, b in enumerate(BOOKS):
    r, c = divmod(i, 4)
    x, y = pad + c * (cw + pad), pad + r * (ch + 22 + pad)
    sheet.paste(fronts[b].resize((cw, ch), Image.LANCZOS), (x, y + 18))
    d.text((x, y + 2), b, fill=(0, 0, 0))
sheet.save(f"{OUT}/contact-11.png")

# the printed Quest 4 front, page 1 of the print PDF, 1474 px wide
with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(["pdftoppm", "-f", "1", "-l", "1", "-png", "-scale-to-x", "1474", "-scale-to-y", "2000", Q4_PDF, f"{tmp}/q4"], check=True)
    f = [x for x in os.listdir(tmp) if x.endswith(".png")][0]
    q4 = Image.open(f"{tmp}/{f}").convert("RGB")
q4.save(f"{OUT}/quest4-printed-front.png")
trio = [("Quest 4 (printed, full logo)", q4), ("Quest 5 (logo scale 0.736)", fronts["Quest-5"]), ("Adventure 9.1 (logo scale 0.736)", fronts["Adventure-9.1"])]


def sheet_of(factor, crop_h=None, name=""):
    w = int(1474 * factor)
    h = int((crop_h or 2000) * factor)
    s = Image.new("RGB", (3 * w + 4 * 12, h + 36), "white")
    dd = ImageDraw.Draw(s)
    for i, (label, im) in enumerate(trio):
        im2 = im.crop((0, 0, 1474, crop_h or 2000)).resize((w, h), Image.LANCZOS)
        s.paste(im2, (12 + i * (w + 12), 28))
        dd.text((12 + i * (w + 12), 8), label, fill=(0, 0, 0))
    s.save(f"{OUT}/{name}")


sheet_of(0.5, None, "quest4-vs-level5-9.png")
sheet_of(1.0, 700, "quest4-vs-level5-9-top.png")

mm_per_kit = 210 / 2480
rows = [
    ("levels 1 to 4 (scale 1)", 1.0),
    (f"levels 5 to 9 (scale {SCALE})", SCALE),
]
lines = ["logo size on the 210 x 285 mm page (banner ink 1631 x 1037 kit px; 1 kit px = 0.0847 mm)", ""]
lines.append(f"{'case':28s} {'banner W mm':>11s} {'banner H mm':>11s} {'PRIMARY letters mm':>19s} {'ADVANTAGE letters mm':>21s}")
for label, s in rows:
    lines.append(f"{label:28s} {1631 * mm_per_kit * s:11.1f} {1037 * mm_per_kit * s:11.1f} {186 * mm_per_kit * s:19.1f}".replace(f"{186 * mm_per_kit * s:19.1f}", f"{186 * mm_per_kit * s:19.1f} {182 * mm_per_kit * s:21.1f}"))
lines.append("")
lines.append("level bar: raised 63 kit px (5.3 mm) onto the trim on levels 5 to 9; logo top at kit row 236; the card is unchanged.")
open(f"{OUT}/logo-size.txt", "w").write("\n".join(lines) + "\n")
print("\n".join(lines))
print("wrote", OUT)
