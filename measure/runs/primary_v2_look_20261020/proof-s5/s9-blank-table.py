"""The page-blank table of the look inputs (track primary_v2_look_20261020, Phase S9).

For each page raster (80 dpi, the delivered file) it measures the first and the last ink row
above the footer band, and the blank space below the last ink as a percent of the page height.
It prints counts only and writes `page-blank.tsv` into the look folder. It opens no page image
for judging; the judge reads the numbers.

Usage: S6_BOOK=<package folder> python3 -I -B s9-blank-table.py
"""

import json
import os
import sys

from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import s6lib as L  # noqa: E402

PAGE_MM = 285.0
FOOTER_TOP_MM = 265.0
INK_BELOW = 235


def main():
    """Writes the blank table."""
    index = json.load(open(os.path.join(L.LOOK, 'page-index.json'), encoding='utf-8'))['index']
    rows = ['page\tsection\tfirst_ink_mm\tlast_ink_mm\tblank_pct_of_page\tblank_mm_below_last_ink_to_footer']
    over = 0
    for item in index:
        with Image.open(os.path.join(L.LOOK, item['tile'])) as image:
            gray = image.convert('L')
        width, height = gray.size
        bw = gray.point(lambda v: 255 if v < INK_BELOW else 0)
        limit = int(FOOTER_TOP_MM / PAGE_MM * height)
        first = last = None
        for y in range(limit):
            if bw.crop((0, y, width, y + 1)).getbbox() is not None:
                first = y if first is None else first
                last = y
        mm = lambda y: round(y / height * PAGE_MM, 1)
        if last is None:
            rows.append(f"{item['page']}\t{item['section']}\t-\t-\t100.0\t{FOOTER_TOP_MM}")
            over += 1
            continue
        pct = round((PAGE_MM - mm(last)) / PAGE_MM * 100, 1)
        over += 1 if pct > 35 else 0
        rows.append(f"{item['page']}\t{item['section']}\t{mm(first)}\t{mm(last)}\t{pct}\t{round(FOOTER_TOP_MM - mm(last), 1)}")
    path = os.path.join(L.LOOK, 'page-blank.tsv')
    open(path, 'w', encoding='utf-8').write('\n'.join(rows) + '\n')
    print(f'page-blank table: {len(rows) - 1} pages, pages with blank space over 35 percent (a nonblocking note): {over}')
    print(path)
    return 0


if __name__ == '__main__':
    sys.exit(main())
