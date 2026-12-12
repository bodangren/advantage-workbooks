"""The S6 fix-round look pairs (track primary_v2_look_20261020, Phase S6, task S6.F3).

It pairs each page of the rebuilt book (rasters in ~/.cache/s6-look-r2/pages) with the page of
the superseded book (rasters in ~/.cache/s6-look/pages). The preface page pair is gone, so an old
page p from page 4 on pairs with the new page p - 2. It writes a pair table with a pixel
difference for every pair, and side by side images (old left, new right) for the scope of
the look judge: pages 6 to 9 of lesson 1 and the 5 former orphan pages with their neighbours.
It prints counts and file names only.

Usage: python3 -I -B make-s6-pairs.py
"""

import json
import os
import sys

from PIL import Image, ImageChops, ImageDraw

OLD = os.path.expanduser('~/.cache/s6-look')
NEW = os.path.expanduser('~/.cache/s6-look-r2')
SHIFT = 2
OLD_LESSON1_START = 6
NEW_LESSON1_START = 4
OLD_ORPHANS = {4: 51, 8: 109, 9: 124, 13: 181, 14: 196}


def tile(root, page):
    """The raster of one page."""
    return Image.open(os.path.join(root, 'pages', f'page-{page:03d}.png')).convert('L')


def difference(old_page, new_page):
    """The share of pixels (in percent) that differ by more than 24 grey levels, and the pixel size."""
    a, b = tile(OLD, old_page), tile(NEW, new_page)
    if a.size != b.size:
        return None, a.size, b.size
    diff = ImageChops.difference(a, b).point(lambda v: 255 if v > 24 else 0)
    changed = sum(1 for v in diff.getdata() if v)
    return round(100.0 * changed / (a.size[0] * a.size[1]), 3), a.size, b.size


def side_by_side(old_page, new_page, path, label):
    """One image: the old page left, the new page right, a caption on top."""
    a, b = tile(OLD, old_page).convert('RGB'), tile(NEW, new_page).convert('RGB')
    width, height = a.size[0] + b.size[0] + 12, max(a.size[1], b.size[1]) + 26
    canvas = Image.new('RGB', (width, height), (255, 255, 255))
    canvas.paste(a, (0, 26))
    canvas.paste(b, (a.size[0] + 12, 26))
    ImageDraw.Draw(canvas).text((4, 6), label, fill=(0, 0, 0))
    canvas.save(path)


def main():
    """Writes pair-table.tsv, pair-changed.tsv, and the pair images."""
    index = json.load(open(os.path.join(NEW, 'page-index.json'), encoding='utf-8'))
    new_pages = len([n for n in os.listdir(os.path.join(NEW, 'pages')) if n.endswith('.png')])
    old_pages = len([n for n in os.listdir(os.path.join(OLD, 'pages')) if n.endswith('.png')])
    out = os.path.join(NEW, 'pairs')
    os.makedirs(out, exist_ok=True)
    rows = []
    for old_page in range(4, old_pages + 1):
        new_page = old_page - SHIFT
        if new_page > new_pages:
            break
        pct, old_size, new_size = difference(old_page, new_page)
        rows.append((old_page, new_page, pct, old_size, new_size))
    with open(os.path.join(NEW, 'pair-table.tsv'), 'w', encoding='utf-8') as handle:
        handle.write('old_page\tnew_page\tpercent_pixels_differing_over_24_grey_levels\told_size\tnew_size\n')
        for old_page, new_page, pct, old_size, new_size in rows:
            handle.write(f'{old_page}\t{new_page}\t{pct}\t{old_size[0]}x{old_size[1]}\t{new_size[0]}x{new_size[1]}\n')
    changed = [r for r in rows if r[2] is None or r[2] > 0.05]
    with open(os.path.join(NEW, 'pair-changed.tsv'), 'w', encoding='utf-8') as handle:
        handle.write('old_page\tnew_page\tpercent\n')
        for old_page, new_page, pct, _, _ in changed:
            handle.write(f'{old_page}\t{new_page}\t{pct}\n')
    scope = []
    for rel in range(6, 10):
        scope.append((f'lesson1-rel{rel}', OLD_LESSON1_START + rel - 1, NEW_LESSON1_START + rel - 1))
    for lesson, orphan in OLD_ORPHANS.items():
        for offset, name in ((-1, 'before'), (0, 'orphan'), (1, 'hero')):
            old_page = orphan + offset
            scope.append((f'lesson{lesson}-{name}', old_page, old_page - SHIFT))
    with open(os.path.join(NEW, 'pair-scope.tsv'), 'w', encoding='utf-8') as handle:
        handle.write('name\told_page\tnew_page\tpercent_differing\timage\n')
        for name, old_page, new_page in scope:
            pct, _, _ = difference(old_page, new_page)
            image = os.path.join(out, f'{name}-old{old_page:03d}-new{new_page:03d}.png')
            side_by_side(old_page, new_page, image, f'{name}: OLD page {old_page} (left) | NEW page {new_page} (right)')
            handle.write(f'{name}\t{old_page}\t{new_page}\t{pct}\t{image}\n')
    print(f'pairs {len(rows)}, pairs with more than 0.05 percent difference {len(changed)}, scope images {len(scope)}, folder {out}')
    print('changed old pages: ' + ', '.join(str(r[0]) for r in changed))
    return 0


if __name__ == '__main__':
    sys.exit(main())
