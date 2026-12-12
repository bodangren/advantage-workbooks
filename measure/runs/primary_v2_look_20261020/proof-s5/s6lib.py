"""Shared helpers of the S6 book checks (track primary_v2_look_20261020, Phase S6).

It loads the S5 driver `checks.py` as a module, so the S6 checks reuse its page-reading
functions, and it reads the book PDF: page texts, lesson page ranges, and step rows.
It prints no Thai text.
"""

import importlib.util
import os
import re
import subprocess
import sys

REPO = '/home/daniebo/Desktop/Workbooks'
RUNS = os.path.join(REPO, 'measure/runs/primary_v2_look_20261020')
P = os.path.join(RUNS, 'proof-s5')
PRINT_READY = os.path.expanduser('~/Desktop/print-ready')


def _row(folder, project, series, level, cefr, qr, proof=None, **extra):
    """One row of the book table; every value that the table does not name is derived from the folder name."""
    name = f'{series} {level}'
    row = {
        'project': project, 'series': series, 'level': level, 'cefr': cefr, 'qr': qr, 'lessons': 14,
        'delivery': f'Primary-Advantage-{name.replace(" ", "-")}_PDFX-1a.pdf', 'proof': proof,
        'work': f'primary-v2-look/s9-{folder}', 'gates': f's9-{folder}-gates', 'manifest': f's9-{folder}-manifest.txt',
        'look': f'~/.cache/s9-{folder}-look', 'filtered': f'~/.cache/tmp/s9-{folder}-thai-filtered', 'tag': f's9-{folder}',
        'manifest_prefix': 'S9', 'orphans': {}, 'superseded': '', 'registry_baseline': '',
    }
    row.update(extra)
    return row


# The book table: package folder, project folder, series word, level number, CEFR text, QR key, S5 proof (file, lesson) or None.
# S6_BOOK picks the row; the default is the first row, whose values are the values of the S6 round.
BOOKS = {
    'quest-5': _row(
        'quest-5', 'quest-5-a1', 'Quest', '5', 'A1', 'q5', ('primary-v2-look/proof-s5-r11/quest5-l01.pdf', 1),
        work='primary-v2-look/s6-quest5', gates='s6-gates', manifest='s6-manifest.txt', look='~/.cache/s6-look',
        filtered='~/.cache/tmp/s6-thai-filtered', tag='s6', manifest_prefix='S6',
        orphans={4: 51, 8: 109, 9: 124, 13: 181, 14: 196}, earlier_pages=229,
        # The manifest of this book was written before the registry line rule (D-S9-3); the line is read at the S6 close commit.
        registry_baseline='ca3c598b22e197c51dde06a0880cf755e9fc4d07',
        superseded='superseded_digest 76b2d462 (the 229-page book of run 10677: orphan step 3 headers on 5 pages and the Origins preface; held, never released, replaced by the fix round 1 rebuild)'),
    'quest-6.1': _row('quest-6.1', 'quest-6.1-a1', 'Quest', '6.1', 'A1+', 'q6-1'),
    'quest-6.2': _row('quest-6.2', 'quest-6.2-a1', 'Quest', '6.2', 'A1+', 'q6-2'),
    'adventure-7.1': _row('adventure-7.1', 'adventure-7.1-a2', 'Adventure', '7.1', 'A2-', 'a7-1'),
    'adventure-7.2': _row('adventure-7.2', 'adventure-7.2-a2', 'Adventure', '7.2', 'A2-', 'a7-2'),
    'adventure-8.1': _row('adventure-8.1', 'adventure-8.1-a2', 'Adventure', '8.1', 'A2', 'a8-1'),
    'adventure-8.2': _row('adventure-8.2', 'adventure-8.2-a2', 'Adventure', '8.2', 'A2', 'a8-2'),
    'adventure-8.3': _row('adventure-8.3', 'adventure-8.3-a2', 'Adventure', '8.3', 'A2', 'a8-3'),
    'adventure-9.1': _row('adventure-9.1', 'adventure-9.1-a2', 'Adventure', '9.1', 'A2+', 'a9-1'),
    'adventure-9.2': _row('adventure-9.2', 'adventure-9.2-a2', 'Adventure', '9.2', 'A2+', 'a9-2', ('primary-v2-look/proof-s5-r11/adventure92-l09.pdf', 9)),
    'adventure-9.3': _row('adventure-9.3', 'adventure-9.3-a2', 'Adventure', '9.3', 'A2+', 'a9-3'),
}
KEY = os.environ.get('S6_BOOK') or next(iter(BOOKS))
if KEY not in BOOKS:
    raise SystemExit(f'S6_BOOK {KEY!r} is not in the book table: {", ".join(BOOKS)}')
