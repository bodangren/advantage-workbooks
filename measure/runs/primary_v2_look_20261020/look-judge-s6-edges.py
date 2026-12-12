"""Look judge S6: where does a coloured page area start and end (title page band check)?

Usage: python3 -I -B look-judge-s6-edges.py <pdf> <page> <dpi> <scratch>
Renders the page, then prints for the left column, the middle column and the right column the first and last row
(in mm) that is not white, and the first and last column (in mm) of the middle row. Numbers only.
"""

import os
import subprocess
import sys

from PIL import Image


def main():
    pdf, page, dpi, scratch = sys.argv[1], int(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
    os.makedirs(scratch, exist_ok=True)
    prefix = os.path.join(scratch, 'edge')
    subprocess.run(['pdftoppm', '-r', str(dpi), '-f', str(page), '-l', str(page), '-png', '-singlefile', pdf, prefix], check=True)
    im = Image.open(prefix + '.png').convert('L')
    os.remove(prefix + '.png')
    w, h = im.size
    mm = 25.4 / dpi
    px = im.load()

    def run(points):
        ys = [y for y in points if px[0, y] >= 0]
        return ys

    for label, x in (('left column', 2), ('middle column', w // 2), ('right column', w - 3)):
        col = [px[x, y] for y in range(h)]
        nonwhite = [y for y, v in enumerate(col) if v < 245]
        print(f'{label}: first non-white row {nonwhite[0] * mm:.1f} mm, last {nonwhite[-1] * mm:.1f} mm' if nonwhite else f'{label}: all white')
    row = [px[x, h // 2] for x in range(w)]
    nonwhite = [x for x, v in enumerate(row) if v < 245]
    print(f'middle row: first non-white column {nonwhite[0] * mm:.1f} mm, last {nonwhite[-1] * mm:.1f} mm' if nonwhite else 'middle row: all white')
    print(f'page size {w * mm:.1f} x {h * mm:.1f} mm')


if __name__ == '__main__':
    main()
