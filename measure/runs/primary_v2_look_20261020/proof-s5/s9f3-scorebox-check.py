#!/usr/bin/env python3
"""Read the score box of the changed pages of a delivered book PDF and print the Latin text only.

Usage: python3 s9f3-scorebox-check.py <pdf> <page> [<page> ...]

The tool reads the text layer of the delivered PDF/X-1a file and prints one line per page:
the page, the total of the score box and the three labels. It exits 1 when a page fails the rule.

The rule of the fix round 3: the total of the score box equals the number of questions of the
lesson, and the three labels follow it: "Excellent (n/n)", "Good (n-1/n)" and
"Review needed (n-2 or less)".

The text layer drops the "ll" ligature of "Excellent", so the label pattern accepts "Exceent"
and "Excellent". This is the known text layer note class of the S9 judges, not a printed fault.

No Thai character is printed: every character in the range U+0E00 to U+0E7F is removed from the
text before the print. The tool never writes Thai to the terminal.
"""
import re
import subprocess
import sys

THAI = re.compile('[\u0e00-\u0e7f]')


def main() -> int:
    if len(sys.argv) < 3:
        print('usage: s9f3-scorebox-check.py <pdf> <page> [<page> ...]', file=sys.stderr)
        return 2
    pdf = sys.argv[1]
    pages = [int(a) for a in sys.argv[2:]]
    bad = 0
    for page in pages:
        out = subprocess.run(
            ['pdftotext', '-f', str(page), '-l', str(page), '-layout', pdf, '-'],
            capture_output=True, text=True).stdout
        out = THAI.sub('', out)
        compact = re.sub(r'\s+', '', out)
        m = re.search(r'MYSCORE:?(\d*)/(\d+)', compact)
        total = int(m.group(2)) if m else None
        exc = re.search(r'Exce(?:ll)?ent\((\d+)/(\d+)\)', compact)
        good = re.search(r'Good\((\d+)/(\d+)\)', compact)
        rev = re.search(r'Reviewneeded\((\d+orless)\)', compact)
        ok = total is not None and bool(exc) and bool(good) and bool(rev)
        if ok:
            ok = (int(exc.group(1)), int(exc.group(2))) == (total, total)
            ok = ok and (int(good.group(1)), int(good.group(2))) == (total - 1, total)
            ok = ok and int(rev.group(1).split('or')[0]) == total - 2
        if not ok:
            bad += 1
        print('page %d: total %s, Excellent %s, Good %s, Review needed %s, rule_ok %s' % (
            page, total,
            exc.group(0) if exc else 'NONE',
            good.group(0) if good else 'NONE',
            rev.group(0) if rev else 'NONE',
            ok))
    print('pages %d, pages that fail the rule %d' % (len(pages), bad))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
