"""Acceptance P4: the files the look judge r3 hashed equal the files at the audited head and in the handoff.

Usage: python3 -I phase-acceptance-p4-judge-hash-check.py <look-judge-p4-r3 json> <clone dir> <handoff dir>
"""
import hashlib
import json
import sys
from pathlib import Path

judge = json.load(open(sys.argv[1], encoding="utf-8"))
clone, handoff = Path(sys.argv[2]), Path(sys.argv[3])


def sha(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


files = judge["files"]
print("keys of files:", list(files.keys()))
bad = []
n = 0
for kind, per_book in files.items():
    if not isinstance(per_book, dict):
        continue
    for book, h in per_book.items():
        if not isinstance(h, str) or len(h) != 64:
            continue
        if kind == "front_png":
            p = clone / "assets" / f"PA-{book}-Front Cover.png"
        elif kind == "back_png":
            p = clone / "assets" / f"PA-{book}-Back Cover.png"
        elif kind in ("print_pdf", "pdf", "print"):
            p = handoff / "print" / f"Primary-Advantage-{book}-Cover_PDFX-1a.pdf"
        else:
            print("skip kind", kind)
            continue
        n += 1
        ok = p.exists() and sha(p) == h
        if not ok:
            bad.append((kind, book))
print(f"hashes compared: {n}; mismatches: {len(bad)} {bad if bad else ''}")
sys.exit(1 if bad or n == 0 else 0)
