#!/usr/bin/env python3
"""Task 5.5e 2026-11-29: contact sheet of the pages that changed between proof v4 and proof v5 (track storytime_l2_unit2_20261106).

Each row of the sheet holds one changed page: the proof v4 page on the left, the proof v5 page on the right,
with a caption of file and page number. Pages are rendered with `pdftoppm` at 45 dpi (RGB).
The sheet holds no text from the week data.

Usage: python3 -I t55e-contact-sheet.py <v4 print folder> <v5 print folder> <out png>
"""
import glob
import os
import subprocess
import sys
import tempfile

from PIL import Image, ImageDraw


def render(pdf, page, work):
    prefix = os.path.join(work, 'p')
    for old in glob.glob(prefix + '*'):
        os.remove(old)
    subprocess.run(['pdftoppm', '-r', '45', '-f', str(page), '-l', str(page), '-png', pdf, prefix], check=True)
    return Image.open(glob.glob(prefix + '*.png')[0]).convert('RGB')


def main():
    v4, v5, out = sys.argv[1:4]
    book = 'Storytime-Advantage-L2-U2-Student-Book-%s_PDFX-1a.pdf'
    fold = 'fold-test/Storytime-Advantage-L2-Readers-W09-10-11-12-13-14-15-%s_PDFX-1a.pdf'
    a3 = 'readers-a3/Storytime-Advantage-L2-%s-A3-%s.pdf'
    items = [
        ('student book p30 (m-4 skirt)', book, 30),
        ('student book p47 (m-4 under the table)', book, 47),
        ('student book p58 (m-5 hen crop)', book, 58),
        ('student book p112 (m-5 tag crop)', book, 112),
        ('fold test p16 (m-4 skirt)', fold, 16),
        ('fold test p27 (m-4 under the table)', fold, 27),
        ('A3 reader W10 dress-up p4 (m-4 skirt)', a3 % ('W10-dress-up', '%s'), 4),
        ('A3 reader W11 where-is-pip p3 (m-4 under the table)', a3 % ('W11-where-is-pip', '%s'), 3),
    ]
    rows = []
    with tempfile.TemporaryDirectory() as work:
        for caption, pattern, page in items:
            left = render(os.path.join(v4, pattern % 'v4'), page, work)
            right = render(os.path.join(v5, pattern % 'v5'), page, work)
            rows.append((caption, left, right))
    pad, head = 12, 22
    cols = 2
    # two rows of items per sheet row: each cell holds a v4 and a v5 image side by side
    cell_w = max(l.width for _, l, _ in rows) * 2 + pad * 3
    cell_h = max(l.height for _, l, _ in rows) + head + pad
    sheet = Image.new('RGB', (cell_w * cols, cell_h * ((len(rows) + cols - 1) // cols)), 'white')
    draw = ImageDraw.Draw(sheet)
    for i, (caption, left, right) in enumerate(rows):
        x, y = (i % cols) * cell_w, (i // cols) * cell_h
        draw.text((x + pad, y + 4), f'{caption}: v4 (left), v5 (right)', fill='black')
        sheet.paste(left, (x + pad, y + head))
        sheet.paste(right, (x + pad * 2 + left.width, y + head))
    sheet.save(out)
    print(out, sheet.size)


if __name__ == '__main__':
    main()
