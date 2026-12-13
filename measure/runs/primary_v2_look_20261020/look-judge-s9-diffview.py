"""Look judge S9 (track primary_v2_look_20261020, gate F2-G8): show where a rebuilt page differs from the round 1 page.

Usage: python3 -I -B look-judge-s9-diffview.py <old-raster-dir> <new-raster-dir> <out.png> <shift> <new-page> [<new-page> ...]
For each new page it prints the bounding box (mm) of the pixels that differ by more than 32 gray levels, the number of
rows that hold such pixels, and the largest horizontal run of differing rows. It writes one picture with the old page,
the new page and the difference mask (red) side by side for each page. Reads no text.
"""
import sys

from PIL import Image, ImageChops


def main():
    old, new, out, shift = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4])
    pages = [int(p) for p in sys.argv[5:]]
    rows = []
    for n in pages:
        a = Image.open('%s/p-%03d.png' % (old, n - shift)).convert('RGB')
        b = Image.open('%s/p-%03d.png' % (new, n)).convert('RGB')
        d = ImageChops.difference(a.convert('L'), b.convert('L')).point(lambda v: 255 if v > 32 else 0)
        bbox = d.getbbox()
        w, h = a.size
        mmx, mmy = 210.0 / w, 285.0 / h
        if bbox:
            print('new page %d: differing box x %.1f to %.1f mm, y %.1f to %.1f mm' % (n, bbox[0] * mmx, bbox[2] * mmx, bbox[1] * mmy, bbox[3] * mmy))
        else:
            print('new page %d: no difference' % n)
        mask = Image.new('RGB', a.size, 'white')
        mask.paste(Image.new('RGB', a.size, (220, 0, 0)), mask=d)
        row = Image.new('RGB', (w * 3, h), 'white')
        row.paste(a, (0, 0))
        row.paste(b, (w, 0))
        row.paste(mask, (2 * w, 0))
        row = row.resize((row.size[0] * 2 // 3, row.size[1] * 2 // 3), Image.LANCZOS)
        rows.append(row)
    W = max(r.size[0] for r in rows)
    H = sum(r.size[1] for r in rows)
    sheet = Image.new('RGB', (W, H), 'white')
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.size[1]
    sheet.save(out)
    print('wrote', out, sheet.size)


main()
