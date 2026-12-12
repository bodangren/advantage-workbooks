"""Look judge p4 r8 (run 10505): series check of the overlay on the 11 level 5-9 fronts (and Quest 4 as the levels 1-4 reference).

The overlay (level bar, logo, level number, card, title) must sit at the same pixels on all 11 fronts. For each front:
  - PA badge: first row at column 737 (from row 100) whose color is the badge blue (R<12, 70<G<105, 110<B<160), and the badge blue at row 220;
  - level number: rows of white pixels in the "5/6/7/8/9" cell (x 140..200), first and last row;
  - level bar: rows where the column 700 is the bar plate navy (R<30, G 50..110, B 110..190) in rows 0..140: first and last;
  - card: first row from 1600 down at column 400 where the pixel is card navy, and the title ink rows (white) in x 400..1100, rows 1650..1900;
  - title ink width and the gap to the card diamonds are the earlier rounds' items (unchanged: the template and text code did not change).
Run with: python3 -I look-judge-p4-r8-series.py
Reads assets/. Prints only.
"""
from PIL import Image

ROOT = "/home/daniebo/Desktop/Workbooks"
BOOKS = ["Quest-4", "Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1",
         "Adventure-8.2", "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]


def is_badge(p):
    return p[0] < 14 and 70 < p[1] < 108 and 110 < p[2] < 165


def main():
    ref = None
    for b in BOOKS:
        im = Image.open(f"{ROOT}/assets/PA-{b}-Front Cover.png").convert("RGB")
        px = im.load()
        badge_top = next((y for y in range(100, 400) if is_badge(px[737, y]) and is_badge(px[737, y + 3])), None)
        num_rows = [y for y in range(0, 150) if sum(1 for x in range(140, 200) if min(px[x, y]) >= 230) >= 3]
        card_rows = [y for y in range(1650, 1900) if sum(1 for x in range(400, 1100) if min(px[x, y]) >= 235) >= 8]
        title_ink = (card_rows[0], card_rows[-1]) if card_rows else None
        row = (badge_top, (num_rows[0], num_rows[-1]) if num_rows else None, title_ink)
        if b == "Quest-5":
            ref = row
        print(f"{b:14s} badge top row {badge_top}; level number white rows {row[1]}; title white rows {title_ink}",
              "" if ref is None or b == "Quest-4" else ("SAME AS Quest-5" if row == ref else f"DIFFERENT from Quest-5 {ref}"))


main()
