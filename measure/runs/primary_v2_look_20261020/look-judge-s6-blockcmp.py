"""Look judge S6 (track primary_v2_look_20261020, gate S6-V10): did the keep container move the step 3 group intact?

For each of the 5 former orphan lessons it compares, at 150 dpi:
 block A (step 3 header, QR box, marking key): the old orphan page against the new group page;
 block B (hero row: picture, caption, paragraph 1): the old hero page against the new group page;
 each after a vertical shift in mm taken from the measured positions, with a search of +-3 px for the best fit.
It prints the shift, the block size in mm, the share of differing pixels (more than 24 grey levels) at the best
fit, and the best fit offset in mm. Numbers only.

Usage: python3 -I -B look-judge-s6-blockcmp.py <r150-dir>
"""

import os
import sys

from PIL import Image, ImageChops, ImageFilter

DPI = 150.0
MM = 25.4 / DPI

# lesson: (new group page, old orphan page, old hero page, header y new, header y old orphan, picture top new, picture top old hero, lowest text new)
CASES = {
    4: (50, 51, 52, 26.2, 108.2, 69.2, 20.1, 177.6),
    8: (108, 109, 110, 26.2, 148.4, 69.2, 20.1, 160.7),
    9: (123, 124, 125, 26.2, 118.8, 69.2, 20.1, 169.1),
    13: (180, 181, 182, 26.2, 118.8, 69.2, 20.1, 194.5),
    14: (195, 196, 197, 26.2, 118.8, 69.2, 20.1, 169.1),
}


def grey(root, side, page):
    """The grey raster of a page."""
    return Image.open(os.path.join(root, side, f'p-{page:03d}.png')).convert('L')


def compare(new, old, y0_new, y1_new, shift_mm):
    """Share of differing pixels of the block after the shift, at the best +-3 px vertical and horizontal fit."""
    best = None
    w, h = new.size
    for dy in range(-3, 4):
        for dx in range(-3, 4):
            ny0, ny1 = int(y0_new / MM), int(y1_new / MM)
            oy0 = int((y0_new - shift_mm) / MM) + dy
            oy1 = oy0 + (ny1 - ny0)
            if oy0 < 0 or oy1 > h:
                continue
            a = new.crop((0, ny0, w, ny1))
            b = old.crop((dx if dx > 0 else 0, oy0, w + (dx if dx < 0 else 0), oy1))
            a = a.crop((max(0, -dx), 0, w - max(0, dx), a.size[1]))
            if a.size != b.size:
                continue
            a, b = a.filter(ImageFilter.GaussianBlur(1.5)), b.filter(ImageFilter.GaussianBlur(1.5))
            d = ImageChops.difference(a, b).point(lambda v: 1 if v > 24 else 0)
            n = sum(d.getdata())
            share = 100.0 * n / (a.size[0] * a.size[1])
            if best is None or share < best[0]:
                best = (share, dx, dy, n)
    return best


def main():
    root = sys.argv[1]
    print('lesson\tblock\tshift_mm\tsize_mm\tdiff_pct_best_fit\tbest_fit_dx_dy_px\tdiff_px')
    for lesson, (gp, op, hp, hdr_new, hdr_old, pic_new, pic_old, low_new) in CASES.items():
        new = grey(root, 'new', gp)
        # block A: header, QR box, marking key
        a0, a1 = hdr_new - 4.0, pic_new - 1.0
        shift_a = hdr_new - hdr_old
        res = compare(new, grey(root, 'old', op), a0, a1, shift_a)
        print(f'{lesson}\tA header+QR+key (old p{op})\t{shift_a:.1f}\t{a1 - a0:.1f}\t{res[0]:.4f}\t{res[1]},{res[2]}\t{res[3]}')
        # block B: hero row
        b0, b1 = pic_new - 1.0, low_new + 3.0
        shift_b = pic_new - pic_old
        res = compare(new, grey(root, 'old', hp), b0, b1, shift_b)
        print(f'{lesson}\tB hero row (old p{hp})\t{shift_b:.1f}\t{b1 - b0:.1f}\t{res[0]:.4f}\t{res[1]},{res[2]}\t{res[3]}')


if __name__ == '__main__':
    main()
