"""Look judge S9 (track primary_v2_look_20261020, gate S9-V10): montage groups of the same page type across all 14 lessons.

Usage: python3 -I -B look-judge-s9-groups.py <page-index.tsv> <raster-dir> <out-dir>
Reads the page index of the book (made by Green), picks for every lesson the pages that START a given step (or the Thai
translation page, or the page that continues step 3 or step 9), and builds one montage for each group with 5 columns of
400 px tiles (about 48 dpi). The montage for a group shows 14 pages, one per lesson, so a layout difference between
lessons shows at once. Prints the page numbers of each group. Reads no text.
"""

import os
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(sys.argv[0]))
MONT = os.path.join(HERE, 'look-judge-s6-montage.py')


def load(path):
    """Rows of the page index as dicts."""
    rows = []
    with open(path, encoding='utf-8') as fh:
        head = fh.readline().rstrip('\n').split('\t')
        for line in fh:
            c = line.rstrip('\n').split('\t')
            rows.append(dict(zip(head, c)))
    return rows


def main():
    idx, rdir, out = sys.argv[1:4]
    os.makedirs(out, exist_ok=True)
    rows = load(idx)
    groups = {}
    for r in rows:
        lesson = int(r['lesson'])
        if lesson == 0:
            continue
        step = int(r['primary_step'])
        cont = int(r['continued_step'])
        also = r['also_starts']
        trans = r['translation'] == 'True'
        p = int(r['page'])
        if trans:
            groups.setdefault('thai', []).append(p)
        elif cont == 0 and step:
            groups.setdefault(f'start{step}', []).append(p)
            if also != '-':
                for a in also.split(','):
                    groups.setdefault(f'start{int(a)}', []).append(p)
        elif cont:
            groups.setdefault(f'cont{cont}', []).append(p)
    for name, pages in sorted(groups.items()):
        pages = sorted(set(pages))
        specs = [f'{rdir}/p-{p:03d}.png=p{p}' for p in pages]
        target = os.path.join(out, f'g-{name}.png')
        subprocess.run(['python3', '-I', '-B', MONT, target, '5', '400'] + specs, check=True, capture_output=True)
        print(name, len(pages), pages)


if __name__ == '__main__':
    main()
