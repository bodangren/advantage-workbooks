"""Look judge S6 (track primary_v2_look_20261020, gate S6-V10): positions in mm on the step 3 pages.

Usage: python3 -I -B look-judge-s6-geometry.py <pdf> <raster-dir-for-this-pdf> <scratch> <pages-csv> [dpi]
For each page it prints, in mm from the top-left of the page: the y of the step 3 header word 'First', the y of the
QR text 'SCAN', the y of the marking key word 'confusing', each picture (x, y, width, height from the SVG
placement matrix), the y of the first article word right of the first picture and below the marking key, the gap
from the marking key to the picture, the lowest text y (page number excluded), and the left and right ink margins
from the raster. It prints numbers only, no article text.
"""

import os
import re
import subprocess
import sys

from PIL import Image

PT_MM = 25.4 / 72.0


def words(pdf, p):
    """Words with boxes in mm of one page."""
    xml = subprocess.run(['pdftotext', '-f', str(p), '-l', str(p), '-bbox', pdf, '-'], check=True, capture_output=True).stdout.decode('utf-8', 'replace')
    out = []
    for line in xml.splitlines():
        m = re.match(r'\s*<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*)</word>', line)
        if m:
            out.append((float(m.group(1)) * PT_MM, float(m.group(2)) * PT_MM, float(m.group(3)) * PT_MM, float(m.group(4)) * PT_MM, m.group(5)))
    return out


def pictures(pdf, p, scratch):
    """The placement of each picture: (x, y, w, h) in mm."""
    svg = os.path.join(scratch, 'g.svg')
    subprocess.run(['pdftocairo', '-svg', '-f', str(p), '-l', str(p), pdf, svg], check=True)
    s = open(svg, encoding='utf-8').read()
    sizes = {m.group(1): (float(m.group(2)), float(m.group(3))) for m in re.finditer(r'<image id="(source-\d+)"[^>]*?width="(\d+)" height="(\d+)"', s)}
    res = []
    for m in re.finditer(r'xlink:href="#(source-\d+)" transform="matrix\(([-\d.e]+), 0, 0, ([-\d.e]+), ([-\d.e]+), ([-\d.e]+)\)"', s):
        w0, h0 = sizes.get(m.group(1), (0, 0))
        a, d, e, f = (float(m.group(i)) for i in (2, 3, 4, 5))
        res.append((e * PT_MM, f * PT_MM, w0 * a * PT_MM, h0 * d * PT_MM))
    os.remove(svg)
    return res


def margins(png, dpi):
    """Left and right ink margins in mm above the footer strip."""
    im = Image.open(png).convert('L')
    w, h = im.size
    cut = int(h * 828.0 / 898.0)
    px = im.load()
    left, right = w, 0
    for y in range(0, cut, 2):
        for x in range(0, w):
            if px[x, y] < 235:
                left = min(left, x)
                break
        for x in range(w - 1, -1, -1):
            if px[x, y] < 235:
                right = max(right, x)
                break
    mm = 25.4 / dpi
    return left * mm, (w - 1 - right) * mm


def main():
    pdf, rdir, scratch, pages = sys.argv[1:5]
    dpi = float(sys.argv[5]) if len(sys.argv) > 5 else 120.0
    os.makedirs(scratch, exist_ok=True)
    for p in (int(v) for v in pages.split(',')):
        ws = words(pdf, p)
        eng = [w for w in ws if not re.search('[฀-๿]', w[4])]

        def first(token, after=0.0):
            c = [w for w in eng if w[4] == token and w[1] >= after]
            return min((w[1] for w in c), default=None)
        hdr = first('First')
        qr = first('SCAN')
        key = first('confusing')
        pics = pictures(pdf, p, scratch)
        pics.sort(key=lambda t: t[1])
        line = [f'page {p}:']
        line.append(f'header y {hdr:.1f}' if hdr is not None else 'header none')
        line.append(f'QR text y {qr:.1f}' if qr is not None else 'QR none')
        line.append(f'key y {key:.1f}' if key is not None else 'key none')
        for (x, y, w, h) in pics[:3]:
            line.append(f'picture x {x:.1f} y {y:.1f} w {w:.1f} h {h:.1f} (bottom {y + h:.1f}, right {x + w:.1f})')
        if pics and key is not None:
            line.append(f'key to first picture gap {pics[0][1] - key:.1f}')
            right = pics[0][0] + pics[0][2]
            t = [w for w in eng if w[0] >= right - 1 and w[1] >= pics[0][1] - 2 and w[3] < 270]
            if t:
                fy = min(w[1] for w in t)
                line.append(f'first article text y {fy:.1f} (picture top to first text line {fy - pics[0][1]:.1f})')
        low = [w[3] for w in eng if w[3] < 268]
        if low:
            line.append(f'lowest text y {max(low):.1f}')
        png = os.path.join(rdir, f'p-{p:03d}.png')
        if os.path.exists(png):
            l, r = margins(png, dpi)
            line.append(f'ink margins left {l:.1f} right {r:.1f}')
        print('; '.join(line))


if __name__ == '__main__':
    main()
