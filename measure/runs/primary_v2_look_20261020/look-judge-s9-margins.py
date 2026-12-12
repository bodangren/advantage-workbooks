"""Look judge S9 (track primary_v2_look_20261020, gate S9-V10): left and right ink margins of every page.

Usage: python3 -I -B look-judge-s9-margins.py <raster-dir> [dpi]
For each page raster it finds the leftmost and rightmost ink column (grey value under 235) in the body rows
(from 10 mm to 263 mm) and prints the pages whose margin is under 18 mm, plus the minimum and maximum margins of the
other pages. A picture or a box cut by the page edge, or text pushed out of the column, shows here. Numbers only.
"""

import os
import re
import sys

from PIL import Image


def margins(path, dpi):
    """Left and right ink margin in mm."""
    mm = 25.4 / dpi
    im = Image.open(path).convert('L')
    w, h = im.size
    y0, y1 = int(10 / mm), int(263 / mm)
    mask = im.crop((0, y0, w, y1)).point(lambda v: 255 if v < 235 else 0)
    box = mask.getbbox()                                # (left, top, right, bottom) of the ink
    if box is None:
        return None, None
    return box[0] * mm, (w - box[2]) * mm


def main():
    rdir = sys.argv[1]
    dpi = float(sys.argv[2]) if len(sys.argv) > 2 else 120.0
    files = sorted(f for f in os.listdir(rdir) if f.endswith('.png'))
    rows = []
    for f in files:
        p = int(re.search(r'-(\d+)\.png$', f).group(1))
        l, r = margins(os.path.join(rdir, f), dpi)
        rows.append((p, l, r))
    tight = [(p, round(l, 1), round(r, 1)) for p, l, r in rows if l is not None and (l < 18 or r < 18)]
    print('pages analysed', len(rows))
    print('pages with a margin under 18 mm (page, left mm, right mm):', tight)
    ok = [(l, r) for p, l, r in rows if l is not None and not (l < 18 or r < 18)]
    print('other pages: left margin min %.1f max %.1f mm; right margin min %.1f max %.1f mm' % (min(a for a, _ in ok), max(a for a, _ in ok), min(b for _, b in ok), max(b for _, b in ok)))
    blank = [p for p, l, r in rows if l is None]
    print('pages with no ink in the body rows:', blank)


if __name__ == '__main__':
    main()
