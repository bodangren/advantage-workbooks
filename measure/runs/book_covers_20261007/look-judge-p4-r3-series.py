"""Look judge p4 re-check (r3) helper: series consistency strips and the 9.3 creature zoom.

Makes (1) a hero strip of Quest 4 (approved reference) and the 11 level 5 to 9 fronts at one scale,
(2) head and eye size measured by the hero zone strip only by eye (no numbers), (3) a zoom of the small
dark shapes on the Adventure 9.3 front, (4) the title ink gap to the banner stars on the 5 new fronts
(same method as look-judge-p4-r2-measure.py).

Run with: python3 -I look-judge-p4-r3-series.py
Writes only under /home/daniebo/.cache/covers-look-p4/r3/.
"""
import os

from PIL import Image, ImageDraw

H = "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28"
A = "/home/daniebo/Desktop/Workbooks/assets"
OUT = "/home/daniebo/.cache/covers-look-p4/r3"
ALL = [
    "Quest-5", "Quest-6.1", "Quest-6.2",
    "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2", "Adventure-8.3",
    "Adventure-9.1", "Adventure-9.2", "Adventure-9.3",
]
os.makedirs(OUT, exist_ok=True)


def front(b):
    if b == "Quest-4":
        return Image.open(f"{A}/PA-Quest-4-Front Cover.png").convert("RGB").resize((1474, 2000), Image.LANCZOS)
    return Image.open(f"{H}/front/PA-{b}-Front Cover.png").convert("RGB")


# 1. hero strip: the front from y 760 to 1700 (the head zone to the title band), 6 per row at 300 px wide
box = (0, 760, 1474, 1700)
tw = 300
th = int((box[3] - box[1]) * tw / (box[2] - box[0]))
names = ["Quest-4"] + ALL
cols = 6
rows = (len(names) + cols - 1) // cols
s = Image.new("RGB", (cols * (tw + 4), rows * (th + 22)), (255, 255, 255))
d = ImageDraw.Draw(s)
for i, n in enumerate(names):
    x, y = (i % cols) * (tw + 4), (i // cols) * (th + 22)
    d.text((x + 3, y + 5), n + (" (approved ref)" if n == "Quest-4" else ""), fill=(0, 0, 0))
    s.paste(front(n).crop(box).resize((tw, th), Image.LANCZOS), (x, y + 20))
s.save(OUT + "/series-hero-strip.png")

# 2. the 9.3 small dark shapes: sky left of the banner and the bush on the right
f = front("Adventure-9.3")
z1 = f.crop((330, 200, 700, 520)).resize((740, 640), Image.LANCZOS)
z2 = f.crop((1050, 780, 1474, 1100)).resize((848, 640), Image.LANCZOS)
s = Image.new("RGB", (740 + 848 + 6, 640), (255, 0, 255))
s.paste(z1, (0, 0))
s.paste(z2, (746, 0))
s.save(OUT + "/a93-zoom.png")
print("ok", s.size)
