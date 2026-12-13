"""Look judge S9-8 (Adventure 9.1; track primary_v2_look_20261020, gate S9-V10): which step header stands on which page, book against standalone.

Usage: python3 -I -B look-judge-s9-8-stepmap.py <book pdf> <standalone pdf> <first book page> <last book page>
Prints for each page of the book range and of the standalone file (without its key page) the step header names found on it
(Introduction, Preview Vocabulary, First Reading, ... Lesson Summary, the Thai translation page). English names and page numbers only.
"""

import re
import subprocess
import sys

STEPS = ['Introduction', 'Preview Vocabulary', 'First Reading', 'Vocabulary Collection', 'Deep Reading', 'Sentence Collection', 'Multiple Choice',
         'Short Answer', 'Vocabulary Practice', 'Sentence Practice', 'Guided Writing', 'Language Questions', 'Lesson Summary', 'Full Article Translation']


def text(pdf, p):
    """The plain text of one page."""
    return subprocess.run(['pdftotext', '-f', str(p), '-l', str(p), pdf, '-'], capture_output=True).stdout.decode('utf-8', 'replace')


def names(t):
    """The step header names on a page, in reading order."""
    found = []
    for s in STEPS:
        for m in re.finditer(r'(?m)^' + re.escape(s) + r'\s*$', t):
            found.append((m.start(), s))
    return [s for _, s in sorted(found)]


def main():
    book, sa, first, last = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', sa], capture_output=True, text=True).stdout).group(1))
    print('BOOK')
    for p in range(first, last + 1):
        print(f'  book page {p} (lesson page {p - first + 1}):', names(text(book, p)))
    print('STANDALONE')
    for p in range(1, n + 1):
        print(f'  standalone page {p}{" (key page)" if p == n else ""}:', names(text(sa, p)))


if __name__ == '__main__':
    main()
