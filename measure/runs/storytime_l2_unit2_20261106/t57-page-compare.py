#!/usr/bin/env python3
"""Task 5.7 2026-11-29: page compare of each final print file against its last proof (track storytime_l2_unit2_20261106).

Renders each pair of PDFs with `pdftoppm` (gray, 60 dpi), compares the pages pixel by pixel (any difference,
and a count of pixels that differ by more than 24 levels), and compares the text layer of each page
(`pdftotext -layout`). The report holds file names, page numbers, and counts only, and no Thai text.

Usage: python3 -I t57-page-compare.py <print-ready folder of the final set> <proof root> <out file>
"""
import glob
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageChops

DPI = 60


def render(pdf, work, tag):
    prefix = os.path.join(work, tag)
    subprocess.run(['pdftoppm', '-r', str(DPI), '-gray', pdf, prefix], check=True)
    return sorted(glob.glob(prefix + '-*.pgm'))


def text(pdf, page):
    return subprocess.run(['pdftotext', '-layout', '-f', str(page), '-l', str(page), pdf, '-'], capture_output=True, text=True, check=True).stdout


def compare(old, new, work):
    a = render(old, work, 'old')
    b = render(new, work, 'new')
    if len(a) != len(b):
        return None, len(a), len(b), [], []
    any_diff, big_diff, textdiff = [], [], []
    for i, (fa, fb) in enumerate(zip(a, b), start=1):
        ia, ib = Image.open(fa), Image.open(fb)
        if ia.size != ib.size:
            any_diff.append((i, -1))
            big_diff.append((i, -1))
        else:
            d = ImageChops.difference(ia, ib)
            if d.getbbox():
                hist = d.histogram()
                any_diff.append((i, sum(hist[1:])))
                n = sum(hist[25:])
                if n:
                    big_diff.append((i, n))
        if text(old, i) != text(new, i):
            textdiff.append(i)
        os.remove(fa)
        os.remove(fb)
    return any_diff, len(a), len(b), big_diff, textdiff


def pairs(final, proof):
    one = lambda pattern: sorted(glob.glob(pattern))
    out = []

    def add(name, old, new):
        out.append((name, old, new))

    add('student book', f'{proof}/proof-l2u2-v5/Storytime-Advantage-L2-U2-Student-Book-v5_PDFX-1a.pdf', one(f'{final}/student-book/*_PDFX-1a.pdf')[0])
    add('teacher book', f'{proof}/proof-l2u2-v4/Storytime-Advantage-L2-U2-Teachers-Book-TH-v2_PDFX-1a.pdf', one(f'{final}/teacher-book/*Teachers-Book-TH-v*_PDFX-1a.pdf')[0])
    add('fold test', one(f'{proof}/proof-l2u2-v5/fold-test/*_PDFX-1a.pdf')[0], one(f'{final}/fold-test/*_PDFX-1a.pdf')[0])
    for new in one(f'{final}/readers-a3/*-A3-v*.pdf'):
        base = os.path.basename(new).replace('-v7.pdf', '-v5.pdf')
        add('A3 reader ' + base.split('-A3-')[0].replace('Storytime-Advantage-L2-', ''), f'{proof}/proof-l2u2-v5/readers-a3/{base}', new)
    for kind in ('A6', 'A5', 'Stickers'):
        add(f'card kit {kind}', f'{proof}/proof-l2u2-v6/card-kit/Storytime-Advantage-L2-U2-Card-Kit-{kind}-v6_PDFX-1a.pdf', one(f'{final}/card-kit/*Card-Kit-{kind}-v*_PDFX-1a.pdf')[0])
    add('student cover', one(f'{proof}/proof-l2u2-v4/student-cover/*_PDFX-1a.pdf')[0], one(f'{final}/student-cover/*_PDFX-1a.pdf')[0])
    add('teacher cover', one(f'{proof}/proof-l2u2-v4/teacher-cover/*_PDFX-1a.pdf')[0], one(f'{final}/teacher-cover/*_PDFX-1a.pdf')[0])
    return out


def main():
    final, proof, outfile = sys.argv[1:4]
    lines = [
        '# page compare of the final print files against their last proofs (2026-11-29, task 5.7)',
        f'# method: pdftoppm -r {DPI} -gray; pixel difference (any level / above 24 levels); text layer: pdftotext -layout per page',
        '# file | pages proof | pages final | pixel-different pages (any level; count) | pages above 24 levels | pages with a text-layer difference | proof file',
    ]
    with tempfile.TemporaryDirectory() as work:
        for name, old, new in pairs(final, proof):
            any_diff, na, nb, big, textdiff = compare(old, new, work)
            if any_diff is None:
                lines.append(f'{name} | {na} | {nb} | PAGE COUNT DIFFERS | - | - | {os.path.basename(old)}')
                continue
            fmt = lambda xs: ', '.join(f'p{p} ({n})' for p, n in xs) or 'none'
            lines.append(f'{name} | {na} | {nb} | {fmt(any_diff)} | {fmt(big)} | {", ".join("p" + str(p) for p in textdiff) or "none"} | {os.path.basename(old)}')
            print(lines[-1], flush=True)
    open(outfile, 'w').write('\n'.join(lines) + '\n')


if __name__ == '__main__':
    main()
