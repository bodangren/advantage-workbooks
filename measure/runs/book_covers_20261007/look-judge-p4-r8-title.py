"""Look judge p4 r8 (run 10505): the book-name card and the title text of the 11 fronts, before (4f81ded2) and after (c964535c).

The title text and the card were not to change (r8 moved the level bar, the level number, and the logo only).
For each book, the front PNG of the commit before r8 (4f81ded2) against the front PNG at c964535c:
  - card interior (rows 1740..1880, x 270..1204: the opaque plate with the title text): count of pixels that differ at all, and the max channel difference;
  - the whole lower strip (rows 1600..2000): the same two numbers (differs where the art shows around the card in the 9 books whose art changed);
  - for Adventure 7.2 and 9.3 (same art) the lower strip must be identical (0 pixels).
Run with: python3 -I look-judge-p4-r8-title.py
Reads git blobs (git show) and does not write. Prints only.
"""
import io
import subprocess

from PIL import Image, ImageChops

ROOT = "/home/daniebo/Desktop/Workbooks"
BOOKS = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2",
         "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]


def blob(rev, b):
    data = subprocess.run(["git", "-C", ROOT, "show", f"{rev}:assets/PA-{b}-Front Cover.png"], capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(data)).convert("RGB")


def stat(a, b, box):
    d = ImageChops.difference(a.crop(box), b.crop(box))
    ext = d.getextrema()
    mx = max(e[1] for e in ext)
    n = sum(1 for v in d.convert("L").getdata() if v > 0)
    return n, mx


def main():
    for b in BOOKS:
        old, new = blob("4f81ded2", b), blob("c964535c", b)
        ni, mi = stat(old, new, (270, 1740, 1204, 1880))
        nl, ml = stat(old, new, (0, 1600, 1474, 2000))
        print(f"{b:14s} card interior differing px {ni:6d} (max {mi:3d}) | lower strip differing px {nl:7d} (max {ml:3d})", flush=True)


main()
