"""Compare two look folders (track primary_v2_look_20261020, Phase S9 fix rounds).

It compares the page images of two look folders by their SHA-256 digests. It prints the page
counts, the number of equal pages, the changed pages and the pages that one folder lacks. It
writes the two digests of every page into a TSV file. It prints digests only, never text.

The exit code is 0 only when both folders hold at least one page image, the same page names, and the
same digests for every page. An empty folder, a different count, a missing page, or a changed page
gives exit 1.

Usage: python3 -I -B s9-compare-look.py <old-look-dir> <new-look-dir> [out.tsv]
"""

import hashlib
import os
import sys


def digests(folder):
    """The SHA-256 of every page image of a look folder, by file name."""
    pages = os.path.join(folder, 'pages')
    out = {}
    if not os.path.isdir(pages):
        return out
    for name in sorted(os.listdir(pages)):
        if not name.endswith('.png'):
            continue
        with open(os.path.join(pages, name), 'rb') as handle:
            out[name] = hashlib.sha256(handle.read()).hexdigest()
    return out


def main(argv):
    """Compares the two look folders."""
    if len(argv) < 3:
        print('usage: s9-compare-look.py <old-look-dir> <new-look-dir> [out.tsv]', file=sys.stderr)
        return 2
    old = digests(os.path.expanduser(argv[1]))
    new = digests(os.path.expanduser(argv[2]))
    changed = sorted(name for name in old if name in new and old[name] != new[name])
    only_old = sorted(name for name in old if name not in new)
    only_new = sorted(name for name in new if name not in old)
    equal = sorted(name for name in old if name in new and old[name] == new[name])
    print(f'old pages {len(old)}, new pages {len(new)}, equal {len(equal)}, changed {len(changed)}, '
          f'only old {len(only_old)}, only new {len(only_new)}')
    print('changed pages: ' + (', '.join(changed) if changed else 'none'))
    print('only in old: ' + (', '.join(only_old) if only_old else 'none'))
    print('only in new: ' + (', '.join(only_new) if only_new else 'none'))
    if len(argv) > 3:
        with open(argv[3], 'w', encoding='utf-8') as handle:
            handle.write('page\tdigest_old\tdigest_new\tequal\n')
            for name in sorted(set(old) | set(new)):
                a, b = old.get(name, ''), new.get(name, '')
                handle.write(f'{name}\t{a}\t{b}\t{a == b and a != ""}\n')
        print(argv[3])
    failures = []
    if not old:
        failures.append('the old look folder holds no page image')
    if not new:
        failures.append('the new look folder holds no page image')
    if len(old) != len(new):
        failures.append(f'the page counts differ ({len(old)} and {len(new)})')
    if only_old or only_new:
        failures.append(f'pages missing in one folder (only old {len(only_old)}, only new {len(only_new)})')
    if changed:
        failures.append(f'{len(changed)} pages have a different digest')
    for failure in failures:
        print(f'FAIL {failure}')
    return 1 if failures else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv))
