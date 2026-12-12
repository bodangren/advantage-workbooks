"""Look judge S9 (track primary_v2_look_20261020, gate S9-V10): decode every QR code of a delivered book.

Usage: python3 -I -B look-judge-s9-qr.py <pdf> <project-dir> <scratch-dir> <qr key> [dpi]
Example key: q6-1. The expected step 3 payload of lesson n is https://primary.reading-advantage.com/b/<key>/<n>, and the
expected step 12 payload is the same address with /writing. The project files also carry the two addresses; the
script checks the payload against both the pattern and the project file.

Finds the pages that print 'SCAN TO READ IN THE APP' (the step 3 QR box) and the step 12 box ('TYPE AND GET AI FEEDBACK'),
rasterizes each page at 300 dpi into the scratch folder, decodes all codes with jsqr (look-judge-s6-qr.js), and measures
the code size in mm and the quiet zone (white margin, in modules). It prints page numbers, payloads (URLs) and sizes only.
"""

import json
import os
import re
import subprocess
import sys

from PIL import Image

HERE = os.path.dirname(os.path.abspath(sys.argv[0]))
JS = os.path.join(HERE, 'look-judge-s6-qr.js')
BASE = 'https://primary.reading-advantage.com/b/'


def text(pdf, p):
    """The plain text of one page."""
    return subprocess.run(['pdftotext', '-f', str(p), '-l', str(p), pdf, '-'], check=True, capture_output=True).stdout.decode('utf-8', 'replace')


def decode(pdf, page, scratch):
    """Decode the codes of one page at 300 dpi; returns the list of dicts, and the image."""
    prefix = os.path.join(scratch, f'qr{page}')
    subprocess.run(['pdftoppm', '-r', '300', '-f', str(page), '-l', str(page), '-png', '-singlefile', pdf, prefix], check=True)
    im = Image.open(prefix + '.png').convert('RGBA')
    raw = prefix + '.rgba'
    with open(raw, 'wb') as fh:
        fh.write(im.tobytes())
    out = subprocess.run(['node', JS, raw, str(im.width), str(im.height)], capture_output=True, text=True).stdout.strip().splitlines()
    os.remove(raw)
    os.remove(prefix + '.png')
    return [json.loads(line) for line in out], im


def quiet_zone(im, corners):
    """The white margin in modules on each side of the code (to the first non-white pixel)."""
    g = im.convert('L')
    px = g.load()
    xs = [c[0] for c in corners]
    ys = [c[1] for c in corners]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    side = max(x1 - x0, y1 - y0)
    margins = {}
    for name, (sx, sy, dx, dy) in {'left': (x0 - 1, (y0 + y1) // 2, -1, 0), 'right': (x1 + 1, (y0 + y1) // 2, 1, 0),
                                   'top': ((x0 + x1) // 2, y0 - 1, 0, -1), 'bottom': ((x0 + x1) // 2, y1 + 1, 0, 1)}.items():
        n, x, y = 0, sx, sy
        while 0 <= x < im.width and 0 <= y < im.height and px[x, y] > 200 and n < 400:
            x += dx
            y += dy
            n += 1
        margins[name] = n
    return side, margins


def main():
    pdf, project, scratch, key = sys.argv[1:5]
    os.makedirs(scratch, exist_ok=True)
    files = sorted(f for f in os.listdir(project) if f.endswith('_workbook.json'))
    urls = []
    for f in files:
        d = json.load(open(os.path.join(project, f), encoding='utf-8'))
        urls.append((d.get('article_url'), d.get('writing_practice_url')))
    n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
    step3 = [p for p in range(1, n + 1) if 'SCAN TO READ IN THE APP' in text(pdf, p)]
    step12 = [p for p in range(1, n + 1) if 'TYPE AND GET AI FEEDBACK' in text(pdf, p).upper()]
    print('project files', len(files))
    print('step 3 QR pages', len(step3), step3)
    print('step 12 QR pages', len(step12), step12)
    ok3 = ok12 = 0
    for k, p in enumerate(step3, start=1):
        codes, im = decode(pdf, p, scratch)
        want = BASE + f'{key}/{k}'
        payloads = [c['data'] for c in codes]
        good = bool(codes) and payloads[0] == want and payloads[0] == urls[k - 1][0]
        ok3 += 1 if good else 0
        side, mg = quiet_zone(im, codes[0]['corners']) if codes else (0, {})
        mod = side / (4 * codes[0]['version'] + 17) if codes else 0
        qz = {k2: round(v / mod, 1) for k2, v in mg.items()} if mod else {}
        print(f'  lesson {k} page {p}: decoded {len(codes)} payload {payloads[0] if payloads else None} equals pattern and article_url {good}; '
              f'code {side / 300 * 25.4:.1f} mm, version {codes[0]["version"] if codes else "-"}, quiet zone in modules {qz}')
    for k, p in enumerate(step12, start=1):
        codes, im = decode(pdf, p, scratch)
        want = BASE + f'{key}/{k}/writing'
        payloads = [c['data'] for c in codes]
        good = bool(codes) and payloads[0] == want and payloads[0] == urls[k - 1][1]
        ok12 += 1 if good else 0
        side, mg = quiet_zone(im, codes[0]['corners']) if codes else (0, {})
        mod = side / (4 * codes[0]['version'] + 17) if codes else 0
        qz = {k2: round(v / mod, 1) for k2, v in mg.items()} if mod else {}
        print(f'  step 12 lesson {k} page {p}: decoded {len(codes)} payload {payloads[0] if payloads else None} equals pattern and writing_practice_url {good}; '
              f'code {side / 300 * 25.4:.1f} mm, quiet zone in modules {qz}')
    print(f'step 3 codes decoded and equal: {ok3} of {len(step3)}; step 12 codes decoded and equal: {ok12} of {len(step12)}')


if __name__ == '__main__':
    main()
