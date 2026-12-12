"""Look judge S6: check that no embedded picture of the book is a blank frame.

Usage: python3 -I -B look-judge-s6-imgvar.py <pdf> <scratch-dir>
It extracts every image with pdfimages -png into the scratch folder, prints the grey-level mean and standard
deviation and the share of near-white pixels of each, and flags an image with a spread under 20 or more than
60 percent near-white pixels. It deletes the files at the end. Numbers only.
"""

import os
import subprocess
import sys

from PIL import Image, ImageStat


def main():
    pdf, scratch = sys.argv[1], sys.argv[2]
    os.makedirs(scratch, exist_ok=True)
    subprocess.run(['pdfimages', '-png', pdf, os.path.join(scratch, 'im')], check=True)
    names = sorted(n for n in os.listdir(scratch) if n.startswith('im-') and n.endswith('.png'))
    flagged = 0
    print('images extracted', len(names))
    for n in names:
        im = Image.open(os.path.join(scratch, n)).convert('L')
        st = ImageStat.Stat(im)
        hist = im.histogram()
        white = sum(hist[245:]) / float(sum(hist))
        bad = st.stddev[0] < 20 or white > 0.6
        flagged += 1 if bad else 0
        print(f'  {n} {im.size[0]}x{im.size[1]} mean {st.mean[0]:.0f} sd {st.stddev[0]:.0f} white {white * 100:.0f}% {"FLAG" if bad else ""}')
        os.remove(os.path.join(scratch, n))
    print('flagged', flagged)


if __name__ == '__main__':
    main()
