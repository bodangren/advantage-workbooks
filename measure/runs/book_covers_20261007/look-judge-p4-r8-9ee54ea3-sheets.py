"""Look judge p4 r8 delta (run 10648): fresh contact sheet of the 11 fronts and a side by side with the printed Quest 4 front.

Run with: python3 -I look-judge-p4-r8-9ee54ea3-sheets.py
Reads assets/PA-*-Front Cover.png and ~/.cache/covers-r8/look/quest4-printed-front.png (Green's render of the printed Quest 4 front).
Writes only under /home/daniebo/.cache/covers-look-r8-r2/:
  contact-12.png   Quest 4 and the 11 fronts, 4 x 3 grid, 0.25 scale (368 x 500 each)
  sbs-q4-q5-a91.png  Quest 4 | Quest 5 | Adventure 9.1 at one physical scale (3.51 px/mm, 737 x 1000 each)
  sbs-top-q4-q5.png  top 900 rows of Quest 4 and Quest 5 at 0.5 scale (7.02 px/mm of the page = 1 px per 0.285 mm), side by side
"""
import hashlib
import os

from PIL import Image, ImageDraw

ROOT = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-look-r8-r2"
os.makedirs(OUT, exist_ok=True)
BOOKS = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2",
         "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]


def front(b):
    return Image.open(f"{ROOT}/assets/PA-{b}-Front Cover.png").convert("RGB")


q4a = front("Quest-4")
q4p = Image.open(os.path.expanduser("~/.cache/covers-r8/look/quest4-printed-front.png")).convert("RGB")
from PIL import ImageChops, ImageStat  # noqa: E402

same = hashlib.sha256(q4a.tobytes()).hexdigest() == hashlib.sha256(q4p.tobytes()).hexdigest()
dm = ImageStat.Stat(ImageChops.difference(q4a, q4p)).mean
print("Quest 4 printed render equals assets/ Quest 4 front pixel for pixel:", same, q4a.size, q4p.size,
      "mean abs diff per channel:", [round(v, 2) for v in dm])
# The sheets use the assets/ PNG of Quest 4 (same colour space as the 11 fronts); the printed render is a PDF/CMYK render.
q4p = q4a

names = ["Quest-4"] + BOOKS
cols, rows, w, h, g = 4, 3, 368, 500, 8
sheet = Image.new("RGB", (cols * (w + g), rows * (h + g)), (255, 0, 255))
for k, b in enumerate(names):
    im = (q4p if b == "Quest-4" else front(b)).resize((w, h), Image.LANCZOS)
    sheet.paste(im, ((k % cols) * (w + g), (k // cols) * (h + g)))
sheet.save(f"{OUT}/contact-12.png")

trio = Image.new("RGB", (737 * 3 + 20, 1000), (255, 0, 255))
for k, im in enumerate((q4p, front("Quest-5"), front("Adventure-9.1"))):
    trio.paste(im.resize((737, 1000), Image.LANCZOS), (k * 747, 0))
trio.save(f"{OUT}/sbs-q4-q5-a91.png")

duo = Image.new("RGB", (737 * 2 + 10, 450), (255, 0, 255))
for k, im in enumerate((q4p, front("Quest-5"))):
    duo.paste(im.crop((0, 0, 1474, 900)).resize((737, 450), Image.LANCZOS), (k * 747, 0))
duo.save(f"{OUT}/sbs-top-q4-q5.png")
print("saved contact-12.png, sbs-q4-q5-a91.png, sbs-top-q4-q5.png in", OUT)
