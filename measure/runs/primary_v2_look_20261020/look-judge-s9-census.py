"""Look judge S9 (track primary_v2_look_20261020, gate S9-V10): census of the non-ASCII, non-Thai characters of a book.

Usage: python3 -I -B look-judge-s9-census.py <pdf> [<reference pdf>]
Reads the text layer of every page with pdftotext. It lists each character that is not ASCII and not Thai
(U+0E00 to U+0E7F), with its code point, name, count and the pages that hold it. When a reference book is given
(the accepted Quest 5 file), it also marks the characters that the reference does not hold. It prints no Thai text.
"""

import re
import subprocess
import sys
import unicodedata
from collections import defaultdict

THAI = re.compile('[฀-๿]')


def census(pdf):
    """Map each foreign character to its count and its pages."""
    n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
    found = defaultdict(lambda: [0, set()])
    for p in range(1, n + 1):
        t = subprocess.run(['pdftotext', '-f', str(p), '-l', str(p), pdf, '-'], check=True, capture_output=True).stdout.decode('utf-8', 'replace')
        for ch in t:
            if ord(ch) > 127 and not THAI.match(ch) and ch not in '\n\f\r':
                found[ch][0] += 1
                found[ch][1].add(p)
    return found


def main():
    pdf = sys.argv[1]
    ref = census(sys.argv[2]) if len(sys.argv) > 2 else {}
    got = census(pdf)
    print('distinct non-ASCII non-Thai characters:', len(got))
    for ch, (cnt, pages) in sorted(got.items(), key=lambda kv: ord(kv[0])):
        new = '' if ch in ref else ' NOT IN REFERENCE'
        pg = sorted(pages)
        print(f'  U+{ord(ch):04X} {unicodedata.name(ch, "?")}: {cnt} uses on {len(pg)} pages {pg[:12]}{"..." if len(pg) > 12 else ""}{new}')


if __name__ == '__main__':
    main()
