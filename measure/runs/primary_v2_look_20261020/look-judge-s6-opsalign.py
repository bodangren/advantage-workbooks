"""Look judge S6: which drawing operations does the old page have that the new page lacks (or the reverse)?

Usage: python3 -I -B look-judge-s6-opsalign.py <pdf-new> <page-new> <pdf-old> <page-old> <scratch>
Makes the two SVG files, lists the operations as (tag, first numbers rounded to 0.1 pt), aligns the two lists
with difflib and prints each operation that stands in only one of them (tag and numbers, no text).
"""

import difflib
import os
import re
import subprocess
import sys

NUM = re.compile(r'-?\d+(?:\.\d+)?(?:e-?\d+)?')
KEYS = ('d', 'x', 'y', 'width', 'height', 'transform')


def ops(path):
    """Operations after the defs as comparable strings."""
    s = open(path, encoding='utf-8').read()
    s = s[s.rfind('</defs>') + 7:]
    out = []
    for m in re.finditer(r'<(path|use|rect|image|g|line)\b([^>]*)>', s):
        nums = []
        for key in KEYS:
            mm = re.search(r'\b' + key + r'="([^"]*)"', m.group(2))
            if mm:
                nums.extend(round(float(v), 1) for v in NUM.findall(mm.group(1))[:6])
        clip = 'clip' if 'clip-path' in m.group(2) else ''
        out.append(f'{m.group(1)} {clip} {nums[:8]}')
    return out


def make(pdf, page, out):
    """One SVG."""
    subprocess.run(['pdftocairo', '-svg', '-f', str(page), '-l', str(page), pdf, out], check=True)


def main():
    pn, gn, po, go, scratch = sys.argv[1:6]
    os.makedirs(scratch, exist_ok=True)
    a, b = os.path.join(scratch, 'a.svg'), os.path.join(scratch, 'b.svg')
    make(pn, gn, a)
    make(po, go, b)
    oa, ob = ops(a), ops(b)
    sm = difflib.SequenceMatcher(None, oa, ob, autojunk=False)
    print(f'ops new {len(oa)} old {len(ob)}')
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == 'equal':
            continue
        print(f'  {tag}: new[{i1}:{i2}] old[{j1}:{j2}]')
        for x in oa[i1:i2][:4]:
            print('     new', x[:110])
        for x in ob[j1:j2][:4]:
            print('     old', x[:110])
    os.remove(a)
    os.remove(b)


if __name__ == '__main__':
    main()
