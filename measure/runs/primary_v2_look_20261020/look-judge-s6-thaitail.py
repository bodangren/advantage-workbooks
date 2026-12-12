"""Look judge S6: is the Thai translation of each lesson printed to its end (no clipped tail)?

Usage: python3 -I -B look-judge-s6-thaitail.py <pdf> <project-dir> <lesson-end-pages-csv>
For each lesson it finds the Thai translation field of the lesson file, removes spaces and Thai combining marks
(the PDF text layer drops tone marks), and checks that the tail of the translation (last 25 base letters) and the
head (first 25) both stand in the text of the Thai translation page, and that the letter counts are within 3 percent.
It prints booleans and counts only. It prints no Thai.
"""

import json
import os
import re
import subprocess
import sys

MARKS = re.compile('[ัิ-ฺ็-๎]')
THAI = re.compile('[฀-๿]')


def thai_strings(obj, out):
    """Collect every string with Thai letters that sits under a key that looks like a translation."""
    if isinstance(obj, dict):
        for k, v in obj.items():
            if isinstance(v, str) and THAI.search(v) and len(v) > 200:
                out.append((k, v))
            else:
                thai_strings(v, out)
    elif isinstance(obj, list):
        # a list of strings that hold Thai (paragraphs): join them
        if obj and all(isinstance(v, str) for v in obj) and any(THAI.search(v) for v in obj) and sum(len(v) for v in obj) > 200:
            out.append(('list', ' '.join(obj)))
        for v in obj:
            thai_strings(v, out)


def base(s):
    """Base letters only: no spaces, no combining marks, no digits, no Latin."""
    s = MARKS.sub('', s)
    return ''.join(ch for ch in s if 'ก' <= ch <= 'ฮ' or ch in 'ะาำเแโใไๅ')


def main():
    pdf, project, pages = sys.argv[1:4]
    files = sorted(f for f in os.listdir(project) if f.endswith('_workbook.json'))
    ends = [int(p) for p in pages.split(',')]
    allok = 0
    for n, (f, p) in enumerate(zip(files, ends), start=1):
        d = json.load(open(os.path.join(project, f), encoding='utf-8'))
        paras = d.get('translation_paragraphs') or []
        found = [('translation_paragraphs', ' '.join(p.get('text', '') for p in paras if isinstance(p, dict)))]
        if not paras:
            print(f'lesson {n}: no Thai translation field found')
            continue
        k, text = found[0]
        page = subprocess.run(['pdftotext', '-f', str(p), '-l', str(p), pdf, '-'], check=True, capture_output=True).stdout.decode('utf-8', 'replace')
        a, b = base(text), base(page)
        head, tail = a[:25], a[-25:]
        ok_head, ok_tail = head in b, tail in b
        ratio = len(b) / max(1, len(a))
        good = ok_head and ok_tail and 0.97 <= ratio <= 1.03
        allok += 1 if good else 0
        print(f'lesson {n} page {p}: field {k!r}; base letters package {len(a)}, page {len(b)}, ratio {ratio:.3f}; head found {ok_head}; tail found {ok_tail}; ok {good}')
    print('lessons with the whole Thai translation printed:', allok, 'of', len(ends))


if __name__ == '__main__':
    main()
