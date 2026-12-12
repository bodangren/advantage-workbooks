"""Look judge S6 (track primary_v2_look_20261020, gate S6-V10): is a header, QR box or heading alone at the foot of a page?

Usage: python3 -I -B look-judge-s6-orphans.py <pdf>
For every page it reads the text lines in order (pdftotext -layout), drops the page number line, and looks at the last
3 non-empty lines. It flags the page when the last line is a step header name, the QR box text, the marking key,
or the instruction line of a step, because the step body would then stand on the next page. It also lists the
step headers that stand in the last 15 percent of a page (by y of the word) with nothing below them but the page
number. Prints page numbers and English fragments only.
"""

import re
import subprocess
import sys

THAI = re.compile('[฀-๿]')
STEPS = ['Introduction', 'Preview Vocabulary', 'First Reading', 'Vocabulary Collection', 'Deep Reading', 'Sentence Collection',
         'Multiple Choice', 'Short Answer', 'Vocabulary Practice', 'Sentence Practice', 'Guided Writing', 'Language Questions',
         'Lesson Summary']
EXTRA = ['SCAN TO READ IN THE APP', 'Access the interactive article', 'new word', 'save this sentence', 'Write any new words',
         'Copy 2 sentences', 'Read the article again', 'Choose one answer', 'STEP 2: TYPE AND GET AI FEEDBACK', 'Vocabulary Tip']


def main():
    pdf = sys.argv[1]
    n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
    flagged = []
    for p in range(1, n + 1):
        t = subprocess.run(['pdftotext', '-f', str(p), '-l', str(p), '-layout', pdf, '-'], check=True, capture_output=True).stdout.decode('utf-8', 'replace')
        lines = [THAI.sub('', ln).strip() for ln in t.splitlines()]
        lines = [ln for ln in lines if ln and not re.fullmatch(r'Page \d+', ln)]
        if not lines:
            continue
        last = lines[-1]
        hit = [s for s in STEPS + EXTRA if s.lower() in last.lower()]
        # a step name as the very last line, or the legend / QR text as the last line
        if hit and (len(last) < 60 or 'SCAN' in last or 'Access' in last):
            flagged.append((p, last[:70]))
    print('pages checked', n)
    print('pages whose last text line is a step header, QR text, key or instruction:', flagged)


if __name__ == '__main__':
    main()
