#!/usr/bin/env python3
"""Task 5.5i 2026-11-29: page compare of the card kit v6 against proof v5 (track storytime_l2_unit2_20261106).

Renders each pair of PDFs with `pdftoppm` (gray, 50 dpi), compares the pages pixel by pixel (a pixel counts
when it differs by more than 24 levels), and compares the text layer of each page (`pdftotext -layout`, Thai
characters removed). The report holds file names and page numbers only, and no Thai text.

Usage: python3 -I t55i-page-diff.py <v5 card-kit folder> <v6 card-kit folder> <out file>
"""
import glob
import os
import re
import subprocess
import sys
import tempfile

from PIL import Image, ImageChops

THAI = re.compile('[' + chr(0x0E00) + '-' + chr(0x0E7F) + ']')
DPI = 50


def pages(pdf, work, tag):
    prefix = os.path.join(work, tag)
    subprocess.run(['pdftoppm', '-r', str(DPI), '-gray', pdf, prefix], check=True)
    return sorted(glob.glob(prefix + '-*.pgm'))


def text(pdf, page):
    out = subprocess.run(['pdftotext', '-layout', '-f', str(page), '-l', str(page), pdf, '-'], capture_output=True, text=True, check=True).stdout
    return THAI.sub('', out)


def compare(old, new, work):
    a = pages(old, work, 'old')
    b = pages(new, work, 'new')
    if len(a) != len(b):
        return None, len(a), len(b), []
    diff, textdiff = [], []
    for i, (fa, fb) in enumerate(zip(a, b), start=1):
        ia, ib = Image.open(fa), Image.open(fb)
        if ia.size != ib.size:
            diff.append((i, -1))
        else:
            d = ImageChops.difference(ia, ib)
            if d.getbbox():
                n = sum(d.point(lambda v: 255 if v > 24 else 0).histogram()[255:])
                if n:
                    diff.append((i, n))
        if text(old, i) != text(new, i):
            textdiff.append(i)
    for f in a + b:
        os.remove(f)
    return diff, len(a), len(b), textdiff


def main():
    v5, v6, out = sys.argv[1:4]
    pairs = [
        ('A6 card kit', f'{v5}/Storytime-Advantage-L2-U2-Card-Kit-A6-v5_PDFX-1a.pdf', f'{v6}/Storytime-Advantage-L2-U2-Card-Kit-A6-v6_PDFX-1a.pdf'),
        ('A5 card kit', f'{v5}/Storytime-Advantage-L2-U2-Card-Kit-A5-v5_PDFX-1a.pdf', f'{v6}/Storytime-Advantage-L2-U2-Card-Kit-A5-v6_PDFX-1a.pdf'),
        ('Stickers', f'{v5}/Storytime-Advantage-L2-U2-Card-Kit-Stickers-v5_PDFX-1a.pdf', f'{v6}/Storytime-Advantage-L2-U2-Card-Kit-Stickers-v6_PDFX-1a.pdf'),
    ]
    lines = [
        '# page compare of the card kit v6 against proof v5 (2026-11-29, task 5.5i)',
        f'# method: pdftoppm -r {DPI} -gray, pixel difference above 24 levels; text layer: pdftotext -layout per page, Thai removed',
        '# file | pages v5 | pages v6 | pixel-different pages (count above 24 levels) | pages with a text-layer difference',
    ]
    with tempfile.TemporaryDirectory() as work:
        for name, old, new in pairs:
            diff, na, nb, textdiff = compare(old, new, work)
            if diff is None:
                lines.append(f'{name} | {na} | {nb} | PAGE COUNT DIFFERS | -')
                continue
            lines.append(f'{name} | {na} | {nb} | {", ".join(f"p{p} ({n})" for p, n in diff) or "none"} | {", ".join("p" + str(p) for p in textdiff) or "none"}')
    open(out, 'w').write('\n'.join(lines) + '\n')
    print('\n'.join(lines))


if __name__ == '__main__':
    main()
