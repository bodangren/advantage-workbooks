"""Look judge S6: describe the words near the page edge or low on a page, without printing Thai.

Usage: python3 -I -B look-judge-s6-edgewords.py <pdf> <page> <min-y-mm>
It lists, for the words whose top is below <min-y-mm>: count, x range, y range (mm), how many hold Thai
characters, the language of the rest, and the list of the distinct x starts. Numbers only.
"""

import re
import subprocess
import sys

THAI = re.compile('[฀-๿]')
MM = 25.4 / 72.0


def main():
    pdf, page, miny = sys.argv[1], int(sys.argv[2]), float(sys.argv[3])
    xml = subprocess.run(['pdftotext', '-f', str(page), '-l', str(page), '-bbox', pdf, '-'], check=True, capture_output=True).stdout.decode('utf-8', 'replace')
    words = []
    for line in xml.splitlines():
        m = re.match(r'\s*<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*)</word>', line)
        if m:
            words.append((float(m.group(1)) * MM, float(m.group(2)) * MM, float(m.group(3)) * MM, float(m.group(4)) * MM, m.group(5)))
    low = [w for w in words if w[1] >= miny]
    print(f'page {page}: words total {len(words)}; below {miny} mm: {len(low)}')
    if not low:
        return
    thai = sum(1 for w in low if THAI.search(w[4]))
    print(f'  thai words {thai}; other words {len(low) - thai}')
    print(f'  x range {min(w[0] for w in low):.1f}-{max(w[2] for w in low):.1f} mm; y range {min(w[1] for w in low):.1f}-{max(w[3] for w in low):.1f} mm')
    print('  other words (English only):', [w[4] for w in low if not THAI.search(w[4])][:12])
    xs = sorted({round(w[0], 1) for w in low})
    print('  distinct x starts:', xs[:20])
    allx = [w for w in words if not THAI.search(w[4])]
    print('  page words (English) max y mm', max((w[3] for w in allx), default=0))


if __name__ == '__main__':
    main()
