"""Look judge S9-8 (Adventure 9.1; track primary_v2_look_20261020, gate S9-V10): compare each lesson of the book with its standalone file.

Usage: python3 -I -B look-judge-s9-8-lessoncmp.py <book pdf> <lessons dir> <page-index.tsv>
For each of the 14 lessons it prints: the page count of the standalone file (plain file, not the pdfx1a copy), the page count of the book
range (from the page index), the standalone count without its last page (the answer key page, V06), the difference, and a letter
comparison. The letter comparison reads the text of the book range and of the standalone file without its key page, keeps the ASCII
letters and digits only (Thai text is dropped, nothing Thai is printed), and prints the letters whose count differs, with the sign
(book minus standalone). The text layer of the book drops ligature letters (f, l, i), so a deficit of only those letters in the book
is the known artefact (N6); any other letter, or a surplus in the book, would be lost or added content.
Prints counts and letters only.
"""

import collections
import csv
import os
import re
import subprocess
import sys


def pages(pdf):
    """The page count of a pdf."""
    out = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
    return int(re.search(r'Pages:\s+(\d+)', out).group(1))


def text(pdf, first, last):
    """The plain text of a page range."""
    return subprocess.run(['pdftotext', '-f', str(first), '-l', str(last), pdf, '-'], capture_output=True).stdout.decode('utf-8', 'replace')


def letters(t):
    """Counter of ASCII letters and digits."""
    return collections.Counter(re.findall(r'[A-Za-z0-9]', t))


def main():
    book, lessons, idx = sys.argv[1:4]
    rows = list(csv.DictReader(open(idx, encoding='utf-8'), delimiter='\t'))
    ranges = {}
    for r in rows:
        k = int(r['lesson'])
        if k:
            ranges.setdefault(k, []).append(int(r['page']))
    files = sorted(f for f in os.listdir(lessons) if f.endswith('.pdf') and not f.endswith('-pdfx1a.pdf'))
    print('standalone plain files', len(files))
    tot_book = tot_sa = 0
    for k, f in enumerate(files, start=1):
        sa = os.path.join(lessons, f)
        n = pages(sa)
        pg = sorted(ranges[k])
        nb = len(pg)
        a = letters(text(book, pg[0], pg[-1]))
        b = letters(text(sa, 1, n - 1))
        diff = {c: a[c] - b[c] for c in set(a) | set(b) if a[c] != b[c]}
        only_book = {c: v for c, v in diff.items() if v > 0}
        only_sa = {c: -v for c, v in diff.items() if v < 0}
        tot_book += nb
        tot_sa += n - 1
        print(f'lesson {k}: standalone {n} pages (lesson pages {n - 1}); book {nb} pages ({pg[0]}-{pg[-1]}); book minus standalone lesson pages {nb - (n - 1):+d}; '
              f'letters only in book {sum(only_book.values())} {dict(sorted(only_book.items()))}; letters only in standalone {sum(only_sa.values())} {dict(sorted(only_sa.items()))}')
    print('sum standalone lesson pages', tot_sa, 'sum book lesson pages', tot_book)


if __name__ == '__main__':
    main()
