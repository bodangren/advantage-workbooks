"""Look judge S9-6 round 3 (Adventure 8.2, fix round 3, gate S9-V10): x position of the description column of every ToC entry.

Usage: python3 -I -B look-judge-s9-6r3-tocx.py <pdf> <page> [<page> ...]
For each given page it reads the word boxes (pdftotext -bbox) and, for each word that starts with '(' (the first word of a ToC description), prints the x in mm
and the y in mm; and for each word 'Lesson' the x of the title. Thai is not read. Prints numbers only.
"""
import re
import subprocess
import sys

MM = 25.4 / 72.0


def main():
    pdf = sys.argv[1]
    for page in sys.argv[2:]:
        xml = subprocess.run(['pdftotext', '-f', page, '-l', page, '-bbox', pdf, '-'], check=True, capture_output=True).stdout.decode('utf-8', 'replace')
        words = [(float(a) * MM, float(b) * MM, float(c) * MM, w) for a, b, c, d, w in
                 re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)</word>', xml)]
        desc = [(round(x, 1), round(y, 1)) for x, y, _, w in words if w.startswith('(')]
        less = [(round(x, 1), round(y, 1)) for x, y, _, w in words if w == 'Lesson']
        nums = [(round(x, 1), round(y, 1), w) for x, y, _, w in words if re.fullmatch(r'\d{1,3}', w) and x > 170 and 20 < y < 250]
        print(f'page {page}: title x {sorted(set(x for x, _ in less))}; description starts (x, y mm) {desc}; page numbers (x, y, n) {nums}')
        if desc:
            xs = [x for x, _ in desc]
            print(f'  description x min {min(xs)} max {max(xs)} distinct {len(set(xs))}')


if __name__ == '__main__':
    main()
