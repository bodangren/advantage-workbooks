"""Head clearance re-measure (r5), step 0: integrity, transparency, flats, contact sheet.

For each of the 11 books:
  - sha256 of the handoff front, back, print PDF; equal to assets/ (front, back) and ~/Desktop/print-ready (print)?
  - mode, size, and alpha extrema of assets/PA-<Book>-wide.png, the handoff front and back PNGs
    (the Forge wide files are RGBA: does any transparency reach the covers?);
  - for Adventure 7.2 and 9.3 (not rebuilt): front sha256 equal to the one of round 3 (shas-r3.json).
Also writes the flats (back left, front right, 1474 x 1000) and a contact sheet of the 22 PNGs.

Run with: python3 -I head-clearance-r5-prep.py
Reads assets/, the handoff folder, ~/Desktop/print-ready, and /home/daniebo/.cache/covers-look-p4/shas-r3.json.
Writes only under /home/daniebo/.cache/covers-heads-r5/.
"""
import hashlib
import json
import os

from PIL import Image, ImageDraw

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
A = "/home/daniebo/Desktop/Workbooks/assets"
PR = "/home/daniebo/Desktop/print-ready"
OUT = "/home/daniebo/.cache/covers-heads-r5"
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
UNCHANGED = {"Adventure-7.2", "Adventure-9.3"}
os.makedirs(OUT + "/flat", exist_ok=True)
r3 = json.load(open("/home/daniebo/.cache/covers-look-p4/shas-r3.json"))


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def alpha_info(path):
    im = Image.open(path)
    if "A" in im.getbands():
        lo, hi = im.getchannel("A").getextrema()
        return f"{im.mode} {im.size[0]}x{im.size[1]} alpha {lo}..{hi}"
    return f"{im.mode} {im.size[0]}x{im.size[1]} no alpha"


res = {}
thumbs_f, thumbs_b = [], []
print("book | wide | front | back | handoff=assets (front,back) | print=print-ready | unchanged-vs-r3 front")
for b in BOOKS:
    fp, bp = f"{H}/front/PA-{b}-Front Cover.png", f"{H}/back/PA-{b}-Back Cover.png"
    pp = f"{H}/print/Primary-Advantage-{b}-Cover_PDFX-1a.pdf"
    prp = f"{PR}/Primary-Advantage-{b}-Cover_PDFX-1a.pdf"
    r = {
        "front": sha(fp), "back": sha(bp), "print": sha(pp), "wide": sha(f"{A}/PA-{b}-wide.png"),
        "front_eq_assets": sha(fp) == sha(f"{A}/PA-{b}-Front Cover.png"),
        "back_eq_assets": sha(bp) == sha(f"{A}/PA-{b}-Back Cover.png"),
        "print_eq_print_ready": os.path.exists(prp) and sha(pp) == sha(prp),
        "front_same_as_r3": sha(fp) == r3[b]["front"],
        "wide_same_as_r3": sha(f"{A}/PA-{b}-wide.png") == r3[b]["wide"],
        "wide_mode": alpha_info(f"{A}/PA-{b}-wide.png"),
        "front_mode": alpha_info(fp), "back_mode": alpha_info(bp),
    }
    res[b] = r
    print(f"{b:14s} | {r['wide_mode']} | {r['front_mode']} | {r['back_mode']} | {r['front_eq_assets']},{r['back_eq_assets']} | {r['print_eq_print_ready']} | front same as r3: {r['front_same_as_r3']}, wide same as r3: {r['wide_same_as_r3']}")
    f, k = Image.open(fp).convert("RGB"), Image.open(bp).convert("RGB")
    flat = Image.new("RGB", (2948, 2000))
    flat.paste(k, (0, 0))
    flat.paste(f, (1474, 0))
    flat.save(f"{OUT}/flat/{b}-full.png")
    flat.resize((1474, 1000), Image.LANCZOS).save(f"{OUT}/flat/{b}.png")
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
sheet.save(OUT + "/contact-r5-all11.png")
json.dump(res, open(OUT + "/shas-r5.json", "w"), indent=1)
print("contact sheet", sheet.size, sha(OUT + "/contact-r5-all11.png"))
