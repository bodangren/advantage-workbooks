"""Head clearance re-measure (r5), step 8: per-book evidence crops, the boots against the title card, the back QR region.

1. Per book: /home/daniebo/.cache/covers-heads-r5/evidence/<Book>-fox.png (front x 700..1474, y 1380..1700, 1:1),
   <Book>-frontband.png (front x 1100..1474, y 500..1700), <Book>-backband.png (back x 0..374, y 500..1700).
2. Hero visible height against the title card: for each book the boots bottom (read on the 1.5x ruler sheets of head-clearance-r5-feet.py,
   wide px) against the card top (wide 1065.1, front 1664.2): the hidden boot length in front px, and the margin of the feet to the bottom
   of the picture (wide 1280).
3. The back QR region (back x 985..1195, y 1672..1885): the largest mean difference between any two of the 11 backs (all backs must carry
   the same code image).
A count of flat pixels in the fox window was tried and dropped: the cel-shaded painting has flat areas too (the unchanged 7.2 and 9.3 score
12 to 17 percent, as the rebuilt books do), so it does not tell a patch from the painting. The patches are judged by eye on the crops.

Run with: python3 -I head-clearance-r5-evidence.py
Reads the handoff folder. Writes only under /home/daniebo/.cache/covers-heads-r5/evidence/.
"""
import json
import os

from PIL import Image, ImageChops, ImageStat

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
OUT = "/home/daniebo/.cache/covers-heads-r5/evidence"
os.makedirs(OUT, exist_ok=True)
BOOKS = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
SY = 2.62990 * 2000 / 3366
CARD_FRONT = 2801 * 2000 / 3366
# boots bottoms read on the ruler sheets (wide px): boy, girl
FEET = {
    "Quest-5": (1137, 1118), "Quest-6.1": (1219, 1182), "Quest-6.2": (1155, 1155), "Adventure-7.1": (1218, 1212),
    "Adventure-7.2": (1207, 1210), "Adventure-8.1": (1219, 1209), "Adventure-8.2": (1229, 1192), "Adventure-8.3": (1212, 1188),
    "Adventure-9.1": (1200, 1163), "Adventure-9.2": (1199, 1206), "Adventure-9.3": (1205, 1219),
}


def front(b):
    return Image.open(f"{H}/front/PA-{b}-Front Cover.png").convert("RGB")


def back(b):
    return Image.open(f"{H}/back/PA-{b}-Back Cover.png").convert("RGB")


print("book | feet wide y (boy / girl) | boots hidden by the title card, front px (boy / girl) | feet to the picture bottom, wide px (boy / girl)")
out = {}
for b in BOOKS:
    front(b).crop((700, 1380, 1474, 1700)).save(f"{OUT}/{b}-fox.png")
    front(b).crop((1100, 500, 1474, 1700)).save(f"{OUT}/{b}-frontband.png")
    back(b).crop((0, 500, 374, 1700)).save(f"{OUT}/{b}-backband.png")
    boy, girl = FEET[b]
    hid = (round(boy * SY - CARD_FRONT), round(girl * SY - CARD_FRONT))
    out[b] = {"feet": FEET[b], "hidden_boots_front_px": hid, "bottom_margin_wide": (1280 - boy, 1280 - girl)}
    print(f"{b:14s} | {FEET[b]} | {hid} | {(1280 - boy, 1280 - girl)}")

qr = [back(b).crop((985, 1672, 1195, 1885)) for b in BOOKS]
worst = 0.0
for i in range(len(qr)):
    for j in range(i + 1, len(qr)):
        worst = max(worst, sum(ImageStat.Stat(ImageChops.difference(qr[i], qr[j])).mean) / 3)
print(f"back QR region: the largest mean difference between any two of the 11 backs = {worst:.2f} (0 to 255)")
out["_qr_max_pair_diff"] = round(worst, 2)
json.dump(out, open(f"{OUT}/evidence.json", "w"), indent=1)
print("ok")
