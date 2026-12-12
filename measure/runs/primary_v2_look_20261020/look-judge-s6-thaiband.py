"""Look judge S6: compare the two bands of Thai words on a Thai translation page, without printing Thai.

Usage: python3 -I -B look-judge-s6-thaiband.py <pdf> <page> <raster120.png>
It splits the Thai words of the page at y = 150 mm into an upper band and a lower band, reports the counts, how
many words of the lower band also stand in the upper band (as a multiset), the ink in the raster under the
lower-band boxes (so: is the lower band visible), and the ink of the upper-band boxes for comparison.
"""

import re
import subprocess
import sys
from collections import Counter

from PIL import Image

THAI = re.compile('[฀-๿]')
MM = 25.4 / 72.0


def main():
    pdf, page, png = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    xml = subprocess.run(['pdftotext', '-f', str(page), '-l', str(page), '-bbox', pdf, '-'], check=True, capture_output=True).stdout.decode('utf-8', 'replace')
    words = []
    for line in xml.splitlines():
        m = re.match(r'\s*<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*)</word>', line)
        if m and THAI.search(m.group(5)):
            words.append((float(m.group(1)), float(m.group(2)), float(m.group(3)), float(m.group(4)), m.group(5)))
    up = [w for w in words if w[1] * MM < 150]
    lo = [w for w in words if w[1] * MM >= 150]
    cu, cl = Counter(w[4] for w in up), Counter(w[4] for w in lo)
    common = sum((cu & cl).values())
    print(f'page {page}: thai words upper {len(up)}, lower {len(lo)}; lower words also in upper (multiset) {common}')
    im = Image.open(png).convert('L')
    w, h = im.size
    sx, sy = w / (210.0), h / 285.0

    def ink(ws):
        n = 0
        for (x0, y0, x1, y1, _) in ws:
            box = im.crop((int(x0 * MM * sx), int(y0 * MM * sy), int(x1 * MM * sx) + 1, int(y1 * MM * sy) + 1))
            n += sum(1 for v in box.getdata() if v < 200)
        return n
    print(f'  ink pixels under the upper boxes {ink(up)}; under the lower boxes {ink(lo)}')
    if up:
        print(f'  upper y range {min(w_[1] for w_ in up) * MM:.1f}-{max(w_[3] for w_ in up) * MM:.1f} mm')
    if lo:
        print(f'  lower y range {min(w_[1] for w_ in lo) * MM:.1f}-{max(w_[3] for w_ in lo) * MM:.1f} mm; x range {min(w_[0] for w_ in lo) * MM:.1f}-{max(w_[2] for w_ in lo) * MM:.1f} mm')


if __name__ == '__main__':
    main()
