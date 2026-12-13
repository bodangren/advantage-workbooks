"""Look judge S9-10 (Adventure 9.3): render a list of pages at one dpi into a scratch folder (outside the repository).

Usage: python3 -I -B look-judge-s9-10-renderlist.py <pdf> <dpi> <out-dir> <pages-csv>
Writes <out-dir>/p-<NNN>.png for each page. Read only on the book.
"""
import os
import subprocess
import sys


def main():
    pdf, dpi, out, pages = sys.argv[1:5]
    os.makedirs(out, exist_ok=True)
    for p in pages.split(','):
        p = int(p)
        subprocess.run(['pdftoppm', '-r', dpi, '-f', str(p), '-l', str(p), '-png', '-singlefile', pdf, '%s/p-%03d' % (out, p)], check=True)
    print('rendered', len(pages.split(',')), 'pages at', dpi, 'dpi in', out)


if __name__ == '__main__':
    main()
