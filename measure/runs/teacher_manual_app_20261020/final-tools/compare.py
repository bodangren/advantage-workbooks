"""Per-page text comparison of two PDFs. Prints page numbers and counts only, never page text.

Usage: python3 -I compare.py <a.pdf> <b.pdf>
"""
import re
import subprocess
import sys

CJK = re.compile(r"[一-鿿㐀-䶿]")


def pages(path: str) -> int:
    out = subprocess.run(["pdfinfo", path], capture_output=True, text=True, check=True).stdout
    return int(re.search(r"^Pages:\s+(\d+)", out, re.M).group(1))


def text(path: str, n: int) -> str:
    return subprocess.run(["pdftotext", "-f", str(n), "-l", str(n), "-layout", path, "-"], capture_output=True, text=True, check=True).stdout


def norm(s: str) -> str:
    return re.sub(r"\s+", "", s)


def main() -> int:
    a, b = sys.argv[1], sys.argv[2]
    pa, pb = pages(a), pages(b)
    print(f"pages a={pa} b={pb}")
    exact, ws, flat = [], [], []
    for n in range(1, min(pa, pb) + 1):
        ta, tb = text(a, n), text(b, n)
        if ta != tb:
            exact.append(n)
        if re.sub(r"[ \t]+", " ", ta).strip() != re.sub(r"[ \t]+", " ", tb).strip():
            ws.append(n)
        if norm(ta) != norm(tb):
            flat.append(n)
    print("differ exact:", exact)
    print("differ whitespace-collapsed:", ws)
    print("differ ignoring all whitespace:", flat)
    print("cjk chars a:", sum(len(CJK.findall(text(a, n))) for n in range(1, pa + 1)), "b:", sum(len(CJK.findall(text(b, n))) for n in range(1, pb + 1)))
    return 0


sys.exit(main())
