"""Look judge S9-6 round 3 (Adventure 8.2, fix round 3, gate S9-V10): the score box bands of the 14 changed pages, old against new.

Usage: python3 -I -B look-judge-s9-6r3-pills.py <old raster dir> <new raster dir> <dpi> <page> [<page> ...]
For each page:
 1. the bands of the pixel difference at threshold 0 (row runs with a gap of 2 mm or more), each with its x range in mm: the band at the bar row must sit at the
    right end of the bar (the total digit) and the band at the pill row must sit inside the three pills;
 2. the pill row (the rows 104 to 111 mm): the x extents (in mm) of the three pill shapes in the old and the new raster, found as runs of non-white columns with a gap
    of 3 mm or more; the shapes must be equal, so the new labels do not widen a pill;
 3. the bar row (the rows 88 to 103 mm): the x extent of the bar in the old and the new raster.
Prints numbers only. It reads no text.
"""
import os
import sys

from PIL import Image, ImageChops


def runs(flags, gap):
    """Runs of true flags, merged when the gap between two runs is at most gap."""
    out = []
    for i, f in enumerate(flags):
        if f:
            if out and i - out[-1][1] <= gap:
                out[-1][1] = i
            else:
                out.append([i, i])
    return out


def extents(img, y0, y1, mm, gap_mm):
    """The x runs (mm) of columns that hold a non-white pixel (grey below 240) between two page rows (mm)."""
    g = img.convert('L')
    w, h = g.size
    px = g.load()
    ya, yb = int(y0 / mm), int(y1 / mm)
    cols = [any(px[x, y] < 240 for y in range(ya, yb)) for x in range(w)]
    return [(round(a * mm, 1), round(b * mm, 1)) for a, b in runs(cols, int(gap_mm / mm))]


def main():
    old_dir, new_dir, dpi = sys.argv[1], sys.argv[2], float(sys.argv[3])
    mm = 25.4 / dpi
    all_equal = True
    for page in sys.argv[4:]:
        f = 'p-%03d.png' % int(page)
        a = Image.open(os.path.join(old_dir, f)).convert('RGB')
        b = Image.open(os.path.join(new_dir, f)).convert('RGB')
        d = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v else 0)
        w, h = d.size
        px = d.load()
        rows = [any(px[x, y] for x in range(w)) for y in range(h)]
        bands = runs(rows, int(2 / mm))
        desc = []
        for ya, yb in bands:
            cols = [any(px[x, y] for y in range(ya, yb + 1)) for x in range(w)]
            xs = [i for i, c in enumerate(cols) if c]
            desc.append(f'y {ya * mm:.1f}-{yb * mm:.1f} mm, x {xs[0] * mm:.1f}-{xs[-1] * mm:.1f} mm')
        pills_old, pills_new = extents(a, 104.0, 111.0, mm, 3.0), extents(b, 104.0, 111.0, mm, 3.0)
        bar_old, bar_new = extents(a, 89.0, 102.0, mm, 3.0), extents(b, 89.0, 102.0, mm, 3.0)
        same = pills_old == pills_new and bar_old == bar_new
        all_equal = all_equal and same
        print(f'page {page}: diff bands {desc}; pills old {pills_old} new {pills_new}; bar old {bar_old} new {bar_new}; shapes equal {same}')
    print('all pages: pill and bar extents equal old and new:', all_equal)


if __name__ == '__main__':
    main()
