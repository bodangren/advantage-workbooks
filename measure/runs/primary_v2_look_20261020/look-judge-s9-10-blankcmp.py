"""Look judge S9-10 (Adventure 9.3, fix round 3): compare my blank table (120 dpi) with Green's table (80 dpi) and list the pages over 35 percent blank.

Usage: python3 -I -B look-judge-s9-10-blankcmp.py <my blank-new.tsv> <green page-blank.tsv> <page-index.tsv>
Prints the set of pages over 35 percent in each table, the differences, the number of pages over 35, 50 and 60 percent, and the worst 12 pages of mine.
Also prints the lone step 4 and step 5 pages from the page index (a page with primary step 4 or 5, no second step, no continued step) with their blank percent.
"""
import csv
import sys


def load(path, col):
    """page -> value of a column."""
    out = {}
    with open(path, encoding='utf-8') as fh:
        r = csv.reader(fh, delimiter='\t')
        head = next(r)
        i = head.index(col)
        for row in r:
            out[int(row[0])] = float(row[i])
    return out


def main():
    mine = load(sys.argv[1], 'blank_pct')
    green = load(sys.argv[2], 'blank_pct_of_page')
    m35 = {p for p, v in mine.items() if v > 35}
    g35 = {p for p, v in green.items() if v > 35}
    print('pages', len(mine), len(green))
    print('over 35 percent: mine', len(m35), 'green', len(g35))
    print('only in mine', sorted(m35 - g35), [mine[p] for p in sorted(m35 - g35)])
    print('only in green', sorted(g35 - m35), [mine[p] for p in sorted(g35 - m35)])
    print('over 50 percent', len([p for p, v in mine.items() if v > 50]), 'over 60 percent', len([p for p, v in mine.items() if v > 60]))
    worst = sorted(mine.items(), key=lambda kv: -kv[1])[:14]
    print('worst 14:', [(p, round(v, 1)) for p, v in worst])
    maxdiff = max(abs(mine[p] - green[p]) for p in mine)
    print('largest difference of the two tables (percentage points):', round(maxdiff, 2))
    lone4, lone5 = [], []
    with open(sys.argv[3], encoding='utf-8') as fh:
        r = csv.DictReader(fh, delimiter='\t')
        for row in r:
            p = int(row['page'])
            if row['also_starts'] == '-' and row['continued_step'] == '0':
                if row['primary_step'] == '4':
                    lone4.append((p, round(mine[p], 1)))
                if row['primary_step'] == '5':
                    lone5.append((p, round(mine[p], 1)))
    print('lone step 4 pages', len(lone4), lone4)
    print('lone step 5 pages', len(lone5), lone5)


if __name__ == '__main__':
    main()
