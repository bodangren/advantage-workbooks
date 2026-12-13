"""Compare the page text of the rebuilt Quest 6.2 book with the round 1 copy (gate F2-G7).

The fix round 2 moves the table of contents of Quest 6.2 to two pages, so every page from the
tracker on moves one page later. The text of a page of the new book must equal the text of the
page one earlier in the round 1 copy, after the `Page N` footer is removed and the white space is
normalised. The script prints counts, page numbers, and digests only.

Every character of the class U+0E00 to U+0E7F is dropped before any comparison and before any
print, so the script holds no Thai text.

Usage: python3 -I -B s9-fix2-toc-text.py <new-book.pdf> <round-1-copy.pdf>
"""

import hashlib
import os
import re
import subprocess
import sys

THAI = re.compile('[\u0e00-\u0e7f]')
FOOTER = re.compile(r'^\s*Page\s+\d+\s*$')


def page_texts(pdf):
    """The text of every page of a PDF, as one list (page 1 is index 0)."""
    out = subprocess.run(['pdftotext', pdf, '-'], capture_output=True, text=True).stdout
    pages = out.split('\f')
    if pages and not pages[-1].strip():
        pages.pop()
    return pages


def clean(text):
    """The text of a page without Thai characters, without the page footer, and with single spaces."""
    lines = [line for line in THAI.sub('', text).splitlines() if not FOOTER.match(line)]
    return re.sub(r'\s+', ' ', ' '.join(lines)).strip()


def tracker_page(texts):
    """The page of the progress tracker, or 0."""
    for page, text in enumerate(texts, 1):
        first = next((line.strip() for line in text.splitlines() if line.strip()), '')
        if first == 'My Reading Journey':
            return page
    return 0


def digest(text):
    """The SHA-256 digest of a text, as lower-case hex."""
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def main(argv):
    """Compares the two books and prints the result."""
    if len(argv) < 2:
        print('usage: s9-fix2-toc-text.py <new-book.pdf> <round-1-copy.pdf>', file=sys.stderr)
        return 2
    new_path, old_path = argv[0], argv[1]
    new_raw, old_raw = page_texts(new_path), page_texts(old_path)
    new = [clean(text) for text in new_raw]
    old = [clean(text) for text in old_raw]
    tracker = tracker_page(new_raw)
    tracker_old = tracker_page(old_raw)
    compared = 0
    differing = []
    if tracker:
        for page in range(tracker, len(new) + 1):
            if page - 1 > len(old):
                break
            compared += 1
            if new[page - 1] != old[page - 2]:
                differing.append(page)
    print(f'new book {os.path.basename(new_path)}: pages {len(new)}, tracker_page {tracker}')
    print(f'round 1 copy {os.path.basename(old_path)}: pages {len(old)}, tracker_page {tracker_old}')
    print(f'compared pages {compared}, differing pages {len(differing)}')
    print('differing page numbers: ' + (', '.join(map(str, differing)) if differing else 'none'))
    for page in differing[:5]:
        print(f'page {page}: new digest {digest(new[page - 1])[:16]}, round 1 page {page - 1} digest {digest(old[page - 2])[:16]}')
    return 1 if differing else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