B = BOOKS[KEY]
PROJECT_ID, SERIES, LEVEL_NUMBER, CEFR, QR_KEY, LESSON_COUNT = B['project'], B['series'], B['level'], B['cefr'], B['qr'], B['lessons']
NAME = f'{SERIES} {LEVEL_NUMBER}'
NAME_HYPHEN = NAME.replace(' ', '-')
PKG_REL = f'content/primary/{KEY}'
# The render scope of P8. The registry file is not hashed as a whole (decision D-S9-3): a line of another book must not
# stale this book. P8 compares the registry line of this book instead (see registry_line).
REGISTRY_REL = 'dashboard/lib/print/book-lessons.ts'
REGISTRY_FILE = os.path.join(REPO, REGISTRY_REL)
SCOPE = ['dashboard', ':(exclude)dashboard/__tests__', f':(exclude){REGISTRY_REL}', PKG_REL, f'primary/{PROJECT_ID}']
GATES = os.path.join(RUNS, os.environ.get('S6_GATES', B['gates']))
MANIFEST = os.path.join(RUNS, os.environ.get('S6_MANIFEST', B['manifest']))
# The S6 fix round 1 rebuilds a book outside the held folders, so the held file keeps its bytes.
# S6_WORK names the work folder, S6_DELIV the delivered file, and S6_MANIFEST the manifest file.
F = os.path.join(PRINT_READY, os.environ.get('S6_WORK') or B['work'])
BOOK = os.path.join(F, f'{PROJECT_ID}.pdf')
DELIV = os.path.join(PRINT_READY, os.environ.get('S6_DELIV') or B['delivery'])
PROOF = os.path.join(PRINT_READY, B['proof'][0]) if B['proof'] else None
PROOF_LESSON = B['proof'][1] if B['proof'] else 0
LOOK = os.path.expanduser(os.environ.get('S6_LOOK', B['look']))
FILTERED = os.path.expanduser(B['filtered'])
PACKAGES = [os.path.join(REPO, PKG_REL, f'l{n:02d}.json') for n in range(1, LESSON_COUNT + 1)]
PROJECT = os.path.join(REPO, 'primary', PROJECT_ID)
BOOK_HTML = [f'{PROJECT_ID}.html', f'{PROJECT_ID}.print.html', f'{PROJECT_ID}.local.html']

os.environ.setdefault('S5_ROUND', 's6')
os.environ.setdefault('S5_FOLDER', F)
os.environ.setdefault('S5_FILTERED', FILTERED)
_spec = importlib.util.spec_from_file_location('s5checks', os.path.join(P, 'checks.py'))
S5 = importlib.util.module_from_spec(_spec)
sys.modules['s5checks'] = S5
_spec.loader.exec_module(S5)

THAI = S5.THAI


def page_texts(pdf):
    """The text of every page of a PDF, as one list (page 1 is index 0)."""
    out = subprocess.run(['pdftotext', pdf, '-'], capture_output=True, text=True).stdout
    pages = S5.page_count(pdf)
    parts = out.split('\f')
    return parts[:pages]


def flat(text):
    """The text with single spaces."""
    return re.sub(r'\s+', ' ', text)


