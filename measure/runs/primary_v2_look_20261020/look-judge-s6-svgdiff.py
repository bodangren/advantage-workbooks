"""Look judge S6 (track primary_v2_look_20261020, gate S6-V10): vector geometry of two pages.

Reads two SVG files (made by pdftocairo -svg from one new page and one old page) and compares the drawing
operations after the definitions in order: path data, x, y, width, height, and transform numbers. It
prints the number of operations, the number that differ, the largest numeric difference in points and
in mm, and the first differing operations as tag plus numbers (no text content, no Thai).

Usage: python3 -I -B look-judge-s6-svgdiff.py <new.svg> <old.svg>
"""

import re
import sys

NUM = re.compile(r'-?\d+(?:\.\d+)?(?:e-?\d+)?')
PT_MM = 25.4 / 72.0


def body_ops(path):
    """The list of (tag, numbers) of the drawing elements after the closing defs tag."""
    s = open(path, encoding='utf-8').read()
    s = s[s.rfind('</defs>') + 7:] if '</defs>' in s else s
    ops = []
    for m in re.finditer(r'<(path|use|rect|image|g|line)\b([^>]*)>', s):
        tag, attrs = m.group(1), m.group(2)
        nums = []
        for key in ('d', 'x', 'y', 'width', 'height', 'transform', 'x1', 'y1', 'x2', 'y2'):
            mm = re.search(r'\b' + key + r'="([^"]*)"', attrs)
            if mm:
                nums.extend(float(v) for v in NUM.findall(mm.group(1)))
        ops.append((tag, nums))
    return ops


def main():
    a = body_ops(sys.argv[1])
    b = body_ops(sys.argv[2])
    print(f'operations new {len(a)} old {len(b)}')
    n = min(len(a), len(b))
    differing, worst = 0, 0.0
    first = []
    for i in range(n):
        ta, na = a[i]
        tb, nb = b[i]
        if ta != tb or len(na) != len(nb):
            differing += 1
            if len(first) < 8:
                first.append((i, ta, tb, 'shape differs'))
            continue
        dmax = max((abs(x - y) for x, y in zip(na, nb)), default=0.0)
        if dmax > 1e-6:
            differing += 1
            worst = max(worst, dmax)
            if len(first) < 8:
                first.append((i, ta, tb, f'max diff {dmax:.4f} pt = {dmax * PT_MM:.3f} mm'))
    print(f'operations differing {differing}; largest numeric difference {worst:.4f} pt = {worst * PT_MM:.3f} mm')
    for item in first:
        print('  op', item)


if __name__ == '__main__':
    main()
