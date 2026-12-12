"""Look judge p4 r8 (run 10505): a free zoom crop of one front (or one other PNG) with horizontal marker lines.

Usage: python3 -I look-judge-p4-r8-zoom.py <png> <x0> <y0> <x1> <y1> <zoom> <out.png> [y=color ...]
  Each marker is "<front y>:<r>,<g>,<b>" and draws a one px line across the crop; a ruler every 10 px sits on the left.
Writes only the out path given (under /home/daniebo/.cache/covers-look-r8/).
"""
import sys

from PIL import Image, ImageDraw

png, x0, y0, x1, y1, z, out = sys.argv[1], *map(int, sys.argv[2:6]), int(sys.argv[6]), sys.argv[7]
marks = []
for m in sys.argv[8:]:
    y, c = m.split(":")
    marks.append((float(y), tuple(int(v) for v in c.split(","))))
im = Image.open(png).convert("RGB")
c = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * z, (y1 - y0) * z), Image.LANCZOS)
d = ImageDraw.Draw(c)
for y, col in marks:
    d.line([(0, (y - y0) * z), (c.size[0], (y - y0) * z)], fill=col, width=1)
for yy in range(y0 - y0 % 10 + 10, y1, 10):
    d.line([(0, (yy - y0) * z), (12 if yy % 50 else 26, (yy - y0) * z)], fill=(255, 255, 255), width=1)
    if yy % 50 == 0:
        d.text((30, (yy - y0) * z - 5), str(yy), fill=(255, 255, 255))
c.save(out)
print(out, c.size)
