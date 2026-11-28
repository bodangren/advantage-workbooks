"""Look judge p4 helper: flat (back|front) composites, wide-picture copies, the contact sheet, file hashes.

Run with: python3 -I look-judge-p4-prep.py
Writes only under /home/daniebo/.cache/covers-look-p4/.
"""
import hashlib
import json
import os

from PIL import Image, ImageDraw

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
A = "/home/daniebo/Desktop/Workbooks/assets"
OUT = "/home/daniebo/.cache/covers-look-p4"
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


os.makedirs(OUT + "/flat", exist_ok=True)
os.makedirs(OUT + "/wide", exist_ok=True)
shas = {}
thumbs_f, thumbs_b = [], []
for b in BOOKS:
    fp = f"{H}/front/PA-{b}-Front Cover.png"
    bp = f"{H}/back/PA-{b}-Back Cover.png"
    wp = f"{A}/PA-{b}-wide.png"
    pp = f"{H}/print/Primary-Advantage-{b}-Cover_PDFX-1a.pdf"
    shas[b] = {"front": sha(fp), "back": sha(bp), "wide": sha(wp), "print": sha(pp)}
    f = Image.open(fp).convert("RGB")
    k = Image.open(bp).convert("RGB")
    assert f.size == (1474, 2000) and k.size == (1474, 2000), (b, f.size, k.size)
    flat = Image.new("RGB", (2948, 2000))
    flat.paste(k, (0, 0))
    flat.paste(f, (1474, 0))
    flat.resize((1474, 1000), Image.LANCZOS).save(f"{OUT}/flat/{b}.png")
    flat.save(f"{OUT}/flat/{b}-full.png")
    w = Image.open(wp).convert("RGB")
    shas[b]["wide_size"] = list(w.size)
    w.save(f"{OUT}/wide/{b}.png")
    thumbs_f.append(f.resize((300, 407), Image.LANCZOS))
    thumbs_b.append(k.resize((300, 407), Image.LANCZOS))

cw, ch, lab = 300, 407, 24
sheet = Image.new("RGB", (cw * 11, (ch + lab) * 2), (255, 255, 255))
d = ImageDraw.Draw(sheet)
for i, b in enumerate(BOOKS):
    sheet.paste(thumbs_f[i], (i * cw, lab))
    sheet.paste(thumbs_b[i], (i * cw, lab * 2 + ch))
    d.text((i * cw + 4, 6), f"{b} front", fill=(0, 0, 0))
    d.text((i * cw + 4, lab + ch + 6), f"{b} back", fill=(0, 0, 0))
sheet.save(OUT + "/contact.png")
json.dump(shas, open(OUT + "/shas.json", "w"), indent=1)
print("ok", sheet.size)
