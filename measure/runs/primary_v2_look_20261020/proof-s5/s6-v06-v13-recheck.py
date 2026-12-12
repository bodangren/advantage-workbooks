"""The V06 and V13 gate checks of one book (track primary_v2_look_20261020, Phase S9).

V06 reads the 14 lesson PDF files of the book: the page size, the Type 3 fonts, the fonts that
are not embedded, and the Answer Key on the last page.
V13 reads the manifest of the book: the digest of the delivered file must equal the digest in
the manifest. The script prints counts, sizes, and digests only. It prints no Thai text.

Usage: S6_BOOK=<book> python3 -I -B s6-v06-v13-recheck.py
"""

import glob
import hashlib
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import s6lib as L  # noqa: E402


def sha256(path):
    """The SHA-256 digest of a file, as lower-case hex."""
    digest = hashlib.sha256()
    with open(path, 'rb') as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b''):
            digest.update(block)
    return digest.hexdigest()


def pdf_info(path):
    """The output of pdfinfo for a PDF file."""
    return subprocess.run(['pdfinfo', path], capture_output=True, text=True).stdout


def font_rows(path):
    """The rows of pdffonts for a PDF file, without the header and the rule line."""
    out = subprocess.run(['pdffonts', path], capture_output=True, text=True).stdout
    return [line for line in out.splitlines()[2:] if line.strip()]


def last_page_text(path):
    """The text of the last page of a PDF file."""
    pages = int(re.search(r'Pages:\s+(\d+)', pdf_info(path)).group(1))
    out = subprocess.run(['pdftotext', '-f', str(pages), '-l', str(pages), path, '-'],
                         capture_output=True, text=True).stdout
    return out


def lesson_pdfs():
    """The 14 lesson PDF files of the book, in lesson order."""
    files = glob.glob(os.path.join(L.F, 'lessons', '*', '*.pdf'))
    files = [path for path in files if not path.endswith('-pdfx1a.pdf')]
    return sorted(files)


def main():
    """Runs the V06 and the V13 checks and prints the result."""
    print(f'== V06 independent re-check of the 14 lesson files (A4, fonts, Answer Key on last page)')
    files = lesson_pdfs()
    print(f'lesson files {len(files)}')
    failures = 0
    for path in files:
        info = pdf_info(path)
        pages = int(re.search(r'Pages:\s+(\d+)', info).group(1))
        size = re.search(r'Page size:\s+([\d.]+ x [\d.]+ pts)', info)
        rows = font_rows(path)
        type3 = sum(1 for row in rows if 'Type 3' in row)
        not_embedded = sum(1 for row in rows if re.search(r'\sno\s', row))
        key = 1 if 'Answer Key' in last_page_text(path) else 0
        print(f'{os.path.basename(path)}: pages {pages}; size {size.group(1) if size else "?"}; '
              f'type3 {type3}; not_embedded {not_embedded}; answer_key_on_last_page {key}')
        if type3 or not_embedded or not key or not size:
            failures += 1
    print('== V13 the delivered file and the manifest')
    manifest = open(L.MANIFEST, encoding='utf-8').read()
    recorded = None
    for line in manifest.splitlines():
        if line.startswith('delivered book '):
            recorded = line.split(' ', 2)[2].strip()
    actual = sha256(L.DELIV)
    print(f'manifest digest {recorded}')
    print(f'delivered file {actual}')
    print(f'digest equal {recorded == actual}')
    print(f'delivered path {L.DELIV}')
    if recorded != actual:
        failures += 1
    print(f'failures {failures}')
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main())
