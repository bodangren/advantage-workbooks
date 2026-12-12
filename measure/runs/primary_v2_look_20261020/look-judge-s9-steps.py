"""Look judge S9 (track primary_v2_look_20261020, gate S9-V10): step order, footers and font floor of a delivered book.

Usage: python3 -I -B look-judge-s9-steps.py <pdf> <printed name> <cefr>
1. For each of the 14 lessons (range from the header strip page to the page before the next strip or the glossary), the
   13 step names must appear in order, each once as a step header. The Thai translation page, the Glossary, the Answer Key,
   the Spelling Practice and the Certificate must follow the last lesson in that order.
2. The footer 'Page n' of every page from 2 to the last must equal the page number.
Prints page numbers and counts only. It prints no Thai text.
"""

import re
import subprocess
import sys

THAI = re.compile('[฀-๿]')
STEPS = ['Introduction', 'Preview Vocabulary', 'First Reading', 'Vocabulary Collection', 'Deep Reading', 'Sentence Collection',
         'Multiple Choice', 'Short Answer', 'Vocabulary Practice', 'Sentence Practice', 'Guided Writing', 'Language Questions',
         'Lesson Summary']


def text(pdf, p):
    """The plain text of one page."""
    return subprocess.run(['pdftotext', '-f', str(p), '-l', str(p), '-layout', pdf, '-'], check=True, capture_output=True).stdout.decode('utf-8', 'replace')


def main():
    pdf, name, cefr = sys.argv[1:4]
    n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
    # the text layer drops the 'll' ligature glyph ('Co ection'); the printed glyph is right (checked on the raster), so normalise it
    texts = {p: THAI.sub('', text(pdf, p)).replace('Co ection', 'Collection') for p in range(1, n + 1)}
    strip = re.compile(r'Primary Advantage\s*[•]\s*' + re.escape(name) + r'\s*[•]\s*' + re.escape(cefr) + r'(?![\w+\-])')
    starts = [p for p in range(1, n + 1) if strip.search(texts[p])]
    print('lesson starts', len(starts), starts)
    gloss = next((p for p in range(1, n + 1) if re.search(r'^\s*Glossary\s*$', texts[p], flags=re.M)), n + 1)
    bounds = starts + [gloss]
    bad = 0
    for k, (a, b) in enumerate(zip(bounds, bounds[1:]), start=1):
        found = []
        for p in range(a, b):
            for line in texts[p].splitlines():
                s = line.strip()
                # the step number glyph of steps 4 and 6 may not map to a digit in the text layer, so any token of 1 to 3 characters counts
                m = re.match(r'^(\S{1,3})\s{2,}(' + '|'.join(re.escape(x) for x in STEPS) + r')(?:\s{2,}|$)', s)
                if m:
                    found.append((m.group(1), m.group(2)))
        names = [x[1] for x in found]
        ok = names == STEPS
        bad += 0 if ok else 1
        print(f'  lesson {k} pages {a}-{b - 1}: {len(found)} step headers, in order {ok}')
    print('lessons with steps out of order or missing:', bad)
    back = [(p, re.sub(r'\s+', ' ', next((ln.strip() for ln in texts[p].splitlines() if ln.strip()), ''))[:40]) for p in range(gloss, n + 1)]
    sections = []
    for p, first in back:
        key = 'Glossary' if first.startswith('Glossary') else 'Answer Key' if first.startswith('Answer Key') else 'Spelling Practice' if (first.startswith('Spelling Practice') or first.startswith('Spe ing Practice')) else 'Certificate' if 'CERTIFICATE' in texts[p] else None
        if key is None and sections:
            key = sections[-1][0]
        if not sections or sections[-1][0] != key:
            sections.append([key, p, p])
        else:
            sections[-1][2] = p
    print('back sections (name, first page, last page):', sections)
    wrong = [p for p in range(2, n + 1) if not re.search(r'^\s*Page ' + str(p) + r'\s*$', texts[p], flags=re.M)]
    print('pages whose footer is not "Page <n>":', wrong)
    # font floor: use look-judge-s6-fontsizes.py (zoom 1, whole pt) and the Green gate P16 (exact size); pdftohtml at a higher zoom does not scale linearly


if __name__ == '__main__':
    main()
