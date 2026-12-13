"""Look judge S9 (track primary_v2_look_20261020, gate F2-G8): compare the rebuilt book with the round 1 book, shifted by one page.

Usage: python3 -I -B look-judge-s9-shiftcmp.py <old-raster-dir> <new-raster-dir> <first-new-page> <last-new-page> [shift]
Reads rasters named p-<NNN>.png at the same dpi. For each new page n it compares the old page n - shift. Prints the number of
pixels that differ by more than 32 gray levels, and the pages over 600 such pixels (a one-page shift moves a page by a
sub-pixel amount, which gives some hundreds of anti-aliasing pixels). Reads no text.
"""
import sys

from PIL import Image, ImageChops


def main():
    old, new = sys.argv[1], sys.argv[2]
    first, last = int(sys.argv[3]), int(sys.argv[4])
    shift = int(sys.argv[5]) if len(sys.argv) > 5 else 1
    counts = []
    for n in range(first, last + 1):
        a = Image.open('%s/p-%03d.png' % (old, n - shift)).convert('L')
        b = Image.open('%s/p-%03d.png' % (new, n)).convert('L')
        if a.size != b.size:
            print('size differs at new page', n, a.size, b.size)
            continue
        d = ImageChops.difference(a, b).point(lambda v: 255 if v > 32 else 0)
        counts.append((n, sum(1 for v in d.getdata() if v)))
    big = [c for c in counts if c[1] > 600]
    vals = sorted(c[1] for c in counts)
    print('pages compared', len(counts), 'min', vals[0], 'median', vals[len(vals) // 2], 'max', vals[-1])
    print('pages over 600 differing pixels (new page, count):', big)
    print('zero-difference pages:', sum(1 for c in counts if c[1] == 0))


main()
