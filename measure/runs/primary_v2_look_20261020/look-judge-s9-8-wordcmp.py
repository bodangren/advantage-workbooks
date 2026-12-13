"""Look judge S9-8 (Adventure 9.1; track primary_v2_look_20261020, gate S9-V10): word-level check that no lesson text is lost in the book.

Usage: python3 -I -B look-judge-s9-8-wordcmp.py <book pdf> <lessons dir> <page-index.tsv>
For each lesson it takes the English words (ASCII letters only; Thai and digits dropped; the footer word 'Page' dropped) of the book
range and of the standalone file without its last (answer key) page. The text layer of the book drops ligature letters, so each word
is reduced to its letters other than f, i, l and t before the multiset comparison. It prints, per lesson, the number of words, and the
reduced words that occur more often in the standalone file (possibly lost) and in the book (possibly added), as counts and the first 8 words.
Prints English words and counts only.
"""

import collections
import csv
import os
import re
import subprocess
import sys


def text(pdf, first, last):
    """The plain text of a page range."""
    return subprocess.run(['pdftotext', '-f', str(first), '-l', str(last), pdf, '-'], capture_output=True).stdout.decode('utf-8', 'replace')


def pages(pdf):
    """The page count of a pdf."""
    out = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
    return int(re.search(r'Pages:\s+(\d+)', out).group(1))


def reduced(t):
    """Counter of words reduced by the ligature letters."""
    c = collections.Counter()
    for w in re.findall(r'[A-Za-z]+', t):
        if w == 'Page':
            continue
        r = re.sub(r'[filtFILT]', '', w).lower()
        c[r] += 1
    return c


def main():
    book, lessons, idx = sys.argv[1:4]
    rows = list(csv.DictReader(open(idx, encoding='utf-8'), delimiter='\t'))
    ranges = {}
    for r in rows:
        k = int(r['lesson'])
        if k:
            ranges.setdefault(k, []).append(int(r['page']))
    files = sorted(f for f in os.listdir(lessons) if f.endswith('.pdf') and not f.endswith('-pdfx1a.pdf'))
    bad = 0
    for k, f in enumerate(files, start=1):
        sa = os.path.join(lessons, f)
        n = pages(sa)
        pg = sorted(ranges[k])
        a = reduced(text(book, pg[0], pg[-1]))
        b = reduced(text(sa, 1, n - 1))
        lost = {w: b[w] - a[w] for w in b if b[w] > a[w]}
        added = {w: a[w] - b[w] for w in a if a[w] > b[w]}
        bad += (1 if lost or added else 0)
        print(f'lesson {k}: words book {sum(a.values())} standalone {sum(b.values())}; only more in standalone {sum(lost.values())} {list(lost.items())[:8]}; only more in book {sum(added.values())} {list(added.items())[:8]}')
    print('lessons with a word difference', bad)


if __name__ == '__main__':
    main()
