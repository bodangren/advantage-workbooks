"""Look judge S6: summary of the old against new vector table made by look-judge-s6-svgall.py.

Usage: python3 -I -B look-judge-s6-svgsummary.py <svg-all.tsv>
It prints page numbers and mm only.
"""

import csv
import sys


def main():
    rows = list(csv.DictReader(open(sys.argv[1]), delimiter='\t'))
    same_ops = [r for r in rows if r['ops_new'] == r['ops_old'] and r['shape_differs'] == '0']
    zero = [int(r['new_page']) for r in same_ops if r['ops_differing'] == '0']
    print('pairs', len(rows), '; identical vector pages', len(zero))
    small = [r for r in same_ops if r['ops_differing'] != '0' and float(r['max_diff_mm']) < 0.05]
    print('same operations, largest difference under 0.05 mm:', len(small), [int(r['new_page']) for r in small])
    mid = [r for r in same_ops if r['ops_differing'] != '0' and float(r['max_diff_mm']) >= 0.05]
    print('same operations, largest difference 0.05 mm or more:',
          [(int(r['new_page']), int(r['ops_differing']), float(r['max_diff_mm'])) for r in mid])
    other = [r for r in rows if r['ops_new'] != r['ops_old'] or r['shape_differs'] != '0']
    print('different structure:', len(other))
    print([(int(r['new_page']), r['ops_new'], r['ops_old'], r['ops_differing'], r['max_diff_mm']) for r in other])


if __name__ == '__main__':
    main()
