"""Look judge S9-10 (Adventure 9.3, fix round 3): which page of the round 2 build (256 pages) equals which page of the round 3 build (254 pages)?

Usage: python3 -I -B look-judge-s9-10-shiftmap.py <old pages dir> <new pages dir>
Hashes every page image (80 dpi, made from the delivered files by Green's look script) of both folders. For each new page it finds the old pages with the same
digest and prints runs of constant shift (old page - new page). New pages that equal no old page are listed (the changed pages). Numbers only.
For the changed pages with no equal old page it also prints the best old page by pixel difference (mean absolute grey difference, 0 to 255) among old pages
new-1 to new+2, so a moved page and a changed page can be told apart.
"""
import hashlib
import os
import sys
from PIL import Image, ImageChops


def digest(path):
    """sha256 of a file."""
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def main():
    old_dir, new_dir = sys.argv[1:3]
    old = sorted(f for f in os.listdir(old_dir) if f.endswith('.png'))
    new = sorted(f for f in os.listdir(new_dir) if f.endswith('.png'))
    od = {}
    for i, f in enumerate(old, start=1):
        od.setdefault(digest(os.path.join(old_dir, f)), []).append(i)
    runs = []
    changed = []
    for j, f in enumerate(new, start=1):
        d = digest(os.path.join(new_dir, f))
        cand = od.get(d, [])
        if not cand:
            changed.append(j)
            continue
        shift = min(cand, key=lambda c: abs(c - j)) - j
        if runs and runs[-1][2] == shift and runs[-1][1] == j - 1:
            runs[-1][1] = j
        else:
            runs.append([j, j, shift])
    print('old pages', len(old), 'new pages', len(new))
    print('runs of equal pages (new first, new last, old minus new):')
    for a, b, s in runs:
        print(f'  new {a}-{b} equal old {a + s}-{b + s} (shift {s:+d})')
    print('new pages equal to no old page:', changed)
    summary = []
    for j in changed:
        im = Image.open(os.path.join(new_dir, new[j - 1])).convert('L')
        best = None
        for o in range(max(1, j - 1), min(len(old), j + 2) + 1):
            io = Image.open(os.path.join(old_dir, old[o - 1])).convert('L')
            if io.size != im.size:
                continue
            diff = ImageChops.difference(im, io)
            hist = diff.histogram()
            tot = sum(hist)
            mean = sum(i * c for i, c in enumerate(hist)) / tot
            if best is None or mean < best[1]:
                best = (o, mean)
        if best:
            summary.append((j, best[0], best[1]))
    print('best old page of each changed new page, summarised (shift = old minus new; mean grey difference under 0.30 means the page number or the score box band only):')
    shifts = {}
    for j, o, m in summary:
        shifts.setdefault(o - j, []).append(j)
    for s, js in sorted(shifts.items()):
        print(f'  shift {s:+d}: new pages {js[0]}-{js[-1]} ({len(js)} pages)')
    print('changed pages with mean grey difference of 0.30 or more:')
    for j, o, m in summary:
        if m >= 0.30:
            print(f'  new page {j} against old page {o}: mean {m:.2f}')
    print('score box pages (mean between 0.15 and 0.30):', [j for j, o, m in summary if 0.15 <= m < 0.30])


if __name__ == '__main__':
    main()
