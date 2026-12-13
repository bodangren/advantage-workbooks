"""Look judge S9 (track primary_v2_look_20261020, gate S9-V10 and F2-G8): lesson header band and chip size of every lesson start page.

Usage: python3 -I -B look-judge-s9-chips.py <raster-dir> <dpi> <page> [<page> ...]
Reads the page rasters named p-<NNN>.png. For each start page it prints the band top, bottom and height in mm, and the
height of the brown ('Level 6') pill and of the gold ('CEFR A1+') pill in mm. A one-line pill is about 5 to 6 mm tall; a
stacked two-line pill is about 11 mm. Reads no text.
"""
import sys

from PIL import Image


def tan(c):
    """True for the parchment fill of the header band."""
    return abs(c[0] - 240) < 14 and abs(c[1] - 219) < 16 and abs(c[2] - 176) < 24


def brown(c):
    """True for the brown 'Level' pill."""
    return 90 < c[0] < 135 and 55 < c[1] < 95 and 20 < c[2] < 60


def gold(c):
    """True for the gold 'CEFR' pill."""
    return c[0] > 210 and 150 < c[1] < 190 and c[2] < 90


def main():
    rdir, dpi = sys.argv[1], float(sys.argv[2])
    pages = [int(p) for p in sys.argv[3:]]
    mm = lambda px: px / dpi * 25.4
    for p in pages:
        im = Image.open('%s/p-%03d.png' % (rdir, p)).convert('RGB')
        w, h = im.size
        x = int(24 / 25.4 * dpi)
        y = 0
        while not tan(im.getpixel((x, y))):
            y += 1
        y0 = y
        miss = 0
        yy = y0
        while yy < h and miss < 4:
            miss = 0 if tan(im.getpixel((x, yy))) else miss + 1
            yy += 1
        y1 = yy - miss

        def ext(pred):
            rows = []
            for yq in range(y0, y0 + int(30 / 25.4 * dpi)):
                if any(pred(im.getpixel((xx, yq))) for xx in range(int(141 / 25.4 * dpi), int(185 / 25.4 * dpi), 2)):
                    rows.append(yq)
            return rows

        b, g = ext(brown), ext(gold)
        print('page %d: band %.1f to %.1f mm, height %.1f mm; brown pill %.1f mm tall; gold pill %.1f mm tall' % (
            p, mm(y0), mm(y1), mm(y1 - y0), mm(max(b) - min(b) + 1) if b else -1, mm(max(g) - min(g) + 1) if g else -1))


main()
