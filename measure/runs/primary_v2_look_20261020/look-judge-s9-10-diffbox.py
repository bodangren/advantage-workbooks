"""Look judge S9-10 (Adventure 9.3, fix round 3): where does a round 3 page differ from the page of the round 2 build that has the same content?

Usage: python3 -I -B look-judge-s9-10-diffbox.py <old pages dir> <new pages dir> <new:old pairs csv, for example 158:159,159:160> [threshold]
For each pair it takes the grey difference of the two 80 dpi page images, keeps pixels over the threshold (default 40) and prints the bounding box in mm
(x0, y0, x1, y1) and the pixel count. A box fully inside the footer zone (y from 262 mm) is the page number only.
"""
import os
import sys
from PIL import Image, ImageChops

DPI = 80.0


def main():
    old_dir, new_dir, pairs = sys.argv[1:4]
    thr = int(sys.argv[4]) if len(sys.argv) > 4 else 40
    mm = 25.4 / DPI
    for pair in pairs.split(','):
        n, o = (int(x) for x in pair.split(':'))
        a = Image.open(os.path.join(new_dir, 'page-%03d.png' % n)).convert('L')
        b = Image.open(os.path.join(old_dir, 'page-%03d.png' % o)).convert('L')
        d = ImageChops.difference(a, b).point(lambda v: 255 if v > thr else 0)
        box = d.getbbox()
        cnt = sum(1 for v in d.getdata() if v)
        if box:
            print(f'new {n} vs old {o}: diff box x {box[0] * mm:.1f}-{box[2] * mm:.1f} mm, y {box[1] * mm:.1f}-{box[3] * mm:.1f} mm, {cnt} px; footer only: {box[1] * mm >= 262}')
        else:
            print(f'new {n} vs old {o}: no pixel over the threshold')


if __name__ == '__main__':
    main()
