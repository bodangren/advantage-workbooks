"""Counts the characters U+0E00 to U+0E7F in the files of the Green record of task S9.9.

The model family of the Green role is not Claude, so every file that the role commits must hold 0 Thai
characters. The script reads each file as UTF-8 and prints one line per file and a total. It prints a
count and a path only, so its own output holds no Thai text.

Usage: python3 -I -B thai-count.py <file>...
"""

import re
import sys

THAI = re.compile('[\u0e00-\u0e7f]')


def main(argv):
    """Prints the Thai count of every file and the total."""
    if not argv:
        print('usage: thai-count.py <file>...')
        return 2
    total = 0
    for path in argv:
        try:
            with open(path, encoding='utf-8', errors='replace') as handle:
                count = len(THAI.findall(handle.read()))
        except (IsADirectoryError, FileNotFoundError) as error:
            print('%s: %s' % (path, type(error).__name__))
            return 2
        total += count
        print('%d %s' % (count, path))
    print('THAI_COUNT_TOTAL %d in %d files' % (total, len(argv)))
    return 1 if total else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
