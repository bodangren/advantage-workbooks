"""Look judge S6 (track primary_v2_look_20261020, gate S6-V10): vector difference of chosen page pairs, footer excluded.

Usage: python3 -I -B look-judge-s6-svgdiff2.py <scratch-dir> <pdf-new> <pdf-old> <pairs>
 where <pairs> is a list like 15:17,16:18 (new page : old page).
For each pair it makes the two SVG files with pdftocairo, compares the drawing operations in order, ignores every
operation with a y attribute of 735 pt or more (the page number strip), and prints the number of operations, the
number that differ, the largest difference in mm, how many differ by 0.1 mm or more and by 0.3 mm or more, and
the y position (mm) of the operation with the largest difference. Numbers only, no text content.
"""

import os
import re
import subprocess
import sys

NUM = re.compile(r'-?\d+(?:\.\d+)?(?:e-?\d+)?')
PT_MM = 25.4 / 72.0
KEYS = ('d', 'x', 'y', 'width', 'height', 'transform', 'x1', 'y1', 'x2', 'y2')
FOOT_PT = 735.0


def body_ops(path):
    """The list of (tag, numbers, y) of the drawing elements after the closing defs tag."""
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
        ym = re.search(r'\by="(-?\d+(?:\.\d+)?)"', attrs)
        ops.append((tag, nums, float(ym.group(1)) if ym else None))
    return ops


def make_svg(pdf, page, out):
    """Make the SVG of one page."""
    subprocess.run(['pdftocairo', '-svg', '-f', str(page), '-l', str(page), pdf, out], check=True)


def main():
    scratch, pdf_new, pdf_old, pairs = sys.argv[1:5]
    os.makedirs(scratch, exist_ok=True)
    print('new/old\tops\tdiffering_above_footer\tmax_mm\tn>=0.1mm\tn>=0.3mm\tworst_op_y_mm')
    for pair in pairs.split(','):
        p, q = (int(v) for v in pair.split(':'))
        sa, sb = os.path.join(scratch, 'a.svg'), os.path.join(scratch, 'b.svg')
        make_svg(pdf_new, p, sa)
        make_svg(pdf_old, q, sb)
        a, b = body_ops(sa), body_ops(sb)
        n = min(len(a), len(b))
        diff, worst, worst_y, c1, c3 = 0, 0.0, None, 0, 0
        for i in range(n):
            ta, na, ya = a[i]
            tb, nb, yb = b[i]
            if (ya is not None and ya >= FOOT_PT) or (yb is not None and yb >= FOOT_PT):
                continue
            if ta != tb or len(na) != len(nb):
                continue
            d = max((abs(x - y) for x, y in zip(na, nb)), default=0.0) * PT_MM
            if d > 1e-4:
                diff += 1
                if d >= 0.1:
                    c1 += 1
                if d >= 0.3:
                    c3 += 1
                if d > worst:
                    worst, worst_y = d, (ya if ya is not None else (yb or 0.0)) * PT_MM
        wy = f'{worst_y:.1f}' if worst_y is not None else '-'
        print(f'{p}/{q}\t{len(a)}/{len(b)}\t{diff}\t{worst:.3f}\t{c1}\t{c3}\t{wy}')
    for f in ('a.svg', 'b.svg'):
        fp = os.path.join(scratch, f)
        if os.path.exists(fp):
            os.remove(fp)


if __name__ == '__main__':
    main()
