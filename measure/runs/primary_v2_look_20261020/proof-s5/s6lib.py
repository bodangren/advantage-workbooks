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
GATES = os.path.join(RUNS, os.environ.get('S6_GATES', 's6-gates'))
F = os.path.expanduser('~/Desktop/print-ready/primary-v2-look/s6-quest5')
BOOK = os.path.join(F, 'quest-5-a1.pdf')
DELIV = os.path.expanduser('~/Desktop/print-ready/Primary-Advantage-Quest-5_PDFX-1a.pdf')
PROOF_L01 = os.path.expanduser('~/Desktop/print-ready/primary-v2-look/proof-s5-r11/quest5-l01.pdf')
LOOK = os.path.expanduser(os.environ.get('S6_LOOK', '~/.cache/s6-look'))
FILTERED = os.path.expanduser('~/.cache/tmp/s6-thai-filtered')
PACKAGES = [os.path.join(REPO, 'content/primary/quest-5', f'l{n:02d}.json') for n in range(1, 15)]
PROJECT = os.path.join(REPO, 'primary/quest-5-a1')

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
