"""Look judge S9 (track primary_v2_look_20261020, gate F2-G8): shift-tolerant comparison of the rebuilt book with the round 1 book.

Usage: python3 -I -B look-judge-s9-shifttol.py <old-raster-dir> <new-raster-dir> <first-new-page> <last-new-page> [shift]
A one-page shift moves each page by a sub-pixel amount, so a pixel comparison shows only text edges and ruled lines. This
tool blurs both pages (box filter 6 px at 120 dpi, 0.5 mm) and reduces them to 1/4, then counts the cells that differ by
more than 40 gray levels. A real content change (a box, a picture, a line of text moved by 1 mm or more) stays over the
bar; a sub-pixel edge change does not. Prints pages over 20 cells, with the bounding box in mm. Reads no text.
"""
import sys

from PIL import Image, ImageChops, ImageFilter


def reduce(path):
    """Blurred, reduced gray page."""
    im = Image.open(path).convert('L').filter(ImageFilter.BoxBlur(3))
    return im.resize((im.size[0] // 4, im.size[1] // 4), Image.BOX)


def main():
    old, new = sys.argv[1], sys.argv[2]
    first, last = int(sys.argv[3]), int(sys.argv[4])
    shift = int(sys.argv[5]) if len(sys.argv) > 5 else 1
    flagged = []
    maxcells = 0
    for n in range(first, last + 1):
        a = reduce('%s/p-%03d.png' % (old, n - shift))
        b = reduce('%s/p-%03d.png' % (new, n))
        d = ImageChops.difference(a, b).point(lambda v: 255 if v > 40 else 0)
        cells = sum(1 for v in d.get_flattened_data() if v) if hasattr(d, 'get_flattened_data') else sum(1 for v in d.getdata() if v)
        maxcells = max(maxcells, cells)
        if cells > 20:
            bb = d.getbbox()
            w, h = a.size
            flagged.append((n, cells, tuple(round(v, 1) for v in (bb[0] * 210.0 / w, bb[1] * 285.0 / h, bb[2] * 210.0 / w, bb[3] * 285.0 / h))))
    print('pages compared', last - first + 1, 'largest cell count', maxcells)
    print('pages over 20 differing cells (new page, cells, box x0 y0 x1 y1 mm):')
    for f in flagged:
        print('  ', f)


main()
