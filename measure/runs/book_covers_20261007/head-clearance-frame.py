"""Head clearance job, step 1: the opaque row runs of the kit front frame.

Prints, for each alpha threshold, the contiguous runs of rows (in kit px of 2480 x 3366) that hold at
least MINPX pixels at or above the threshold. The title banner is the run that holds the PA logo and
the PRIMARY ADVANTAGE shape; the lowest row of that run is the banner bottom.

Run with: python3 -I head-clearance-frame.py
Reads assets/cover-kit/front-frame.png (read only). Writes nothing.
"""
from PIL import Image

FRAME = "/home/daniebo/Desktop/Workbooks/assets/cover-kit/front-frame.png"
im = Image.open(FRAME).convert("RGBA")
W, H = im.size
a = im.getchannel("A")
print("frame", W, H)
rows = []
data = a.load()
for T in (1, 32, 128, 250):
    counts = []
    for y in range(H):
        n = 0
        for x in range(0, W, 2):
            if data[x, y] >= T:
                n += 1
        counts.append(n)
    runs = []
    start = None
    for y, n in enumerate(counts):
        if n >= 3 and start is None:
            start = y
        if n < 3 and start is not None:
            runs.append((start, y - 1))
            start = None
    if start is not None:
        runs.append((start, H - 1))
    print(f"alpha>={T}: runs (kit px y0..y1) = {runs}")
