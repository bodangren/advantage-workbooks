#!/usr/bin/env python3
"""Task 5.5 fix batch 2026-11-28: page compare of proof v4 against proof v3 (track storytime_l2_unit2_20261106).

Renders each pair of PDFs with `pdftoppm` (gray, 50 dpi for the books and the card kit, 25 dpi for the A3
readers), compares the pages pixel by pixel, and compares the text layer of each page (`pdftotext -layout`
of each page, Thai characters removed). The report holds file names and page numbers only, and no Thai text.

Usage: python3 -I t55-v4-page-diff.py <v3 root> <v4 root> <out file>
v3 root: the hand-off folder of proof v3. v4 root: the print folder of proof v4.
"""
import glob
import os
import re
import subprocess
import sys
import tempfile

from PIL import Image, ImageChops

THAI = re.compile('[' + chr(0x0E00) + '-' + chr(0x0E7F) + ']')


def pages(pdf, dpi, work, tag):
    prefix = os.path.join(work, tag)
    subprocess.run(['pdftoppm', '-r', str(dpi), '-gray', pdf, prefix], check=True)
    files = sorted(glob.glob(prefix + '-*.pgm'))
    return files


def text(pdf, page):
    out = subprocess.run(['pdftotext', '-layout', '-f', str(page), '-l', str(page), pdf, '-'], capture_output=True, text=True, check=True).stdout
    return THAI.sub('', out)


def compare(old, new, dpi, work):
    a = pages(old, dpi, work, 'old')
    b = pages(new, dpi, work, 'new')
    diff, textdiff = [], []
    if len(a) != len(b):
        return None, len(a), len(b), []
    for i, (fa, fb) in enumerate(zip(a, b), start=1):
        ia, ib = Image.open(fa), Image.open(fb)
        if ia.size != ib.size:
            diff.append((i, -1))
        else:
            box = ImageChops.difference(ia, ib).getbbox()
            if box:
                n = sum(ImageChops.difference(ia, ib).point(lambda v: 255 if v else 0).histogram()[255:])
                diff.append((i, n))
        if text(old, i) != text(new, i):
            textdiff.append(i)
    for f in a + b:
        os.remove(f)
    return diff, len(a), len(b), textdiff


def main():
    v3, v4, out = sys.argv[1:4]
    pairs = []
    pairs.append(('student book', f'{v3}/Storytime-Advantage-L2-U2-Student-Book-v3_PDFX-1a.pdf', f'{v4}/Storytime-Advantage-L2-U2-Student-Book-v4_PDFX-1a.pdf', 50))
    pairs.append(('fold test', f'{v3}/fold-test/Storytime-Advantage-L2-Readers-W09-10-11-12-13-14-15-v2_PDFX-1a.pdf', f'{v4}/fold-test/Storytime-Advantage-L2-Readers-W09-10-11-12-13-14-15-v4_PDFX-1a.pdf', 50))
    for kit in ('A5', 'A6', 'Stickers'):
        pairs.append((f'card kit {kit}', f'{v3}/card-kit/Storytime-Advantage-L2-U2-Card-Kit-{kit}-v2_PDFX-1a.pdf', f'{v4}/card-kit/Storytime-Advantage-L2-U2-Card-Kit-{kit}-v4_PDFX-1a.pdf', 50))
    for old in sorted(glob.glob(f'{v3}/readers-a3/*-A3-v2.pdf')):
        new = f'{v4}/readers-a3/' + os.path.basename(old).replace('-A3-v2.pdf', '-A3-v4.pdf')
        pairs.append(('A3 reader ' + os.path.basename(old).replace('Storytime-Advantage-L2-', '').replace('-A3-v2.pdf', ''), old, new, 25))
    lines = ['# page compare of proof v4 against proof v3 (2026-11-28)', '# file | pages v3 | pages v4 | pixel-different pages (count of differing pixels) | pages with a text-layer difference']
    with tempfile.TemporaryDirectory() as work:
        for name, old, new, dpi in pairs:
            diff, na, nb, textdiff = compare(old, new, dpi, work)
            if diff is None:
                lines.append(f'{name} | {na} | {nb} | PAGE COUNT DIFFERS | -')
                continue
            lines.append(f'{name} | {na} | {nb} | {", ".join(f"p{p} ({n})" for p, n in diff) or "none"} | {", ".join("p" + str(p) for p in textdiff) or "none"}')
    open(out, 'w').write('\n'.join(lines) + '\n')
    print('\n'.join(lines))


if __name__ == '__main__':
    main()
