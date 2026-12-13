"""Look judge S9-8 (Adventure 9.1; track primary_v2_look_20261020, gate S9-V10): is every picture frame filled (no blank picture)?

Usage: python3 -I -B look-judge-s9-8-picframes.py <pdf> <r120 raster dir>
Uses pdfimages -list to find the pages with pictures and the picture count per page, then slides an 85 x 85 mm window over the 120 dpi
page raster (5 mm steps, body area 15 to 270 mm) and takes the window with the highest grey-level spread. A blank frame has a spread
near 0; a drawn picture has a spread of 40 or more. For a page with 2 pictures it takes the best two windows that do not overlap.
Prints page numbers and numbers only. It reads no text.
"""

import re
import subprocess
import sys

from PIL import Image, ImageStat

DPI = 40
WIN = int(85 / 25.4 * DPI)
STEP = max(1, int(5 / 25.4 * DPI))


def main():
    pdf, rdir = sys.argv[1:3]
    out = subprocess.run(['pdfimages', '-list', pdf], capture_output=True, text=True).stdout.splitlines()[2:]
    per = {}
    for ln in out:
        c = ln.split()
        if len(c) > 4 and c[2] == 'image':
            per[int(c[0])] = per.get(int(c[0]), 0) + 1
    low = []
    total = 0
    spreads = []
    for p, n in sorted(per.items()):
        im = Image.open(f'{rdir}/p-{p:03d}.png').convert('L')
        g = im.resize((int(im.width * DPI / 120), int(im.height * DPI / 120)), Image.BILINEAR)
        cands = []
        for y in range(int(15 / 25.4 * DPI), int(270 / 25.4 * DPI) - WIN, STEP):
            for x in range(0, g.width - WIN, STEP):
                cands.append((float(ImageStat.Stat(g.crop((x, y, x + WIN, y + WIN))).stddev[0]), x, y))
        cands.sort(reverse=True)
        picked = []
        for s, x, y in cands:
            if all(abs(x - px) >= WIN or abs(y - py) >= WIN for _, px, py in picked):
                picked.append((s, x, y))
            if len(picked) == n:
                break
        for s, x, y in picked:
            total += 1
            spreads.append(s)
            if s < 30:
                low.append((p, round(s, 1)))
    print('pages with pictures', len(per), 'pictures', sum(per.values()), 'windows checked', total)
    print('spread min %.1f max %.1f' % (min(spreads), max(spreads)))
    print('windows with spread under 30 (page, spread):', low)


if __name__ == '__main__':
    main()
