"""Acceptance P4: the 11 covers rebuilt from the audited head code equal the committed assets and the handoff PDFs.

Usage: python3 -I phase-acceptance-p4-rebuild-compare.py <rebuild dir> <clone dir> <handoff dir> <scratch dir>
PNG: sha256 equal, else the maximum and mean per-channel pixel difference.
PDF: pdftoppm at 100 dpi of page 1 and 2 of the rebuilt PDF against the handoff PDF; mean absolute difference.
Chrome stamps no date into the page content, but the PDF/X file has a trailer id and dates, so bytes can differ.
ASCII output only.
"""
import hashlib
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageStat

rebuild, clone, handoff, scratch = (Path(a) for a in sys.argv[1:5])
scratch.mkdir(parents=True, exist_ok=True)
BOOKS = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1",
         "Adventure-8.2", "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


bad = []
print("== PNG: rebuilt vs committed (assets/ at the audited head) ==")
for b in BOOKS:
    for side in ("Front", "Back"):
        n = f"PA-{b}-{side} Cover.png"
        r, c = rebuild / "png" / n, clone / "assets" / n
        if sha(r) == sha(c):
            print(f"IDENTICAL {n}")
            continue
        ia, ib = Image.open(r).convert("RGB"), Image.open(c).convert("RGB")
        if ia.size != ib.size:
            print(f"FAIL {n} size {ia.size} vs {ib.size}")
            bad.append(n)
            continue
        diff = ImageChops.difference(ia, ib)
        extrema = diff.getextrema()
        mx = max(e[1] for e in extrema)
        mean = sum(ImageStat.Stat(diff).mean) / 3
        ok = mx <= 3 and mean < 0.05
        print(f"{'NEAR ' if ok else 'FAIL '} {n} bytes differ; max channel diff {mx}, mean {mean:.4f}")
        if not ok:
            bad.append(n)

print("== PDF: rebuilt vs handoff, page images at 100 dpi ==")
for b in BOOKS:
    name = f"Primary-Advantage-{b}-Cover_PDFX-1a.pdf"
    r, h = rebuild / "print" / name, handoff / "print" / name
    if sha(r) == sha(h):
        print(f"IDENTICAL {name}")
        continue
    vals = []
    for tag, pdf in (("r", r), ("h", h)):
        subprocess.run(["pdftoppm", "-r", "100", "-png", str(pdf), str(scratch / f"{b}-{tag}")], check=True)
    for page in (1, 2):
        ia = Image.open(scratch / f"{b}-r-{page}.png").convert("RGB")
        ib = Image.open(scratch / f"{b}-h-{page}.png").convert("RGB")
        diff = ImageChops.difference(ia, ib)
        vals.append((max(e[1] for e in diff.getextrema()), sum(ImageStat.Stat(diff).mean) / 3))
    ok = all(m <= 6 and mean < 0.1 for m, mean in vals)
    print(f"{'NEAR ' if ok else 'FAIL '} {name} bytes differ; page1 max {vals[0][0]} mean {vals[0][1]:.4f}; page2 max {vals[1][0]} mean {vals[1][1]:.4f}")
    if not ok:
        bad.append(name)

print("FAILS:", bad if bad else "none")
sys.exit(1 if bad else 0)
