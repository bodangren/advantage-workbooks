"""Look judge S6: statistics of the blank-space table (look-judge-s6-analyze.py output) for the whole book.

Usage: python3 -I -B look-judge-s6-blankstats.py <blank-new.tsv> <blank-old.tsv>
Prints: the largest last-content y (the body floor) of the lesson pages, the list of pages over 35 percent blank
with their class, and the old against new blank of the 5 pages before each keep container.
"""

import csv
import sys

LESSON_END = [17, 32, 46, 61, 76, 90, 104, 119, 134, 148, 162, 176, 191, 206]
STEP8 = [11, 26, 40, 55, 70, 84, 98, 113, 128, 142, 156, 170, 185, 200]
BACK = list(range(207, 228))
CONTAINER_PRE = [49, 107, 122, 179, 194]
CONTAINER_PAGE = [50, 108, 123, 180, 195]


def load(p):
    return {int(r['page']): r for r in csv.DictReader(open(p), delimiter='\t')}


def main():
    new, old = load(sys.argv[1]), load(sys.argv[2])
    lesson_pages = [p for p in range(4, 207)]
    floors = sorted(((float(new[p]['last_mm']), p) for p in lesson_pages), reverse=True)[:8]
    print('largest last-content y on lesson pages (mm, page):', floors)
    over = [p for p in range(1, 228) if float(new[p]['blank_pct_of_page']) > 35.0]
    print('pages over 35 percent blank (page height):', len(over))
    cls = {}
    for p in over:
        if p in LESSON_END:
            c = 'lesson end (Thai translation page)'
        elif p in BACK:
            c = 'back section'
        elif p in STEP8:
            c = 'step 8 page (same page rule in S5 proof)'
        elif p in CONTAINER_PRE:
            c = 'page before a keep container'
        elif p in CONTAINER_PAGE:
            c = 'keep container page'
        else:
            c = 'article continuation page (unchanged vs old book)'
        cls.setdefault(c, []).append((p, float(new[p]['blank_pct_of_page'])))
    for c, v in cls.items():
        print(f'  {c}: {len(v)} pages: {v}')
    print('5 pages before the containers: new last content y (mm), blank percent of page, old counterpart blank percent')
    for p in CONTAINER_PRE:
        o = old[p + 2]
        print(f"  page {p}: last y {new[p]['last_mm']} mm; blank {new[p]['blank_pct_of_page']}% = {285.0 - float(new[p]['last_mm']):.1f} mm; old page {p + 2}: last y {o['last_mm']} mm, blank {o['blank_pct_of_page']}% = {285.0 - float(o['last_mm']):.1f} mm")
    print('keep container pages: new blank / old hero page blank')
    for p in CONTAINER_PAGE:
        o = old[p + 2]
        print(f"  page {p}: blank {new[p]['blank_pct_of_page']}% (last y {new[p]['last_mm']} mm); old hero page {p + 2}: {o['blank_pct_of_page']}% (last y {o['last_mm']} mm)")


if __name__ == '__main__':
    main()
