"""Look judge S6 (track primary_v2_look_20261020, gate S6-V10): build a montage of page rasters for looking.

Usage: python3 -I -B look-judge-s6-montage.py <out.png> <cols> <tile-width-px> <spec> [<spec> ...]
 A spec is  <image>[@x0,y0,x1,y1][=label]  where the crop box is in mm of the page (210 x 285) and the
 label is drawn above the tile. The tiles keep the aspect ratio of the crop. Output stays in the scratch cache.
"""

import sys

from PIL import Image, ImageDraw

PAGE_W_MM, PAGE_H_MM = 210.0, 285.0


def tile(spec, width):
    """One labelled tile."""
    label = ''
    if '=' in spec:
        spec, label = spec.rsplit('=', 1)
    crop = None
    if '@' in spec:
        spec, box = spec.rsplit('@', 1)
        crop = [float(v) for v in box.split(',')]
    im = Image.open(spec).convert('RGB')
    w, h = im.size
    if crop:
        x0, y0, x1, y1 = crop
        im = im.crop((int(x0 / PAGE_W_MM * w), int(y0 / PAGE_H_MM * h), int(x1 / PAGE_W_MM * w), int(y1 / PAGE_H_MM * h)))
    scale = width / im.size[0]
    im = im.resize((width, max(1, int(im.size[1] * scale))), Image.LANCZOS)
    bar = 16
    out = Image.new('RGB', (width, im.size[1] + bar), 'white')
    ImageDraw.Draw(out).text((2, 2), label, fill=(200, 0, 0))
    out.paste(im, (0, bar))
    return out


def main():
    out, cols, width = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    tiles = [tile(s, width) for s in sys.argv[4:]]
    rows = [tiles[i:i + cols] for i in range(0, len(tiles), cols)]
    heights = [max(t.size[1] for t in r) for r in rows]
    sheet = Image.new('RGB', (cols * (width + 6), sum(heights) + 6 * len(rows)), (200, 200, 200))
    y = 0
    for r, h in zip(rows, heights):
        for i, t in enumerate(r):
            sheet.paste(t, (i * (width + 6), y))
        y += h + 6
    sheet.save(out)
    print(f'{out} {sheet.size[0]}x{sheet.size[1]} tiles {len(tiles)}')


if __name__ == '__main__':
    main()
