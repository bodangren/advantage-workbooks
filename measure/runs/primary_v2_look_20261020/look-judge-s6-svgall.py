"""Look judge S6 (track primary_v2_look_20261020, gate S6-V10): vector comparison of the whole old and new book.

For every new page p (2 to 227) it makes an SVG of the new page and of the old page (p + 2; for p = 2 the old
page 4) with pdftocairo, compares the drawing operations in order, and writes one table line per pair:
operation counts, number of differing operations, and the largest numeric difference in mm. The SVG files
live in a scratch folder outside the repository and are deleted after each pair. It prints numbers only.

Usage: python3 -I -B look-judge-s6-svgall.py <scratch-dir> <out-tsv> [first] [last]
"""

import os
import re
import subprocess
import sys

NEW = os.path.expanduser('~/Desktop/print-ready/Primary-Advantage-Quest-5_PDFX-1a.pdf')
OLD = os.path.expanduser('~/.cache/s6-look/old-pre-fix/Primary-Advantage-Quest-5_PDFX-1a.pdf')
NUM = re.compile(r'-?\d+(?:\.\d+)?(?:e-?\d+)?')
PT_MM = 25.4 / 72.0
KEYS = ('d', 'x', 'y', 'width', 'height', 'transform', 'x1', 'y1', 'x2', 'y2')


def body_ops(path):
    """The list of (tag, numbers) of the drawing elements after the closing defs tag."""
    s = open(path, encoding='utf-8').read()
    s = s[s.rfind('</defs>') + 7:] if '</defs>' in s else s
    ops = []
    for m in re.finditer(r'<(path|use|rect|image|g|line)\b([^>]*)>', s):
        tag, attrs = m.group(1), m.group(2)
        nums = []
        for key in KEYS:
            mm = re.search(r'\b' + key + r'="([^"]*)"', attrs)
            if mm:
                nums.extend(float(v) for v in NUM.findall(mm.group(1)))
        ops.append((tag, nums))
    return ops


def compare(a, b):
    """Counts and the largest numeric difference of two operation lists."""
    n = min(len(a), len(b))
    differing, worst, shape = 0, 0.0, 0
    for i in range(n):
        ta, na = a[i]
        tb, nb = b[i]
        if ta != tb or len(na) != len(nb):
            differing += 1
            shape += 1
            continue
        dmax = max((abs(x - y) for x, y in zip(na, nb)), default=0.0)
        if dmax > 1e-6:
            differing += 1
            worst = max(worst, dmax)
    return len(a), len(b), differing, shape, worst * PT_MM


def one(pdf, page, out):
    """Make the SVG of one page."""
    subprocess.run(['pdftocairo', '-svg', '-f', str(page), '-l', str(page), pdf, out], check=True)


def main():
    scratch, out_tsv = sys.argv[1], sys.argv[2]
    first = int(sys.argv[3]) if len(sys.argv) > 3 else 2
    last = int(sys.argv[4]) if len(sys.argv) > 4 else 227
    os.makedirs(scratch, exist_ok=True)
    lines = ['new_page\told_page\tops_new\tops_old\tops_differing\tshape_differs\tmax_diff_mm']
    for p in range(first, last + 1):
        q = 4 if p == 2 else p + 2
        sa = os.path.join(scratch, 'n.svg')
        sb = os.path.join(scratch, 'o.svg')
        one(NEW, p, sa)
        one(OLD, q, sb)
        na, nb, d, sh, worst = compare(body_ops(sa), body_ops(sb))
        lines.append(f'{p}\t{q}\t{na}\t{nb}\t{d}\t{sh}\t{worst:.3f}')
    for f in ('n.svg', 'o.svg'):
        fp = os.path.join(scratch, f)
        if os.path.exists(fp):
            os.remove(fp)
    with open(out_tsv, 'w') as fh:
        fh.write('\n'.join(lines) + '\n')
    print(f'pairs {last - first + 1}; written {out_tsv}')


if __name__ == '__main__':
    main()
