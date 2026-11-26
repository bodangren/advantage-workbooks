#!/usr/bin/env python3
"""Write the Thai check folder of the Phase 5 audit content fixes (B-1, M-6, m-8).

Usage: jr-green-p59-thai-check.py <head-dir> <work-dir> <out-dir>

The head dir holds the HEAD copies `wNN.in`, and the work dir holds the fixed copies `wNN.json`
(weeks 9 to 16). The script lists each changed Thai line with its old and new text, where the line
is used, and the reason. It also lists the Thai teacher-key lines that the build generates from the
data and the Thai labels of `dashboard/lib/storytime/i18n.ts`. It writes THAI-LINES.md, README.md,
and MANIFEST.txt (sha256) into the out dir.
"""
import hashlib
import json
import os
import sys

WRITE_WORD = {9: ('dad', 'dot'), 10: ('man', 'sad'), 11: ('ten', 'den'), 12: ('hat', 'had'), 13: ('pot', 'not'), 14: ('fan', 'hot'), 15: ('dog', 'peg')}
# The Thai labels of i18n.ts (th): writeWord and pictureSort.
TH_WRITE_WORD = 'เขียนคำ '
TH_SORT_FIRST = 'แยกภาพตามเสียงแรก'
TH_SORT_MIDDLE = 'แยกภาพตามเสียงกลางคำ'


def e5(week):
    for script in week['scripts']:
        for step in script['steps']:
            if step['id'] == 'E5':
                return step
    raise SystemExit('no E5')


def main():
    head, work, out = sys.argv[1:4]
    os.makedirs(out, exist_ok=True)
    rows = []
    for w in range(9, 16):
        old = json.load(open(f'{head}/w{w:02d}.in', encoding='utf-8'))
        new = json.load(open(f'{work}/w{w:02d}.json', encoding='utf-8'))
        so, sn = e5(old)['th'], e5(new)['th']
        for key in ('teacherActions', 'teacherLanguage', 'studentActions'):
            for i, (a, b) in enumerate(zip(so[key], sn[key])):
                if a != b:
                    rows.append((f'w{w:02d}', f'Teacher book, week {w} Script E5 (step "Check"), field th.{key}[{i}]', a, b,
                                 'The write-word of check row 7 changed (audit m-8: the old word was also printed in row 4 on the same page). Only the Latin word changed.'))
    keys = []
    for w, (o, n) in WRITE_WORD.items():
        keys.append((f'w{w:02d}', f'Teacher book, answer key of the check page of week {w}, row 7 (generated from `check.items`)', TH_WRITE_WORD + o, TH_WRITE_WORD + n,
                     'Generated line: the Thai label of the write-word row plus the word. The label is the old label.'))
    a_old = TH_SORT_MIDDLE + ': /a/: cat, hat; /e/: ten, pen'
    a_new = TH_SORT_FIRST + ': /a/: apple, ant; /e/: egg, elephant'
    keys.append(('w16', 'Teacher book, answer key of Review 2 (day 2), the picture-sort row (generated from `block.days[1].paper`)', a_old, a_new,
                 'Generated line (audit B-1): the page asked for pictures that start with /a/ and /e/, but the old key sorted by the middle sound. Both Thai labels already exist in the build; only the choice of label and the picture words changed.'))
    lines = ['# Thai lines changed by the Phase 5 audit content fixes (Storytime Level 2, unit 2)', '',
             f'Part A: {len(rows)} Thai lines of the week files (Script E5). Part B: {len(keys)} Thai key lines that the build generates.', '']
    for title, items in (('Part A: Thai lines in the week files', rows), ('Part B: generated Thai key lines of the teacher book', keys)):
        lines += [f'## {title}', '']
        for n, (wk, where, a, b, why) in enumerate(items, 1):
            lines += [f'### {wk} item {n}', f'- Where: {where}', f'- Reason: {why}', f'- OLD: {a}', f'- NEW: {b}', '']
    open(f'{out}/THAI-LINES.md', 'w', encoding='utf-8').write('\n'.join(lines))
    readme = f"""# Thai check: Storytime Level 2 unit 2, content fixes of the print audit (2026-11-27)

Daniel keeps only the Thai text check. This folder lists every Thai line that the fixes changed.

## What changed

- m-8 (weeks 9 to 15): the written word of check row 7 changed, so the child cannot copy it from row 4 of the same page. The teacher script of step E5 names the word, so each week has 3 Thai lines with a new Latin word. Nothing else in those lines changed.
- B-1 (week 16): the Review 2 picture sort asks for the first sound (apple, ant, egg, elephant). The teacher key line is generated from the data, and it now uses the existing label for the first sound.
- M-6 (weeks 11 and 15): the home card words changed to egg, elephant, elbow and goat, girl, garden. The home card Thai lines do not name these words, so no Thai home line changed.

## Files

- THAI-LINES.md: {len(rows)} changed Thai lines of the week files (Part A) and {len(keys)} generated key lines (Part B), each with the old line, the new line, the place, and the reason.
- MANIFEST.txt: sha256 of each file.

## What to check

Read the NEW line of each item and answer with Ok or with the change you want. Only the Latin word differs from the OLD line in Part A.
"""
    open(f'{out}/README.md', 'w', encoding='utf-8').write(readme)
    with open(f'{out}/MANIFEST.txt', 'w', encoding='utf-8') as m:
        for name in ('README.md', 'THAI-LINES.md'):
            m.write(f"{hashlib.sha256(open(f'{out}/{name}', 'rb').read()).hexdigest()}  {name}\n")
    print(len(rows), len(keys))


main()
