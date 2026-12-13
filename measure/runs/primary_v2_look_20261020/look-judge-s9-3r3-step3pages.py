"""Look judge S9-3 round 3 (Adventure 7.1, fix round 3, gate S9-V10): where does the step 3 group of every lesson stand?

Usage: python3 -I -B look-judge-s9-3r3-step3pages.py <pdf>
Copy of look-judge-s9-8r3-step3pages.py with the book name of Adventure 7.1 and the last lesson page 220. The Thai range is built with chr() from the code points U+0E00 and U+0E7F.
For each lesson start (header strip 'Primary Advantage . Adventure 7.1' and 'LESSON n') it prints the page of the step 3 header 'First Reading', the page of the
QR text 'SCAN TO READ IN THE APP', the page of the marking key text 'save this sentence', and whether the three pages are one page (no lone group).
Thai text is removed before the match. Prints page numbers only.
"""
import re
import subprocess
import sys

THAI = re.compile('[' + chr(0x0E00) + '-' + chr(0x0E7F) + ']')


def text(pdf, p):
    """Plain text of one page, Thai removed."""
    t = subprocess.run(['pdftotext', '-f', str(p), '-l', str(p), '-layout', pdf, '-'], check=True, capture_output=True).stdout.decode('utf-8', 'replace')
    return THAI.sub('', t)


def main():
    pdf = sys.argv[1]
    n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout).group(1))
    starts, texts = [], {}
    for p in range(1, n + 1):
        texts[p] = text(pdf, p)
        if re.search(r'Primary Advantage\s*\W\s*Adventure 7\.1', texts[p]) and re.search(r'LESSON\s+\d+', texts[p]):
            starts.append(p)
    print('lesson starts', len(starts), starts)
    same = 0
    for i, s in enumerate(starts):
        e = starts[i + 1] - 1 if i + 1 < len(starts) else 220
        hdr = [p for p in range(s, e + 1) if re.search(r'^\s*(3\s+)?First Reading', texts[p], flags=re.M)]
        qr = [p for p in range(s, e + 1) if 'SCAN TO READ' in texts[p]]
        key = [p for p in range(s, e + 1) if re.search(r'save\s+this\s+sentence', texts[p])]
        ok = bool(hdr) and hdr[0] == (qr or [0])[0] == (key or [0])[0]
        same += ok
        print(f'lesson {i + 1} pages {s}-{e}: step 3 header on {hdr}; QR text on {qr}; key text on {key}; one page {ok}')
    print('lessons with header, QR text and key on one page:', same, 'of', len(starts))


if __name__ == '__main__':
    main()
