"""Look judge S9 analysis (track primary_v2_look_20261020, gate S9-V10), blank space of every page.

Reads the 120 dpi rasters of the delivered book (made by look-judge-s9-render.sh in the scratch cache) and writes a table
with the first ink row, the last ink row above the footer zone, the blank space below it (percent of the page height
and mm), and the largest internal gap. Footer zone: y from 263 mm (the page number). Prints counts and page numbers only. It reads no text and prints none.

Usage: python3 -I -B look-judge-s9-analyze.py <raster-dir> <out-tsv> [dpi]
"""

import os
import re
import sys

from PIL import Image

PAGE_H_MM = 285.0
FOOT_MM = 263.0      # ink from this y down is the footer zone (page number at about 268 mm; S6 used 828 px at 80 dpi)
INK = 235            # a grey value below this counts as ink


def analyse(path, dpi):
    """The numbers of one page."""
    mm = 25.4 / dpi
    im = Image.open(path).convert('L')
    w, h = im.size
    foot = int(FOOT_MM / mm)
    data = im.point(lambda v: 1 if v < INK else 0).tobytes()
    idx = [y for y in range(foot) if data[y * w:(y + 1) * w].count(1) >= 2]
    if not idx:
        return dict(first=None, last=None, blank_pct=100.0, blank_mm=PAGE_H_MM, gap_mm=PAGE_H_MM, gap_at_mm=0.0)
    first, last = idx[0], idx[-1]
    gap, gap_at = 0, 0
    for a, b in zip(idx, idx[1:]):
        if b - a > gap:
            gap, gap_at = b - a, a
    blank_mm = PAGE_H_MM - last * mm
    return dict(first=first * mm, last=last * mm, blank_pct=100.0 * blank_mm / PAGE_H_MM, blank_mm=blank_mm, gap_mm=gap * mm, gap_at_mm=gap_at * mm)


def main():
    rdir, out = sys.argv[1], sys.argv[2]
    dpi = float(sys.argv[3]) if len(sys.argv) > 3 else 120.0
    files = sorted(f for f in os.listdir(rdir) if f.endswith('.png'))
    rows = []
    for f in files:
        p = int(re.search(r'-(\d+)\.png$', f).group(1))
        a = analyse(os.path.join(rdir, f), dpi)
        rows.append((p, a))
    with open(out, 'w', encoding='utf-8') as fh:
        fh.write('page\tfirst_ink_mm\tlast_ink_mm\tblank_pct\tblank_mm\tbiggest_gap_mm\tgap_at_mm\n')
        for p, a in rows:
            fh.write(f"{p}\t{a['first']:.1f}\t{a['last']:.1f}\t{a['blank_pct']:.1f}\t{a['blank_mm']:.1f}\t{a['gap_mm']:.1f}\t{a['gap_at_mm']:.1f}\n")
    over = [(p, a['blank_pct']) for p, a in rows if a['blank_pct'] > 35.0]
    print('pages analysed', len(rows))
    print('pages over 35 percent blank:', len(over))
    print('worst 12:', sorted(over, key=lambda t: -t[1])[:12])
    empty = [p for p, a in rows if a['blank_pct'] >= 99.0]
    print('empty pages (blank 99 percent or more):', empty)
    big = [(p, round(a['gap_mm'], 1), round(a['gap_at_mm'], 1)) for p, a in rows if a['gap_mm'] > 60.0]
    print('pages with an internal gap over 60 mm (page, gap mm, gap starts y mm):', big)


if __name__ == '__main__':
    main()
