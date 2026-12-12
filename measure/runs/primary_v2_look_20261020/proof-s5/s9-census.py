"""The character census of a book (track primary_v2_look_20261020, Phase S9, gate S9-V05).

It lists every non-ASCII, non-Thai character of the book text (the Chrome book PDF text layer)
with its Unicode name and the book pages where it prints, and marks each character that the
reference book (the held Chrome book of the first table row, read only) does not hold. The look judge zooms on the
pages of every marked character. It prints no Thai text.

Usage: S6_BOOK=<package folder> python3 -I -B s9-census.py
"""

import os
import subprocess
import sys
import unicodedata

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import s6lib as L  # noqa: E402

_REF = next(iter(L.BOOKS.values()))
REFERENCE = os.path.join(L.PRINT_READY, _REF['work'], _REF['project'] + '.pdf')


def census(pdf):
    """The pages of every non-ASCII, non-Thai character of a PDF text layer."""
    text = subprocess.run(['pdftotext', pdf, '-'], capture_output=True, text=True).stdout
    found = {}
    for page, body in enumerate(text.split('\f'), 1):
        for char in set(body):
            if ord(char) > 127 and not L.THAI.match(char) and not char.isspace():
                found.setdefault(char, []).append(page)
    return found


def main():
    """Writes census.txt into the gate folder and prints the counts."""
    book = census(L.BOOK)
    reference = census(REFERENCE)
    lines = [f'census of {os.path.basename(L.BOOK)}: {len(book)} non-ASCII, non-Thai characters; reference {os.path.basename(REFERENCE)} holds {len(reference)}']
    new = 0
    for char in sorted(book, key=ord):
        mark = 'also in the reference book' if char in reference else 'NEW (the reference book does not hold it)'
        new += 0 if char in reference else 1
        pages = book[char]
        shown = ','.join(map(str, pages[:40])) + (f' ... ({len(pages)} pages)' if len(pages) > 40 else '')
        lines.append(f'U+{ord(char):04X} {unicodedata.name(char, "UNNAMED")} [{char}] {mark}; pages {shown}')
    lines.append(f'new characters {new}; every listed character has at least one page: {all(book[c] for c in book)}')
    path = os.path.join(L.GATES, 'v05-census.txt')
    os.makedirs(L.GATES, exist_ok=True)
    open(path, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
    print('\n'.join(lines))
    return 0


if __name__ == '__main__':
    sys.exit(main())
