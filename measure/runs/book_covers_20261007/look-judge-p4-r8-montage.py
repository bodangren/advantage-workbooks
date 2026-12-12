"""Look judge p4 r8 (run 10505): montages of the 11 fronts for the eye check (half scale, two per sheet), and one strip of the
top 700 rows of all 11 fronts with the Quest 4 front (the printed levels 1 to 4 reference), at one scale.

Run with: python3 -I look-judge-p4-r8-montage.py
Reads assets/ and the live Quest 4 front PNG (assets/PA-Quest-4-Front Cover.png). Writes only under /home/daniebo/.cache/covers-look-r8/.
"""
import os

from PIL import Image, ImageDraw

ROOT = "/home/daniebo/Desktop/Workbooks"
OUT = "/home/daniebo/.cache/covers-look-r8"
os.makedirs(OUT, exist_ok=True)
BOOKS = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1",
         "Adventure-8.2", "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]


def front(b):
    return Image.open(f"{ROOT}/assets/PA-{b}-Front Cover.png").convert("RGB")


def main():
    for i in range(0, len(BOOKS), 2):
        pair = BOOKS[i:i + 2]
        sheet = Image.new("RGB", (737 * 2 + 10, 1000), (255, 0, 255))
        for k, b in enumerate(pair):
            sheet.paste(front(b).resize((737, 1000), Image.LANCZOS), (k * 747, 0))
        sheet.save(f"{OUT}/pair-{i // 2}.png")
        print(f"{OUT}/pair-{i // 2}.png", pair)
    # top strips: Quest 4 and the 11, top 700 rows, 1474 wide scaled to 368 (0.25): 12 strips in a 4 x 3 grid
    names = ["Quest-4"] + BOOKS
    cols, rows = 4, 3
    w, h = 490, 280
    grid = Image.new("RGB", (cols * (w + 8), rows * (h + 8)), (255, 0, 255))
    for k, b in enumerate(names):
        im = front(b).crop((0, 0, 1474, 840)).resize((w, int(840 * w / 1474)), Image.LANCZOS)
        grid.paste(im, ((k % cols) * (w + 8), (k // cols) * (h + 8)))
        ImageDraw.Draw(grid).text(((k % cols) * (w + 8) + 4, (k // cols) * (h + 8) + h - 16), b, fill=(255, 255, 255))
    grid.save(f"{OUT}/tops-grid.png")
    print(f"{OUT}/tops-grid.png")


main()
