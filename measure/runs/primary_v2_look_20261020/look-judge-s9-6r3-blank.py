"""Look judge S9-6 round 3 (Adventure 8.2, fix round 3, gate S9-V10): white-space numbers of the new and the round-2 book.

Usage: python3 -I -B look-judge-s9-6r3-blank.py <blank-new.tsv> <blank-old.tsv>
Both tables come from look-judge-s6-analyze.py (columns page, first_mm, last_mm, blank_pct_of_page, blank_pct_of_body, biggest_internal_gap_mm, gap_after_mm).
Prints: the pages over 35 percent blank in both books and whether the lists are equal, the count over 50 and 60 percent, the pages where the
blank percent differs between the books, the worst pages, empty pages, pages with an internal gap of 60 mm or more. Numbers only.
"""
import csv
import sys


def load(path):
    """Rows of one blank table by page number."""
    return {int(r['page']): r for r in csv.DictReader(open(path), delimiter='\t')}


def main():
    new, old = load(sys.argv[1]), load(sys.argv[2])
    pct = lambda t, p: float(t[p]['blank_pct_of_page'])
    over_new = sorted(p for p in new if pct(new, p) > 35.0)
    over_old = sorted(p for p in old if pct(old, p) > 35.0)
    print('pages', len(new), len(old))
    print('over 35 percent: new', len(over_new), 'old', len(over_old), 'lists equal', over_new == over_old)
    print('over 50 percent:', len([p for p in new if pct(new, p) > 50.0]), 'over 60 percent:', len([p for p in new if pct(new, p) > 60.0]))
    diff = [p for p in new if new[p]['blank_pct_of_page'] != old[p]['blank_pct_of_page']]
    print('pages where the blank percent differs new against old:', diff)
    worst = sorted(((pct(new, p), p) for p in new), reverse=True)[:26]
    print('worst pages (page, percent, mm of 285):', [(p, c, round(c * 2.85, 1)) for c, p in worst])
    print('empty pages (over 95 percent):', [p for p in new if pct(new, p) > 95.0])
    print('internal gap of 60 mm or more:', [p for p in new if float(new[p]['biggest_internal_gap_mm']) >= 60.0])
    print('over 35 list:', over_new)


if __name__ == '__main__':
    main()
