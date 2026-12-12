"""Look judge S6 (track primary_v2_look_20261020, gate S6-V10): text size spot check (P16 floor 8 pt).

Usage: python3 -I -B look-judge-s6-fontsizes.py <pdf>
Runs pdftohtml -xml at zoom 1 and counts the text runs per font size; prints the sizes in pt (rounded to 0.1),
the number of runs and the pages that hold the smallest size. It prints no text content.
"""

import re
import subprocess
import sys
from collections import Counter, defaultdict


def main():
    pdf = sys.argv[1]
    xml = subprocess.run(['pdftohtml', '-xml', '-i', '-zoom', '1', '-stdout', pdf], check=True, capture_output=True).stdout.decode('utf-8', 'replace')
    specs = {m.group(1): float(m.group(2)) for m in re.finditer(r'<fontspec id="(\d+)" size="(\d+(?:\.\d+)?)"', xml)}
    runs = Counter()
    pages = defaultdict(set)
    page = 0
    for line in xml.splitlines():
        pm = re.match(r'<page number="(\d+)"', line)
        if pm:
            page = int(pm.group(1))
            continue
        m = re.match(r'<text [^>]*font="(\d+)"', line)
        if m and m.group(1) in specs:
            s = round(specs[m.group(1)], 1)
            runs[s] += 1
            pages[s].add(page)
    print('font specs', len(specs))
    for s in sorted(runs):
        pg = sorted(pages[s])
        print(f'  size {s} pt: {runs[s]} runs on {len(pg)} pages' + (f' (pages {pg[:12]}...)' if s < 8.0 else ''))


if __name__ == '__main__':
    main()
