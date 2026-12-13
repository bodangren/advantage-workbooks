#!/usr/bin/env python3
"""Read the score box of the score box pages of a delivered book PDF and print the Latin text only.

Usage: python3 s9f3-scorebox-check.py [--content <folder>] --book <book> <pdf> <page> [<page> ...]

The book is the package folder name under content/primary (for example adventure-9.3 or quest-6.1;
the table of proof-s5/s6lib.py uses the same key). The pages are the score box pages of the PDF in
page order, one page for each lesson. The option --content names another folder that holds the book
folders (the control cases use a scratch copy); the default is content/primary of the repository.

The tool reads the text layer of the delivered PDF/X-1a file and prints one line per lesson: the
page, the count of scored items of the lesson, the total of the score box and the labels.

Exit codes:
  0  all 14 lessons match their rule
  1  the input is complete and at least one lesson does not match (a clean verdict)
  2  a usage or completeness failure: the tool gives no verdict

Completeness (each failure prints a message and exits 2):
  - the book folder holds exactly the lesson packages l01 to l14, and each lesson has 1 or more scored items;
  - the page list holds exactly 14 page numbers, all whole numbers, positive, distinct, in strictly
    increasing order, and each page is inside the page count of the PDF;
  - the text of each page can be extracted and holds a score box block (the words MY SCORE).
The tool then holds 14 results, one for each lesson index, and the last line says so.

The rule: the total of the score box equals the count of scored items of the lesson, and the labels
follow it. The count comes from the lesson package of the book (the length of `print.mcq` in
content/primary/<book>/l01.json to l14.json), never from the printed page, so an old fixed scale of
5 fails for a lesson with 4 questions.

Labels for a lesson with n scored items (the table of the chibi-quest look):
  n = 1   "/ 1", "Excellent (1/1)", "Review needed (0 or less)", and no "Good" label
  n >= 2  "/ n", "Excellent (n/n)", "Good (n-1/n)", "Review needed (n-2 or less)"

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


LESSONS = 14
EXPECTED_NAMES = ['l%02d.json' % n for n in range(1, LESSONS + 1)]


class Incomplete(Exception):
    """A usage or completeness failure: the tool exits 2 and gives no verdict."""


def lesson_counts(book: str, content: str) -> list:
    """The count of scored items of each of the 14 lessons of a book, read from its lesson packages."""
    folder = os.path.join(content, book)
    names = sorted(os.path.basename(p) for p in glob.glob(os.path.join(folder, 'l[0-9][0-9].json')))
    if names != EXPECTED_NAMES:
        missing = [n for n in EXPECTED_NAMES if n not in names]
        extra = [n for n in names if n not in EXPECTED_NAMES]
        raise Incomplete('the book %s needs the lesson packages l01 to l14: missing %s, extra %s' % (
            book, ' '.join(missing) or 'none', ' '.join(extra) or 'none'))
    counts = []
    for name in names:
        try:
            with open(os.path.join(folder, name), encoding='utf-8') as handle:
                counts.append(len(json.load(handle)['print']['mcq']))
        except (OSError, ValueError, KeyError, TypeError) as err:
            raise Incomplete('the lesson package %s of %s has no readable print.mcq (%s)' % (
                name, book, type(err).__name__))
    empty = [n for n, count in enumerate(counts, 1) if count < 1]
    if empty:
        raise Incomplete('the lessons %s of %s hold no scored item, so they print no score box' % (
            ' '.join(map(str, empty)), book))
    return counts


def pdf_page_count(pdf: str) -> int:
    """The page count of the PDF from pdfinfo."""
    run = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True)
    m = re.search(r'^Pages:\s+(\d+)', run.stdout, re.M)
    if run.returncode != 0 or not m:
        raise Incomplete('pdfinfo cannot read the page count of %s' % pdf)
    return int(m.group(1))


def parse_pages(raw: list, page_count: int) -> list:
    """The 14 page numbers: whole, positive, distinct, strictly increasing, inside the PDF."""
    pages = []
    for text in raw:
        if not re.fullmatch(r'[0-9]+', text):
            raise Incomplete('the page %r is not a whole number' % text)
        pages.append(int(text))
    if len(pages) != LESSONS:
        raise Incomplete('the page list holds %d pages, the book needs exactly %d (one for each lesson)' % (
            len(pages), LESSONS))
    for page in pages:
        if page < 1:
            raise Incomplete('the page %d is not a positive page number' % page)
    for before, after in zip(pages, pages[1:]):
        if after == before:
            raise Incomplete('the page %d is given twice' % after)
        if after < before:
            raise Incomplete('the pages are not in strictly increasing order (%d before %d)' % (before, after))
    for page in pages:
        if page > page_count:
            raise Incomplete('the page %d is outside the PDF (%d pages)' % (page, page_count))
    return pages


def page_text(pdf: str, page: int) -> str:
    """The compact text of one page; fails when the extraction fails or the page has no score box block."""
    run = subprocess.run(
        ['pdftotext', '-f', str(page), '-l', str(page), '-layout', pdf, '-'],
        capture_output=True, text=True)
    if run.returncode != 0:
        raise Incomplete('the text extraction of page %d failed (exit %d)' % (page, run.returncode))
    compact = re.sub(r'\s+', '', THAI.sub('', run.stdout))
    if compact.count('MYSCORE') != 1:
        raise Incomplete('the page %d holds %d score box blocks, it needs exactly 1' % (
            page, compact.count('MYSCORE')))
    return compact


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
    content = os.path.join(REPO, 'content', 'primary')
    if args[:1] == ['--content'] and len(args) >= 2:
        content, args = args[1], args[2:]
    if len(args) < 3 or args[0] != '--book':
        print('usage: s9f3-scorebox-check.py [--content <folder>] --book <book> <pdf> <page> [<page> ...]',
              file=sys.stderr)
        return 2
    book, pdf, raw_pages = args[1], args[2], args[3:]
    try:
        counts = lesson_counts(book, content)
        if not os.path.isfile(pdf):
            raise Incomplete('the PDF %s is not a file' % pdf)
        pages = parse_pages(raw_pages, pdf_page_count(pdf))
        print('book %s, lessons %d, scored items by lesson %s' % (book, len(counts), ' '.join(map(str, counts))))
        print('pages passed: %s' % ' '.join(map(str, pages)))
        results = {}
        for lesson, page in enumerate(pages, 1):
            ok, total, exc, good, rev = page_ok(counts[lesson - 1], page_text(pdf, page))
            results[lesson] = (page, ok)
            print('lesson %d page %d: expected %d, total %s, Excellent %s, Good %s, Review needed %s, rule_ok %s' % (
                lesson, page, counts[lesson - 1], total,
                exc.group(0) if exc else 'NONE',
                good.group(0) if good else 'NONE',
                rev.group(0) if rev else 'NONE',
                ok))
    except Incomplete as err:
        print('INCOMPLETE: %s' % err, file=sys.stderr)
        print('exit 2: no verdict', file=sys.stderr)
        return 2
    if sorted(results) != list(range(1, LESSONS + 1)):
        print('INCOMPLETE: the results do not cover the lessons 1 to %d' % LESSONS, file=sys.stderr)
        return 2
    matches = sum(1 for _, ok in results.values() if ok)
    bad = LESSONS - matches
    print('lessons %d, pages %d, matches %d, mismatches %d' % (LESSONS, len(pages), matches, bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
