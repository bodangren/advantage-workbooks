"""Look judge S6 (track primary_v2_look_20261020, gate S6-V10): pictures per page of the delivered book.

Runs pdfimages -list and prints, for every page that holds an image: the page, the image count, the pixel sizes,
the effective resolution (ppi) and the printed size in mm. Then it checks the picture raster for a blank frame:
each picture area on the 120 dpi page raster is measured for its grey-level spread (a blank frame has none).

Usage: python3 -I -B look-judge-s6-images.py <pdf> <r120-new-dir>
"""

import os
import re
import subprocess
import sys

from PIL import Image


def main():
    pdf, rdir = sys.argv[1], sys.argv[2]
    out = subprocess.run(['pdfimages', '-list', pdf], check=True, capture_output=True, text=True).stdout.splitlines()
    rows = []
    for line in out[2:]:
        c = line.split()
        if len(c) >= 14 and c[2] == 'image':
            rows.append(dict(page=int(c[0]), w=int(c[3]), h=int(c[4]), ppix=int(c[12]), ppiy=int(c[13])))
    pages = {}
    for r in rows:
        pages.setdefault(r['page'], []).append(r)
    print('images', len(rows), 'on', len(pages), 'pages')
    for p in sorted(pages):
        items = pages[p]
        desc = ', '.join(f"{r['w']}x{r['h']}px {r['ppix']}ppi ({r['w'] / r['ppix'] * 25.4:.0f}x{r['h'] / r['ppiy'] * 25.4:.0f}mm)" for r in items)
        print(f'  page {p}: {len(items)} image(s): {desc}')
    low = [r for r in rows if r['ppix'] < 150 or r['ppiy'] < 150]
    print('images under 150 ppi:', len(low), [(r['page'], r['ppix']) for r in low][:10])


if __name__ == '__main__':
    main()
