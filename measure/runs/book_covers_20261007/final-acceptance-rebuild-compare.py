#!/usr/bin/env python3
"""Final acceptance of book_covers_20261007: compare the rebuilt older covers with assets/ and print-ready.

Run with: python3 -I final-acceptance-rebuild-compare.py   (after final-acceptance-rebuild.sh)
Reads /home/daniebo/.cache/covers-final/older and writes page renders to /home/daniebo/.cache/covers-final/render.
Prints numbers and file names only (no Thai).
"""
import hashlib
import os
import subprocess
import sys

from PIL import Image, ImageChops, ImageStat

REPO = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-final/older"
RENDER = "/home/daniebo/.cache/covers-final/render"
LIVE = os.path.expanduser("~/Desktop/print-ready")
os.makedirs(RENDER, exist_ok=True)
fails = []


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for c in iter(lambda: f.read(1 << 20), b""):
            h.update(c)
    return h.hexdigest()


def report(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + (": " + detail if detail else ""))
    if not ok:
        fails.append(name)


def meandiff(a, b):
    ia, ib = Image.open(a).convert("RGB"), Image.open(b).convert("RGB")
    if ia.size != ib.size:
        return None, f"size {ia.size} vs {ib.size}"
    d = ImageChops.difference(ia, ib)
    st = ImageStat.Stat(d)
    return sum(st.mean) / 3.0, ""


def pixel_equal(a, b):
    ia, ib = Image.open(a).convert("RGBA"), Image.open(b).convert("RGBA")
    return ia.size == ib.size and ia.tobytes() == ib.tobytes()


# The QR window of a back page at 100 dpi (827 x 1123 render): x 540-685, y 925-1070.
QR_BOX = (540, 925, 685, 1070)

books = {"origins-1": "Origins-1", "origins-2": "Origins-2", "origins-3.1": "Origins-3.1",
         "origins-3.2": "Origins-3.2", "quest-4": "Quest-4"}
# Backs: byte-equal to assets/ (the approved back PNGs of 2026-10-07).
for _id, stem in books.items():
    new = os.path.join(OUT, f"PA-{stem}-Back Cover.png")
    old = os.path.join(REPO, "assets", f"PA-{stem}-Back Cover.png")
    if not os.path.exists(new):
        report(f"{stem} back rebuilt", False, "missing")
        continue
    report(f"{stem} back PNG pixel-equal to assets/ (rebuild at HEAD vs 2026-10-07; PNG bytes differ by encoder)", pixel_equal(new, old),
           f"bytes equal: {sha(new) == sha(old)}")
# Quest 4 front (generated; approved 2026-10-07): pixel-equal.
new = os.path.join(OUT, "PA-Quest-4-Front Cover.png")
old = os.path.join(REPO, "assets", "PA-Quest-4-Front Cover.png")
report("Quest-4 front PNG pixel-equal to assets/ (approved 2026-10-07)", os.path.exists(new) and pixel_equal(new, old),
       f"bytes equal: {os.path.exists(new) and sha(new) == sha(old)}")
# R3: rebuilt fronts against the Canva fronts that assets/ holds (mean absolute difference per channel, 1474 x 2000).
for stem, plan_note in (("Origins-2", "plan: title band 27.0, page otherwise equal"),
                        ("Origins-3.1", "plan: title band 26.9, page otherwise equal"),
                        ("Origins-3.2", "plan: page 11.7, title band 14.8")):
    new = os.path.join(OUT, f"PA-{stem}-Front Cover.png")
    old = os.path.join(REPO, "assets", f"PA-{stem}-Front Cover.png")
    if not os.path.exists(new):
        report(f"R3 {stem} front rebuilt", False, "missing")
        continue
    m, why = meandiff(new, old)
    print(f"INFO R3 {stem} front vs Canva PNG: page mean abs diff per channel {m if m is None else round(m, 2)} {why} ({plan_note})")
    report(f"R3 {stem} front is 1474 x 2000 RGB", Image.open(new).size == (1474, 2000) and Image.open(new).mode == "RGB")
# PDFs: the rebuilt Origins 3.2 and Quest 4 against the live October printer files, page by page at 100 dpi.
for stem in ("Origins-3.2", "Quest-4"):
    new = os.path.join(OUT, f"Primary-Advantage-{stem}-Cover_PDFX-1a.pdf")
    old = os.path.join(LIVE, f"Primary-Advantage-{stem}-Cover_PDFX-1a.pdf")
    if not os.path.exists(new):
        report(f"{stem} PDF rebuilt", False, "missing")
        continue
    for tag, src in (("new", new), ("old", old)):
        subprocess.run(["pdftoppm", "-r", "100", "-png", src, os.path.join(RENDER, f"{stem}-{tag}")], check=True)
    boxes = {}
    for page in (1, 2):
        a = Image.open(os.path.join(RENDER, f"{stem}-new-{page}.png")).convert("RGB")
        b = Image.open(os.path.join(RENDER, f"{stem}-old-{page}.png")).convert("RGB")
        d = ImageChops.difference(a, b)
        boxes[page] = d.getbbox()
        print(f"INFO {stem} PDF page {page} 100 dpi: diff bbox {boxes[page]}")
    report(f"{stem} rebuilt PDF page 1 (front) is pixel-equal to the October printer file", boxes[1] is None, str(boxes[1]))
    inside = boxes[2] is not None and boxes[2][0] >= QR_BOX[0] and boxes[2][1] >= QR_BOX[1] and boxes[2][2] <= QR_BOX[2] and boxes[2][3] <= QR_BOX[3]
    report(f"{stem} rebuilt PDF page 2 (back) differs from the October printer file only inside the QR window", inside, str(boxes[2]))
    print(f"INFO {stem}: the October printer file carries the LINE QR; the rebuild from the repo carries the kit QR (see final-acceptance-qr-check.mjs)")
# Page facts of the five rebuilt PDFs.
for stem in books.values():
    p = os.path.join(OUT, f"Primary-Advantage-{stem}-Cover_PDFX-1a.pdf")
    if not os.path.exists(p):
        report(f"{stem} PDF rebuilt", False, "missing")
        continue
    info = subprocess.run(["pdfinfo", p], capture_output=True, text=True).stdout
    pages = [l for l in info.splitlines() if l.startswith("Pages:")]
    size = [l for l in info.splitlines() if l.startswith("Page size:")]
    report(f"{stem} PDF has 2 pages at 594.96 x 808.08 pt", "2" in pages[0] and "594.96 x 808.08" in size[0], (pages + size)[0] + " / " + (pages + size)[-1])
print()
print(f"RESULT {'PASS' if not fails else 'FAIL'}: {len(fails)} fail(s)")
sys.exit(1 if fails else 0)
