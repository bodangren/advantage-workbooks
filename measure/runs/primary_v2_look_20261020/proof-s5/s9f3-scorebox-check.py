#!/usr/bin/env python3
"""Read the score box of the score box pages of a delivered book PDF and print the Latin text only.

Usage: python3 s9f3-scorebox-check.py --book <book> <pdf> <page> [<page> ...]

The book is the package folder name under content/primary (for example adventure-9.3 or quest-6.1;
the table of proof-s5/s6lib.py uses the same key). The pages are the score box pages of the PDF in
page order, one page for each lesson.

The tool reads the text layer of the delivered PDF/X-1a file and prints one line per lesson: the
page, the count of scored items of the lesson, the total of the score box and the labels. It exits
1 when a page fails the rule or when the pages do not match the lessons.

The rule: the total of the score box equals the count of scored items of the lesson, and the labels
follow it. The count comes from the lesson package of the book (the length of `print.mcq` in
content/primary/<book>/l01.json to l14.json), never from the printed page, so an old fixed scale of
5 fails for a lesson with 4 questions. The tool needs exactly one page for each lesson of the book.

Labels for a lesson with n scored items (the table of the chibi-quest look):
  n = 1   "/ 1", "Excellent (1/1)", "Review needed (0 or less)", and no "Good" label
  n >= 2  "/ n", "Excellent (n/n)", "Good (n-1/n)", "Review needed (n-2 or less)"
A lesson with 0 scored items prints no score box, so no page may be given for it.

The text layer drops the "ll" ligature of "Excellent", so the label pattern accepts "Exceent"
and "Excellent". This is the known text layer note class of the S9 judges, not a printed fault.

No Thai character is printed: every character in the range U+0E00 to U+0E7F is removed from the
text before the print. The tool never writes Thai to the terminal.
"""
import glob
import json
import os
import re
import subprocess
import sys

THAI = re.compile('[฀-๿]')
REPO = '/home/daniebo/Desktop/Workbooks'


def lesson_counts(book: str) -> list:
    """The count of scored items of each lesson of a book, read from its lesson packages."""
    files = sorted(glob.glob(os.path.join(REPO, 'content', 'primary', book, 'l[0-9][0-9].json')))
    counts = []
    for path in files:
        with open(path, encoding='utf-8') as handle:
            counts.append(len(json.load(handle)['print']['mcq']))
    return counts


def page_ok(expected: int, compact: str) -> tuple:
    """Check one page against the expected count; return (ok, total, excellent, good, review)."""
    m = re.search(r'MYSCORE:?(\d*)/(\d+)', compact)
    total = int(m.group(2)) if m else None
    exc = re.search(r'Exce(?:ll)?ent\((\d+)/(\d+)\)', compact)
    good = re.search(r'Good\((\d+)/(\d+)\)', compact)
    rev = re.search(r'Reviewneeded\((\d+)orless\)', compact)
    if expected < 1 or total is None or not exc or not rev:
        return False, total, exc, good, rev
    ok = total == expected
    ok = ok and (int(exc.group(1)), int(exc.group(2))) == (expected, expected)
    ok = ok and int(rev.group(1)) == max(expected - 2, 0)
    if expected == 1:
        ok = ok and not good
    else:
        ok = ok and bool(good) and (int(good.group(1)), int(good.group(2))) == (expected - 1, expected)
    return ok, total, exc, good, rev


def main() -> int:
    args = sys.argv[1:]
    if len(args) < 4 or args[0] != '--book':
        print('usage: s9f3-scorebox-check.py --book <book> <pdf> <page> [<page> ...]', file=sys.stderr)
        return 2
    book, pdf = args[1], args[2]
    pages = [int(a) for a in args[3:]]
    counts = lesson_counts(book)
    if not counts:
        print('no lesson package found for book %s' % book, file=sys.stderr)
        return 2
    print('book %s, lessons %d, scored items by lesson %s' % (book, len(counts), ' '.join(map(str, counts))))
    expected_pages = [n for n, count in enumerate(counts, 1) if count > 0]
    bad = 0
    if len(pages) != len(expected_pages) or pages != sorted(set(pages)):
        # One result for each expected lesson, in page order: the page list must match the lessons.
        print('the page list does not match the lessons: pages %d, lessons with a score box %d' % (
            len(pages), len(expected_pages)))
        bad = abs(len(pages) - len(expected_pages)) or 1
    for lesson, page in zip(expected_pages, pages):
        out = subprocess.run(
            ['pdftotext', '-f', str(page), '-l', str(page), '-layout', pdf, '-'],
            capture_output=True, text=True).stdout
        out = THAI.sub('', out)
        compact = re.sub(r'\s+', '', out)
        ok, total, exc, good, rev = page_ok(counts[lesson - 1], compact)
        if not ok:
            bad += 1
        print('lesson %d page %d: expected %d, total %s, Excellent %s, Good %s, Review needed %s, rule_ok %s' % (
            lesson, page, counts[lesson - 1], total,
            exc.group(0) if exc else 'NONE',
            good.group(0) if good else 'NONE',
            rev.group(0) if rev else 'NONE',
            ok))
    matches = len(expected_pages) - bad if bad <= len(expected_pages) else 0
    print('lessons %d, pages %d, matches %d, mismatches %d' % (len(expected_pages), len(pages), matches, bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
