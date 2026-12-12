"""Look judge S6 (track primary_v2_look_20261020, gate S6-V10): old page against new page, 150 dpi.

Pairs: new page p with old page p + 2 (the preface of 2 pages is gone), and new page 2 with old page 4.
It masks the footer strip (the page number) and reports, for each pair, the count of differing pixels
(more than 24 grey levels), the bounding boxes of the difference in mm (merged by rows), and the same
numbers after the best shift of at most 2 pixels in x and y is applied to each box. It prints counts,
page numbers and mm only. It reads no Thai text and prints none.

Usage: python3 -I -B look-judge-s6-pairdiff.py <raster-dir> <new-pages-csv or all> [dpi]
"""

import os
import sys

from PIL import Image, ImageChops

DPI = 150.0
MM = 25.4 / DPI
FOOT_FRAC = 828.0 / 898.0      # rows below this fraction of the page height hold the page number
THRESH = 24


def load(path):
    """The grey image of one page."""
    return Image.open(path).convert('L')


def diff_boxes(a, b, foot_cut):
    """The mask of differing pixels above the footer cut, plus row-merged bounding boxes."""
    d = ImageChops.difference(a, b).point(lambda v: 255 if v > THRESH else 0)
    w, h = d.size
    d = d.crop((0, 0, w, foot_cut))
    count = 0
    px = d.load()
    rows = {}
    for y in range(d.size[1]):
        xs = [x for x in range(w) if px[x, y]]
        if xs:
            count += len(xs)
            rows[y] = (min(xs), max(xs), len(xs))
    boxes = []
    cur = None
    for y in sorted(rows):
        x0, x1, n = rows[y]
        if cur and y - cur[3] <= 12:
            cur = [min(cur[0], x0), min(cur[1], y) if False else cur[1], max(cur[2], x1), y, cur[4] + n]
            cur[1] = cur[1]
        else:
            if cur:
                boxes.append(cur)
            cur = [x0, y, x1, y, n]
        # keep the first y of the box in cur[1]
    if cur:
        boxes.append(cur)
    return count, boxes


def best_shift(a, b, box, foot_cut):
    """The shift (dx, dy), at most 2 px, that gives the fewest differing pixels inside the box."""
    x0, y0, x1, y1 = box[0] - 4, box[1] - 4, box[2] + 4, box[3] + 4
    x0, y0 = max(0, x0), max(0, y0)
    x1, y1 = min(a.size[0], x1), min(foot_cut, y1)
    best = None
    for dx in range(-2, 3):
        for dy in range(-2, 3):
            ca = a.crop((x0, y0, x1, y1))
            cb = b.crop((x0 + dx, y0 + dy, x1 + dx, y1 + dy))
            if cb.size != ca.size:
                continue
            d = ImageChops.difference(ca, cb).point(lambda v: 1 if v > THRESH else 0)
            n = sum(d.getdata())
            if best is None or n < best[0]:
                best = (n, dx, dy)
    return best


def main():
    global DPI, MM
    root = sys.argv[1]
    if sys.argv[2] == 'all':
        pages = list(range(2, 228))
    else:
        pages = [int(p) for p in sys.argv[2].split(',')]
    if len(sys.argv) > 3:
        DPI = float(sys.argv[3])
        MM = 25.4 / DPI
    print('pair\tdiff_px_above_footer\tpct\tboxes(x0-x1 mm, y0-y1 mm, px)\tbest_shift(px_left,dx,dy)')
    for p in pages:
        old_p = 4 if p == 2 else p + 2
        na = os.path.join(root, 'new', f'p-{p:03d}.png')
        oa = os.path.join(root, 'old', f'p-{old_p:03d}.png')
        if not (os.path.exists(na) and os.path.exists(oa)):
            print(f'{p}/{old_p}\tmissing')
            continue
        new, old = load(na), load(oa)
        if new.size != old.size:
            print(f'{p}/{old_p}\tsize differs {new.size} {old.size}')
            continue
        foot_cut = int(new.size[1] * FOOT_FRAC)
        count, boxes = diff_boxes(new, old, foot_cut)
        total = new.size[0] * foot_cut
        desc = []
        for bx in boxes[:6]:
            sh = best_shift(new, old, bx, foot_cut)
            desc.append(
                f'[x {bx[0] * MM:.1f}-{bx[2] * MM:.1f}, y {bx[1] * MM:.1f}-{bx[3] * MM:.1f}, {bx[4]}px, shift {sh[1]},{sh[2]} leaves {sh[0]}]')
        extra = f' (+{len(boxes) - 6} more)' if len(boxes) > 6 else ''
        print(f'{p}/{old_p}\t{count}\t{100.0 * count / total:.4f}\t{" ".join(desc)}{extra}')


if __name__ == '__main__':
    main()
