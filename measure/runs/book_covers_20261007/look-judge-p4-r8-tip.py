"""Look judge p4 r8 (run 10505): the head top of one hero as a pixel table, to state a number and an error.

Usage: python3 -I look-judge-p4-r8-tip.py <book> <x0> <x1> <y0> <y1> [dark_luma]
For each column x0..x1 it prints the first row (from y0 down to y1) whose luma is below dark_luma (default 70; the hair
outline is near black or dark brown) and the luma of the 3 rows above and below it, then the topmost such row over all
columns. Reads assets/PA-<book>-Front Cover.png. Prints only; writes nothing.
"""
import sys

from PIL import Image

book, x0, x1, y0, y1 = sys.argv[1], *map(int, sys.argv[2:6])
dark = int(sys.argv[6]) if len(sys.argv) > 6 else 70
im = Image.open(f"/home/daniebo/Desktop/Workbooks/assets/PA-{book}-Front Cover.png").convert("RGB")
px = im.load()


def luma(p):
    return round(0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2])


best = None
for x in range(x0, x1 + 1):
    first = None
    for y in range(y0, y1 + 1):
        if luma(px[x, y]) < dark:
            first = y
            break
    if first is not None:
        col = [luma(px[x, y]) for y in range(first - 3, first + 4)]
        print(f"x {x}: first dark row {first}  luma rows {first-3}..{first+3}: {col}")
        if best is None or first < best[0]:
            best = (first, x)
print("topmost dark row over the columns:", best)
