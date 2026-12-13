"""Look judge S9 (Quest 6.2, fix round 3, run 10893, gate S9-V10): proofs that the unchanged pages are the accepted pages.

Usage: python3 -I -B look-judge-s9-2r3-equalpages.py <old pdf> <new pdf> <old 120 dir> <new 120 dir> <old look pages dir> <new look pages dir> <digests tsv> [pages]
 1. sha256 of every page image of the two look folders against the Green B table page-digests.tsv (page-NNN.png rows);
 2. exact RGB comparison (not grey) of the two 120 dpi raster sets, per page: equal or the bounding box of the difference;
 3. text-layer comparison per page (pdftotext -layout, Thai removed): the pages whose text differs.
Prints page numbers and counts only. The Thai range is built with chr() so that this file holds no non-ASCII character.
"""
import hashlib
import os
import re
import subprocess
import sys

from PIL import Image, ImageChops

THAI = re.compile('[' + chr(0x0E00) + '-' + chr(0x0E7F) + ']')


def sha(path):
    """sha256 of a file."""
    with open(path, 'rb') as fh:
        return hashlib.sha256(fh.read()).hexdigest()


def page_text(pdf, p):
    """Text layer of one page, Thai removed."""
    out = subprocess.run(['pdftotext', '-f', str(p), '-l', str(p), '-layout', pdf, '-'], check=True, capture_output=True).stdout.decode('utf-8', 'replace')
    return THAI.sub('', out)


def main():
    old_pdf, new_pdf, old120, new120, old_look, new_look, tsv = sys.argv[1:8]
    n = int(sys.argv[8]) if len(sys.argv) > 8 else 240
    rows = {}
    with open(tsv) as fh:
        next(fh)
        for line in fh:
            name, d_old, d_new, eq = line.rstrip('\n').split('\t')
            rows[name] = (d_old, d_new, eq == 'True')
    bad_table, tsv_equal, tsv_changed = [], 0, []
    for i in range(1, n + 1):
        name = 'page-%03d.png' % i
        d_old, d_new = sha(os.path.join(old_look, name)), sha(os.path.join(new_look, name))
        if (d_old, d_new) != rows[name][:2]:
            bad_table.append(i)
        if rows[name][2]:
            tsv_equal += 1
        else:
            tsv_changed.append(i)
        if (d_old == d_new) != rows[name][2]:
            bad_table.append(i)
    print('1. table rows', len(rows), 'table equal', tsv_equal, 'table changed', tsv_changed, 'rows whose digests differ from the files', len(bad_table), bad_table)
    rgb_equal, rgb_diff = 0, {}
    for i in range(1, n + 1):
        a = Image.open(os.path.join(old120, 'p-%03d.png' % i)).convert('RGB')
        b = Image.open(os.path.join(new120, 'p-%03d.png' % i)).convert('RGB')
        if a.size != b.size:
            rgb_diff[i] = -1
            continue
        box = ImageChops.difference(a, b).getbbox()
        if box is None:
            rgb_equal += 1
        else:
            rgb_diff[i] = box
    print('2. exact RGB at 120 dpi: equal', rgb_equal, 'changed', len(rgb_diff), sorted(rgb_diff))
    text_diff = []
    for i in range(1, n + 1):
        if page_text(old_pdf, i) != page_text(new_pdf, i):
            text_diff.append(i)
    print('3. text layer differs on', len(text_diff), 'pages', text_diff)
    print('sets equal (table, rgb, text):', tsv_changed == sorted(rgb_diff) == text_diff)


if __name__ == '__main__':
    main()
