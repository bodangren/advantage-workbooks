"""Look judge S9-10 helper: number of multiple choice questions in each package file of a book, and the printed step 7 question numbers.

Usage: python3 -I -B look-judge-s9-10-mcq.py <package-dir> <pdf> <score-pages-csv>
Prints, for each lesson, len(text.mcq) from the package and the question numbers 1 to 4 found on the score page and the page before it. Counts only.
"""
import json
import re
import subprocess
import sys


def main():
    pkg, pdf, pages = sys.argv[1:4]
    pages = [int(x) for x in pages.split(',')]
    for n, p in enumerate(pages, start=1):
        d = json.load(open('%s/l%02d.json' % (pkg, n), encoding='utf-8'))
        q = len(d['print']['mcq'])
        ans = len(d['print'].get('mcqOptions', [])) if isinstance(d['print'].get('mcqOptions'), list) else d['print'].get('mcqOptions')
        found = set()
        for pg in (p - 1, p):
            t = subprocess.run(['pdftotext', '-f', str(pg), '-l', str(pg), '-layout', pdf, '-'], check=True, capture_output=True).stdout.decode('utf-8', 'replace')
            for m in re.finditer(r'^\s*(\d)\.\s', t, flags=re.M):
                pass
            if 'Choose one answer' in t or 'MY SCORE' in t:
                for m in re.finditer(r'(?:^|\s)([1-9])[.)]\s+[A-Z]', t):
                    found.add(int(m.group(1)))
        print(f'lesson {n}: package print.mcq {q}; print.mcqOptions {ans}; question numbers seen on pages {p - 1} and {p}: {sorted(found)}')


if __name__ == '__main__':
    main()
