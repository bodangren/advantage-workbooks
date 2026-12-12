"""Look judge S6 analysis (track primary_v2_look_20261020, gate S6-V10, task S6.F4).

Reads the 80 dpi rasters of the delivered Quest 5 book (made by the Green role in the scratch cache),
and writes a table with the last content row, the blank space below it, and the largest internal gap
for each page. Prints counts and page numbers only. It reads no Thai text and prints none.

Usage: python3 -I -B look-judge-s6-analyze.py <pages-dir> <out-tsv>
"""

import os
import sys

from PIL import Image

DPI = 80.0
MM_PER_PX = 25.4 / DPI
FOOT_Y = 828          # the page number sits at about y 846; rows from here on are the footer zone
INK = 235             # a grey value below this counts as ink


def rows_with_ink(img):
    """The set of row numbers that hold at least one ink pixel, outside the footer zone."""
    w, h = img.size
    px = img.load()
    rows = []
    for y in range(h):
        if y >= FOOT_Y:
            break
        hit = 0
        for x in range(w):
            if px[x, y] < INK:
                hit += 1
                if hit >= 2:
                    break
        if hit >= 2:
            rows.append(y)
    return rows


def analyse(path):
    """The numbers of one page."""
    img = Image.open(path).convert('L')
    w, h = img.size
    rows = rows_with_ink(img)
    if not rows:
        return dict(h=h, first=None, last=None, blank_page=100.0, blank_body=100.0, biggest_gap=h * MM_PER_PX, gap_at=0)
    first, last = rows[0], rows[-1]
    biggest, gap_at = 0, 0
    for a, b in zip(rows, rows[1:]):
        if b - a > biggest:
            biggest, gap_at = b - a, a
    body_top, body_bottom = 60, FOOT_Y
    blank_body = 100.0 * max(0, body_bottom - last) / (body_bottom - body_top)
    return dict(
        h=h,
        first=first,
        last=last,
        blank_page=100.0 * (h - last) / h,
        blank_body=blank_body,
        biggest_gap=biggest * MM_PER_PX,
        gap_at=gap_at,
    )


def main():
    pages_dir, out = sys.argv[1], sys.argv[2]
    names = sorted(n for n in os.listdir(pages_dir) if n.startswith('page-') and n.endswith('.png'))
    lines = ['page\tfirst_mm\tlast_mm\tblank_pct_of_page\tblank_pct_of_body\tbiggest_internal_gap_mm\tgap_after_mm']
    for name in names:
        n = int(name[5:8])
        r = analyse(os.path.join(pages_dir, name))
        if r['first'] is None:
            lines.append(f'{n}\t-\t-\t100.0\t100.0\t-\t-')
            continue
        lines.append('\t'.join([
            str(n),
            f"{r['first'] * MM_PER_PX:.1f}",
            f"{r['last'] * MM_PER_PX:.1f}",
            f"{r['blank_page']:.1f}",
            f"{r['blank_body']:.1f}",
            f"{r['biggest_gap']:.1f}",
            f"{r['gap_at'] * MM_PER_PX:.1f}",
        ]))
    with open(out, 'w') as fh:
        fh.write('\n'.join(lines) + '\n')
    print(f'pages analysed {len(names)}; written {out}')


if __name__ == '__main__':
    main()