def lesson_ranges(texts):
    """The first and last page of each lesson, from the `LESSON n` header line and the glossary page."""
    starts = {}
    for page, text in enumerate(texts, 1):
        for line in text.splitlines():
            match = re.fullmatch(r'\s*LESSON (\d+)\s*', line)
            if match:
                starts.setdefault(int(match.group(1)), page)
    glossary = next((page for page, text in enumerate(texts, 1)
                     if (next((ln for ln in text.splitlines() if ln.strip()), '').strip() == 'Glossary')), len(texts) + 1)
    ranges = {}
    numbers = sorted(starts)
    for index, number in enumerate(numbers):
        end = starts[numbers[index + 1]] - 1 if index + 1 < len(numbers) else glossary - 1
        ranges[number] = (starts[number], end)
    return ranges


def section_of(texts, ranges):
    """The section name of every page: front matter, lesson n, glossary, answer key, spelling practice, certificate."""
    names = []
    current = 'Front matter'
    lesson_of = {}
    for number, (a, b) in ranges.items():
        for page in range(a, b + 1):
            lesson_of[page] = number
    for page, text in enumerate(texts, 1):
        first = next((ln.strip() for ln in text.splitlines() if ln.strip()), '')
        if page in lesson_of:
            current = f'Lesson {lesson_of[page]}'
        elif first == 'Glossary':
            current = 'Glossary'
        elif first == 'Answer Key':
            current = 'Answer Key'
        elif first.startswith('Spelling Practice'):
            current = 'Spelling Practice'
        elif first.startswith('CERTIFICATE'):
            current = 'Certificate'
        elif first == 'Table of Contents':
            current = 'Table of Contents'
        elif first == 'Preface':
            current = 'Preface'
        elif first == 'My Reading Journey':
            current = 'Progress tracker'
        elif page == 1:
            current = 'Title page'
        names.append(current)
    return names


def step_rows(pdf, texts, ranges):
    """The S5 step rows of every page, read lesson by lesson (the previous step resets at a lesson start).

    A page outside the lessons carries no step. The rule for a continued step is the rule of
    `expected_rows` in checks.py: a page continues the last step of the page before when the first
    step header sits more than GAP_LIMIT points under the top of the text.
    """
    lesson_start = {a: number for number, (a, b) in ranges.items()}
    inside = set()
    for a, b in ranges.values():
        inside.update(range(a, b + 1))
    rows = []
    previous = 0
    for page in range(1, len(texts) + 1):
        if page not in inside:
            rows.append({'page': page, 'primary': 0, 'others': [], 'continued': 0, 'translation': False})
            continue
        if page in lesson_start:
            previous = 0
        found, gap, thai, total = S5.page_geometry(pdf, page)
        translation = not found and total > 0 and thai * 2 > total
        continued = 0
        if not translation and previous and previous not in found and (not found or gap > S5.GAP_LIMIT):
            continued = previous
        primary = 0 if translation else (found[0] if found else continued)
        rows.append({'page': page, 'primary': primary, 'others': found[1:], 'continued': continued, 'translation': translation})
        if found:
            previous = found[-1]
    return rows


def registry_line(source):
    """The PRINT_BOOKS entry line of this book in the text of the registry file (stripped), or an empty string."""
    match = re.search(r"^[ \t]*'" + re.escape(KEY) + r"':[^\n]*$", source, re.M)
    return match.group(0).strip() if match else ''


def shell_lines():
    """The book values as shell assignments, so the shell scripts read the same table."""
    import shlex
    pairs = {
        'B_KEY': KEY, 'B_PROJECT': PROJECT_ID, 'B_NAME': NAME, 'B_NAME_HYPHEN': NAME_HYPHEN, 'B_QR': QR_KEY, 'B_PKG_REL': PKG_REL,
        'B_F': F, 'B_DELIV': DELIV, 'B_GATES_NAME': os.path.basename(GATES), 'B_FILTERED': FILTERED, 'B_TAG': B['tag'], 'B_LOOK': LOOK,
        'B_LESSONS': str(LESSON_COUNT),
    }
    return [f'{name}={shlex.quote(value)}' for name, value in pairs.items()]


if __name__ == '__main__' and sys.argv[1:] == ['--shell']:
    print('\n'.join(shell_lines()))
