"""Look judge p4 r8 delta (run 10648): product-state proof at 9ee54ea3.

Run with: python3 -I look-judge-p4-r8-9ee54ea3-state.py
Compares assets/, the r8 handoff folder, and git blobs at 9ee54ea3 with the sha256 values of round 1
(look-judge-p4-r8-c964535c.json). Writes nothing.
"""
import hashlib
import json
import os
import subprocess

ROOT = "/home/daniebo/Desktop/Workbooks"
H = os.path.expanduser("~/Desktop/handoff/levels-5-9-covers-r8-2026-12-12")
BOOKS = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2",
         "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for c in iter(lambda: f.read(1 << 20), b""):
            h.update(c)
    return h.hexdigest()


def gitsha(rev, path):
    g = subprocess.run(["git", "show", f"{rev}:{path}"], cwd=ROOT, capture_output=True)
    return hashlib.sha256(g.stdout).hexdigest() if g.returncode == 0 else None


r1 = json.load(open(f"{ROOT}/measure/runs/book_covers_20261007/look-judge-p4-r8-c964535c.json"))
hc = json.load(open(f"{ROOT}/measure/runs/book_covers_20261007/head-clearance-r8-97b49484.json"))
print("head-clearance-r8 keys:", list(hc.keys())[:40])
allok = True
for b in BOOKS:
    a = sha(f"{ROOT}/assets/PA-{b}-Front Cover.png")
    hh = sha(f"{H}/front/PA-{b}-Front Cover.png")
    r = r1["files"]["front_png"][b]
    w = sha(f"{ROOT}/assets/PA-{b}-wide.png")
    rw = r1["files"]["wide_png_assets"][b]
    p = sha(f"{H}/print/Primary-Advantage-{b}-Cover_PDFX-1a.pdf")
    rp = r1["files"]["print_pdf"][b]
    gs = gitsha("9ee54ea3", f"assets/PA-{b}-Front Cover.png")
    gw = gitsha("9ee54ea3", f"assets/PA-{b}-wide.png")
    row = (a == r, hh == a, gs == a, w == rw, gw == w, p == rp)
    allok &= all(row)
    print(b, "front==r1", row[0], "handoff==assets", row[1], "git9ee==assets", row[2], "wide==r1", row[3],
          "wide git9ee==assets", row[4], "pdf==r1", row[5])
print("ALL OK" if allok else "MISMATCH")
