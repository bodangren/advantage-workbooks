"""Acceptance P4: handoff PNGs equal assets/ at the audited head; handoff PDFs pass the make-pdfx checks.

Usage: python3 -I phase-acceptance-p4-handoff-check.py <handoff dir> <clone dir>
Prints only ASCII facts: sha256 prefixes, sizes, pdfinfo and pdffonts facts. No Thai.
"""
import hashlib
import re
import subprocess
import sys
from pathlib import Path

handoff = Path(sys.argv[1])
clone = Path(sys.argv[2])
BOOKS = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1",
         "Adventure-8.2", "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


try:
    from PIL import Image
except Exception:  # pragma: no cover
    Image = None

fails = []
print("== PNGs: handoff vs assets/ at the audited head ==")
for book in BOOKS:
    for side, sub in (("Front", "front"), ("Back", "back")):
        name = f"PA-{book}-{side} Cover.png"
        h = handoff / sub / name
        a = clone / "assets" / name
        ok = h.exists() and a.exists() and sha(h) == sha(a)
        dims = ""
        if Image and h.exists():
            with Image.open(h) as im:
                dims = f"{im.size[0]}x{im.size[1]} {im.mode}"
        print(f"{'OK  ' if ok else 'FAIL'} {name} {sha(h)[:12] if h.exists() else '-'} {dims}")
        if not ok:
            fails.append(name)
        if dims and dims != "1474x2000 RGB":
            fails.append(f"{name} dims {dims}")

print("== PDFs: pdfinfo and pdffonts ==")
for book in BOOKS:
    pdf = handoff / "print" / f"Primary-Advantage-{book}-Cover_PDFX-1a.pdf"
    info = subprocess.run(["pdfinfo", "-box", str(pdf)], capture_output=True, text=True).stdout
    fonts = subprocess.run(["pdffonts", str(pdf)], capture_output=True, text=True).stdout
    pages = re.search(r"^Pages:\s+(\d+)", info, re.M)
    size = re.search(r"^Page size:\s+([\d.]+) x ([\d.]+) pts", info, re.M)
    media = re.search(r"^MediaBox:\s+(.*)$", info, re.M)
    trim = re.search(r"^TrimBox:\s+(.*)$", info, re.M)
    rows = [l for l in fonts.splitlines()[2:] if l.strip()]
    type3 = [l for l in rows if re.search(r"\bType 3\b", l)]
    emb_bad = []
    for l in rows:
        m = re.search(r"\s(yes|no)\s+(yes|no)\s+(yes|no)\s+\d+\s+\d+\s*$", l)
        if not m or m.group(1) != "yes":
            emb_bad.append(l)
    names = sorted({l.split()[0].split("+")[-1] for l in rows})
    good = bool(pages and pages.group(1) == "2" and size and abs(float(size.group(1)) - 594.96) < 0.01
                and abs(float(size.group(2)) - 808.08) < 0.01 and not type3 and not emb_bad and rows)
    print(f"{'OK  ' if good else 'FAIL'} {pdf.name}: pages={pages.group(1) if pages else '?'} "
          f"size={size.group(1) + 'x' + size.group(2) if size else '?'} media={media.group(1) if media else '?'} "
          f"trim={trim.group(1) if trim else '?'} fonts={len(rows)} type3={len(type3)} notEmbedded={len(emb_bad)} names={names}")
    if not good:
        fails.append(pdf.name)

print("== result ==")
print("FAILS:", fails if fails else "none")
sys.exit(1 if fails else 0)
