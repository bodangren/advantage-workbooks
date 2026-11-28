"""Head clearance re-measure (r5), step 2: 4x ruler crops around each measured point of the NEW wide pictures.

For each book in the readings JSON and for each of: boy head top, girl head top, fox ear tip, fox chin (head
bottom), fox paws bottom: a crop of the wide picture at 4x with a line every 5 wide px (cyan), every 10 (magenta,
labelled), the measured line (blue), and where they fall in the crop: the banner bottom 522.45 (red), the rule limit
548.1 (green), the title card top 1065.1 (orange), the request limit 1045 (green).
Each crop is saved to the path in the JSON (field `crop` of the hero; `chin_crop` and `paws_crop` of the fox).
Also one overview sheet for each kind (11 books, 3 columns, scaled to 0.72):
/home/daniebo/.cache/covers-heads-r5/zoom/sheet-<kind>.png.

Run with: python3 -I head-clearance-r5-zoom.py <readings json> [kind ...]   (kind: boy girl ear chin paws)
Reads assets/ (read only). Writes only under /home/daniebo/.cache/covers-heads-r5/zoom/.
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

REPO = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-heads-r5/zoom"
os.makedirs(OUT, exist_ok=True)
Z = 4
BANNER_W, LIMIT_W, CARD_W, FOXMAX = 522.45, 548.1, 1065.1, 1045
font = ImageFont.load_default(size=13)
data = json.load(open(sys.argv[1]))
kinds = set(sys.argv[2:]) or {"boy", "girl", "ear", "chin", "paws"}


def tile(wide, tx, ty, label, lines, above=50, below=35, half=100):
    x0, x1 = max(0, tx - half), min(wide.width, tx + half)
    y0, y1 = int(ty - above), int(ty + below)
    crop = wide.crop((x0, y0, x1, y1)).resize(((x1 - x0) * Z, (y1 - y0) * Z), Image.LANCZOS).convert("RGBA")
    ov = Image.new("RGBA", crop.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for y in range(y0 - y0 % 5, y1 + 1, 5):
        py = (y - y0) * Z
        if y % 10 == 0:
            d.line([(0, py), (crop.width, py)], fill=(255, 0, 255, 130), width=1)
            d.text((2, py + 1), str(y), fill=(255, 255, 0, 255), font=font)
        else:
            d.line([(0, py), (crop.width, py)], fill=(0, 255, 255, 60), width=1)
    for yy, col in lines:
        if y0 <= yy <= y1:
            d.line([(0, (yy - y0) * Z), (crop.width, (yy - y0) * Z)], fill=col, width=2)
    py = (ty - y0) * Z
    d.line([(0, py), (crop.width, py)], fill=(0, 110, 255, 255), width=2)
    d.text((crop.width - 190, py - 16), label, fill=(0, 200, 255, 255), font=font)
    return Image.alpha_composite(crop, ov).convert("RGB")


HEAD_LINES = [(BANNER_W, (255, 0, 0, 255)), (LIMIT_W, (0, 255, 0, 255))]
FOX_LINES = [(CARD_W, (255, 140, 0, 255)), (FOXMAX, (0, 255, 0, 255))]
sheets = {k: [] for k in ("boy", "girl", "ear", "chin", "paws")}
for b in data["books"]:
    wide = Image.open(f"{REPO}/assets/PA-{b['book']}-wide.png").convert("RGB")
    for h in b["heroes"]:
        if h["name"] in ("boy", "girl"):
            img = tile(wide, h["head_top_x_wide"], h["head_top_wide_px"], f"{h['name']} top {h['head_top_wide_px']}", HEAD_LINES)
            os.makedirs(os.path.dirname(h["crop"]), exist_ok=True)
            img.save(h["crop"])
            sheets[h["name"]].append((b["book"], img))
        else:
            img = tile(wide, h["head_top_x_wide"], h["head_top_wide_px"], f"fox ear {h['head_top_wide_px']}", FOX_LINES)
            img.save(h["crop"])
            sheets["ear"].append((b["book"], img))
            if h.get("chin_wide_px"):
                img = tile(wide, h["chin_x_wide"], h["chin_wide_px"], f"fox chin {h['chin_wide_px']}", FOX_LINES, above=45, below=45)
                img.save(h["chin_crop"])
                sheets["chin"].append((b["book"], img))
            if h.get("paws_bottom_wide_px"):
                img = tile(wide, h["paws_x_wide"], h["paws_bottom_wide_px"], f"paws {h['paws_bottom_wide_px']}", FOX_LINES, above=60, below=30)
                img.save(h["paws_crop"])
                sheets["paws"].append((b["book"], img))

for kind, items in sheets.items():
    if kind not in kinds or not items:
        continue
    cols = 3
    w, h = items[0][1].size
    rows = (len(items) + cols - 1) // cols
    s = Image.new("RGB", (cols * (w + 6), rows * (h + 18)), (255, 0, 255))
    d = ImageDraw.Draw(s)
    for i, (book, img) in enumerate(items):
        x, y = (i % cols) * (w + 6), (i // cols) * (h + 18)
        d.text((x + 3, y + 2), book, fill=(255, 255, 255), font=font)
        s.paste(img, (x, y + 16))
    s = s.resize((int(s.width * 0.72), int(s.height * 0.72)), Image.LANCZOS)
    s.save(f"{OUT}/sheet-{kind}.png")
    print("sheet", kind, s.size)
print("ok")
