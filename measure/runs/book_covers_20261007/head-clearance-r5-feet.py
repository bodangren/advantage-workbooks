"""Head clearance re-measure (r5), step 6: ruler sheets of the boots, to read the feet bottoms of the boy and the girl.

Crop x 1040..1700, y 1060..1260 (wide px) of each wide picture at 1.5x, a line every 10 wide px (labelled every 50), the title card
top 1065.1 (orange). Four books per sheet: /home/daniebo/.cache/covers-heads-r5/feet2/feet2-<n>.png.
With a readings JSON as argv[1] (field feet in head-clearance-r5-feet.json) the measured boot bottoms are drawn (blue = boy, cyan = girl).

Run with: python3 -I head-clearance-r5-feet.py [feet.json]
Reads assets/ (read only). Writes only under /home/daniebo/.cache/covers-heads-r5/feet2/.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

REPO = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-heads-r5/feet2"
os.makedirs(OUT, exist_ok=True)
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
X0, Y0, X1, Y1, Z = 1040, 1060, 1700, 1260, 1.5
CARD = 1065.1
font = ImageFont.load_default(size=13)
marks = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else {}
tiles = []
for b in BOOKS:
    wide = Image.open(f"{REPO}/assets/PA-{b}-wide.png").convert("RGB")
    W, Hh = int((X1 - X0) * Z), int((Y1 - Y0) * Z)
    crop = wide.crop((X0, Y0, X1, Y1)).resize((W, Hh), Image.LANCZOS).convert("RGBA")
    ov = Image.new("RGBA", crop.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for y in range(Y0, Y1 + 1, 10):
        py = (y - Y0) * Z
        if y % 50 == 0:
            d.line([(0, py), (W, py)], fill=(255, 0, 255, 150), width=1)
            d.text((2, py + 1), str(y), fill=(255, 255, 0, 255), font=font)
        else:
            d.line([(0, py), (W, py)], fill=(0, 255, 255, 45), width=1)
    d.line([(0, (CARD - Y0) * Z), (W, (CARD - Y0) * Z)], fill=(255, 140, 0, 255), width=2)
    for x in range(X0 - X0 % 50 + 50, X1, 50):
        d.text(((x - X0) * Z + 2, Hh - 16), str(x), fill=(255, 255, 0, 255), font=font)
        d.line([((x - X0) * Z, 0), ((x - X0) * Z, Hh)], fill=(255, 0, 255, 60), width=1)
    m = marks.get(b)
    if m:
        for key, col in (("boy_feet", (0, 110, 255, 255)), ("girl_feet", (0, 255, 255, 255))):
            if m.get(key):
                d.line([(0, (m[key] - Y0) * Z), (W, (m[key] - Y0) * Z)], fill=col, width=2)
                d.text((W - 110, (m[key] - Y0) * Z - 15), f"{key} {m[key]}", fill=col, font=font)
    d.text((W - 120, 2), b, fill=(255, 255, 255, 255), font=font)
    tiles.append(Image.alpha_composite(crop, ov).convert("RGB"))
n = 0
for i in range(0, len(tiles), 4):
    grp = tiles[i:i + 4]
    s = Image.new("RGB", (grp[0].width, sum(t.height for t in grp) + 6 * (len(grp) - 1)), (255, 0, 255))
    y = 0
    for t in grp:
        s.paste(t, (0, y))
        y += t.height + 6
    s.save(f"{OUT}/feet2-{n}{'-marked' if marks else ''}.png")
    n += 1
print("ok", n)
