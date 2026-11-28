"""Acceptance P4: contact sheets of the 11 fronts and the 11 backs from the handoff folder, for a direct look.

Usage: python3 -I phase-acceptance-p4-contact.py <handoff dir> <out dir>
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

handoff, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
BOOKS = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1",
         "Adventure-8.2", "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]
W, H = 295, 400  # 1474 x 2000 at 20 percent
COLS = 4

for side, sub in (("Front", "front"), ("Back", "back")):
    rows = (len(BOOKS) + COLS - 1) // COLS
    sheet = Image.new("RGB", (COLS * (W + 8) + 8, rows * (H + 26) + 8), (40, 40, 40))
    d = ImageDraw.Draw(sheet)
    for i, b in enumerate(BOOKS):
        im = Image.open(handoff / sub / f"PA-{b}-{side} Cover.png").convert("RGB").resize((W, H), Image.LANCZOS)
        x, y = 8 + (i % COLS) * (W + 8), 8 + (i // COLS) * (H + 26)
        sheet.paste(im, (x, y + 18))
        d.text((x, y + 2), b, fill=(255, 255, 255))
    sheet.save(out / f"contact-{sub}.png")
    print("wrote", out / f"contact-{sub}.png", sheet.size)
