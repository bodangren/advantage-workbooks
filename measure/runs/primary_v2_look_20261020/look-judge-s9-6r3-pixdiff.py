"""Look judge S9-6 round 3 (Adventure 8.2, fix round 3, gate S9-V10): pixel difference of the round-2 book and the round-3 book, page by page.

Usage: python3 -I -B look-judge-s9-6r3-pixdiff.py <old raster dir> <new raster dir> <dpi> [threshold]
Copy of look-judge-s9-8r3-pixdiff.py (Adventure 9.1) for Adventure 8.2; the code is unchanged.
Both dirs hold p-NNN.png rasters of the two delivered files (made by look-judge-s9-render.sh at the same dpi). For each page it takes the grey
difference, keeps the pixels over the threshold (default 24; 0 means any difference) and prints: the bounding box of the kept pixels in mm, the pixel
count, the number of separate bands (row runs with a gap of 3 mm or more) and their y range. A page with no kept pixel is equal. Prints numbers only,
reads no text.
"""
import os
import sys

from PIL import Image, ImageChops


def main():
    old_dir, new_dir, dpi = sys.argv[1], sys.argv[2], float(sys.argv[3])
    thr = int(sys.argv[4]) if len(sys.argv) > 4 else 24
    mm = 25.4 / dpi
    files = sorted(f for f in os.listdir(new_dir) if f.endswith('.png'))
    equal, changed = [], []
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
        print(f'page {page}: diff box x {box[0] * mm:.1f}-{box[2] * mm:.1f} mm, y {box[1] * mm:.1f}-{box[3] * mm:.1f} mm, {cnt} px over {thr}, bands {len(bands)}: ' +
              ', '.join(f'y {a * mm:.1f}-{b * mm:.1f}' for a, b in bands))
        changed.append((f, box))
    print('pages', len(files), 'equal', len(equal), 'changed', len(changed))
    print('changed pages:', [int(f[2:5]) for f, _ in changed])


if __name__ == '__main__':
    main()
