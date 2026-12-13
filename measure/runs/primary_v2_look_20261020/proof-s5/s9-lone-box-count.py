"""The lone box counter of gate F3-G4 (track primary_v2_look_20261020, Phase S9 fix round 3).

It reads the page index and the blank table of a look folder and prints three counts:
`lone_step4_pages`, `lone_step5_pages` and `puzzle_cases`. The script writes no file and it
opens no page image for judging.

A lone step 4 page has `primary_step` 4, no `also_starts` and `continued_step` 0. A lone step 5
page is the same with step 5. A puzzle case is a lone step 4 page whose previous page holds
126.0 mm or more of ink free space, which the blank table holds as the free space below the last
ink to the footer band.

Usage: python3 -I -B s9-lone-box-count.py <look folder>
The folder defaults to the look folder of S6_BOOK.
"""

import json
import os
import sys

PUZZLE_FREE_MM = 126.0


def read_index(look):
    """Reads the page index of the look folder."""
    path = os.path.join(look, 'page-index.json')
    return json.load(open(path, encoding='utf-8'))['index']


def read_blank(look):
    """Reads the blank table of the look folder, as a map of page number to the free space."""
    path = os.path.join(look, 'page-blank.tsv')
    free = {}
    for line in open(path, encoding='utf-8').read().splitlines()[1:]:
        fields = line.split('\t')
        if len(fields) < 6:
            continue
        free[int(fields[0])] = float(fields[5])
    return free


def lone_pages(index, step):
    """Returns the pages that hold one section of the step, alone."""
    return [
        item['page'] for item in index
        if item.get('primary_step') == step
        and not item.get('also_starts')
        and not item.get('continued_step')
    ]


def main():
    """Prints the three counts of the look folder."""
    look = sys.argv[1] if len(sys.argv) > 1 else None
    if not look:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import s6lib as L  # noqa: E402
        look = L.LOOK
    index = read_index(look)
    free = read_blank(look)
    step4 = lone_pages(index, 4)
    step5 = lone_pages(index, 5)
    puzzle = [page for page in step4 if free.get(page - 1, 0.0) >= PUZZLE_FREE_MM]
    print(f'lone_step4_pages {len(step4)}')
    print(f'lone_step5_pages {len(step5)}')
    print(f'puzzle_cases {len(puzzle)}')
    print('the lone step 4 pages ' + ', '.join(str(page) for page in step4))
    print('the lone step 5 pages ' + ', '.join(str(page) for page in step5))
    print('the puzzle case pages ' + ', '.join(str(page) for page in puzzle))
    return 0


if __name__ == '__main__':
    sys.exit(main())
