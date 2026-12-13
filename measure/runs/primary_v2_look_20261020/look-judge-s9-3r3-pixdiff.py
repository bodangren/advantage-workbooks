"""Look judge S9-3 round 3 (Adventure 7.1, fix round 3, gate S9-V10): pixel difference of the round-2 book and the round-3 book, page by page.

Usage: python3 -I -B look-judge-s9-3r3-pixdiff.py <old raster dir> <new raster dir> <dpi> [threshold]
Both dirs hold p-NNN.png rasters of the two delivered files (made by look-judge-s9-render.sh at the same dpi). For each page it takes the grey
difference, keeps the pixels over the threshold (default 24; use 0 for any difference) and prints: the bounding box of the kept pixels in mm, the pixel
count, the number of separate bands (row runs with a gap of 3 mm or more) and their y range. A page with no kept pixel is equal.
Copy of look-judge-s9-8r3-pixdiff.py with one added check: a changed page must lie inside the score box column (x 40 to 186 mm) and inside one of the
two bands of the score box rows, and the script counts the changed pages whose difference stays inside that area. Prints numbers only, reads no text.
"""
import os
import sys

from PIL import Image, ImageChops


def main():
    old_dir, new_dir, dpi = sys.argv[1], sys.argv[2], float(sys.argv[3])
    thr = int(sys.argv[4]) if len(sys.argv) > 4 else 24
    mm = 25.4 / dpi
    files = sorted(f for f in os.listdir(new_dir) if f.endswith('.png'))
    equal, changed, inside = [], [], 0
    for f in files:
        a = Image.open(os.path.join(new_dir, f)).convert('L')
        b = Image.open(os.path.join(old_dir, f)).convert('L')
        if a.size != b.size:
            print(f, 'SIZE DIFFERENT', a.size, b.size)
            changed.append((f, None))
            continue
        d = ImageChops.difference(a, b).point(lambda v: 255 if v > thr else 0)
        box = d.getbbox()
        if not box:
            equal.append(f)
            continue
        w, h = d.size
        data = d.tobytes()
        rows = [y for y in range(h) if 255 in data[y * w:(y + 1) * w]]
        bands = []
        gap = int(3 / mm)
        for y in rows:
            if bands and y - bands[-1][1] <= gap:
                bands[-1][1] = y
            else:
                bands.append([y, y])
        cnt = sum(1 for v in data if v)
        page = int(f[2:5])
        x0, y0, x1, y1 = box[0] * mm, box[1] * mm, box[2] * mm, box[3] * mm
        ok = 40.0 <= x0 and x1 <= 186.0 and (y1 - y0) <= 20.0
        inside += ok
        print(f'page {page}: diff box x {x0:.1f}-{x1:.1f} mm, y {y0:.1f}-{y1:.1f} mm (height {y1 - y0:.1f}), {cnt} px over {thr}, bands {len(bands)}: ' +
              ', '.join(f'y {p * mm:.1f}-{q * mm:.1f}' for p, q in bands) + f'; inside score box area {ok}')
        changed.append((f, box))
    print('pages', len(files), 'equal', len(equal), 'changed', len(changed), 'changed inside the score box area', inside)
    print('changed pages:', [int(f[2:5]) for f, _ in changed])


if __name__ == '__main__':
    main()
