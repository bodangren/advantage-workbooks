"""The V06 and V13 gate checks of one book (track primary_v2_look_20261020, Phase S9).

V06 reads the 14 lesson PDF files of the book: the set of files (it must equal the `lessonpdf` lines
of the manifest, name and digest), the A4 page size, the `-pdfx1a.pdf` counterpart of every file, the
Type 3 fonts, the fonts that are not embedded, and the Answer Key on the last page. A missing file,
an extra file, a changed file, a size other than A4, or a missing counterpart is a failure.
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


A4_WIDTH, A4_HEIGHT, A4_TOLERANCE = 595.28, 841.89, 1.0


def manifest_lessons(manifest):
    """The lines `lessonpdf <name> <digest>` of the manifest text, as a list of (name, digest)."""
    rows = []
    for line in manifest.splitlines():
        parts = line.split()
        if len(parts) == 3 and parts[0] == 'lessonpdf':
            rows.append((parts[1], parts[2]))
    return rows


def lesson_pdfs():
    """The 14 lesson PDF files of the book, in lesson order."""
    files = glob.glob(os.path.join(L.F, 'lessons', '*', '*.pdf'))
    files = [path for path in files if not path.endswith('-pdfx1a.pdf')]
    return sorted(files)


def main():
    """Runs the V06 and the V13 checks and prints the result."""
    print('== V06 independent re-check of the 14 lesson files (set, A4, counterparts, fonts, Answer Key on last page)')
    manifest = open(L.MANIFEST, encoding='utf-8').read()
    expected = manifest_lessons(manifest)
    expected_names = sorted(name for name, _ in expected)
    files = lesson_pdfs()
    names = sorted(os.path.basename(path) for path in files)
    print(f'manifest lessonpdf lines {len(expected)}, lesson files {len(files)}')
    failures = 0
    if len(expected) != L.LESSON_COUNT:
        print(f'FAIL the manifest holds {len(expected)} lessonpdf lines, not {L.LESSON_COUNT}')
        failures += 1
    if len(set(expected_names)) != len(expected_names):
        print('FAIL the manifest holds a repeated lessonpdf name')
        failures += 1
    missing = sorted(set(expected_names) - set(names))
    extra = sorted(set(names) - set(expected_names))
    if len(names) != len(set(names)):
        print('FAIL a lesson file name occurs in more than one folder')
        failures += 1
    for name in missing:
        print(f'FAIL missing lesson file {name}')
    for name in extra:
        print(f'FAIL extra lesson file {name}')
    failures += len(missing) + len(extra)
    digests = dict(expected)
    for path in files:
        name = os.path.basename(path)
        actual = sha256(path)
        want = digests.get(name)
        if want is not None and want != actual:
            print(f'FAIL {name}: digest {actual[:16]} differs from the manifest digest {want[:16]}')
            failures += 1
        info = pdf_info(path)
        pages = re.search(r'Pages:\s+(\d+)', info)
        size = re.search(r'Page size:\s+([\d.]+) x ([\d.]+) pts', info)
        rows = font_rows(path)
        type3 = sum(1 for row in rows if 'Type 3' in row)
        not_embedded = sum(1 for row in rows if re.search(r'\sno\s', row))
        key = 1 if pages and 'Answer Key' in last_page_text(path) else 0
        a4 = bool(size) and abs(float(size.group(1)) - A4_WIDTH) <= A4_TOLERANCE and abs(float(size.group(2)) - A4_HEIGHT) <= A4_TOLERANCE
        counterpart = path[:-len('.pdf')] + '-pdfx1a.pdf'
        has_counterpart = os.path.isfile(counterpart)
        print(f'{name}: pages {pages.group(1) if pages else "?"}; size {size.group(1) + " x " + size.group(2) if size else "?"} pts; a4 {int(a4)}; '
              f'type3 {type3}; not_embedded {not_embedded}; answer_key_on_last_page {key}; pdfx1a_counterpart {int(has_counterpart)}')
        if type3 or not_embedded or not key or not a4 or not has_counterpart:
            failures += 1
    counterparts = sum(1 for path in files if os.path.isfile(path[:-len('.pdf')] + '-pdfx1a.pdf'))
    print(f'lesson files {len(files)}, pdfx1a counterparts {counterparts}')
    print('== V13 the delivered file and the manifest')
    recorded = None
    for line in manifest.splitlines():
        if line.startswith('delivered book '):
            recorded = line.split(' ', 2)[2].strip()
    if not os.path.isfile(L.DELIV):
        print(f'FAIL the delivered file does not exist: {L.DELIV}')
        print(f'failures {failures + 1}')
        return 1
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
