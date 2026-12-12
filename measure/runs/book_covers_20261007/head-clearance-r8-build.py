"""Head clearance re-measure (r8): writes head-clearance-r8-<short head>.json for the 11 level 5 to 9 fronts.

Same schema as head-clearance-r6-cabe11a5.json, so head-clearance-check.py reads it.

What is measured, and what is carried:
  - CARRIED: the head tops (wide px) of the 9 pre-r5 pictures and of Adventure 7.2 and 9.3 from
    head-clearance-194a9eb4.json (read on zoom crops by the look judge). The pictures are the same files: the sha256 of
    assets/PA-<Book>-wide.png is compared here with the sha256 stored in that file ("wide_sha256"); the script stops on
    a difference. The placement of the picture in the front did not change (compose.ts cutWide + placeArt).
  - MEASURED NOW, from the pixels: (a) the banner bottom of the scaled logo (alpha >= 1, the lowest row with 3 or more
    sampled pixels, the rule of the earlier rounds), from the frame that scaleFrameLogo makes (the file
    ~/.cache/covers-r8/frame-<scale>.png) and also under the x range of each hero; (b) that each built front PNG
    (assets/PA-<Book>-Front Cover.png) equals the banner-free cut of its wide picture: mean absolute difference in the
    free area (front rows 640..1560) at the best shift of up to 2 px, which must stay under 3.0 of 255.
  - Crops of each head top on the NEW front PNG (4x, a line at the head top and one at the banner bottom) are written to
    ~/.cache/covers-r8/crops/ so that a reader can see the numbers on the pixels.

Run with: python3 -I head-clearance-r8-build.py
Reads assets/ and the 194a9eb4 json (read only). Writes only the json here and the crops.
"""
import hashlib
import json
import os

from PIL import Image, ImageChops, ImageDraw, ImageStat

RUNS = "/home/daniebo/Desktop/Workbooks/measure/runs/book_covers_20261007"
REPO = "/home/daniebo/Desktop/Workbooks"
HEAD = os.environ["AUDIT_HEAD"]  # full sha of the code under audit
SCALE = 0.736
SY = 2.62990 * 2000 / 3366  # 1.56263
SX = 2.62990 * 1474 / 2480  # 1.56310
KIT_W, KIT_H = 2480, 3366
FRAME = os.path.expanduser(f"~/.cache/covers-r8/frame-{SCALE}.png")
CROPS = os.path.expanduser("~/.cache/covers-r8/crops")
OLD = json.load(open(f"{RUNS}/head-clearance-194a9eb4.json"))

frame = Image.open(FRAME).convert("RGBA")
alpha = frame.getchannel("A").load()


def bottom_row(x0_kit=0, x1_kit=KIT_W, threshold=1):
    """Lowest frame row above the card (row < 2000) with 3 or more sampled pixels at alpha >= threshold."""
    last = None
    for y in range(0, 2000):
        n = sum(1 for x in range(x0_kit, x1_kit, 2) if alpha[x, y] >= threshold)
        if n >= 3:
            last = y
    return last


kit_bottom = bottom_row()
kit_bottom_128 = bottom_row(threshold=128)
banner = round(kit_bottom * 2000 / KIT_H, 1)
print(f"scale {SCALE}: banner bottom kit row {kit_bottom} (alpha>=1), {kit_bottom_128} (alpha>=128) = {banner} front px")

os.makedirs(CROPS, exist_ok=True)
books = []
for ob in OLD["books"]:
    name = ob["book"]
    wide_path = f"{REPO}/assets/PA-{name}-wide.png"
    sha = hashlib.sha256(open(wide_path, "rb").read()).hexdigest()
    if sha != ob["wide_sha256"]:
        raise SystemExit(f"{name}: wide sha256 {sha} differs from the measured picture {ob['wide_sha256']}")
    front_path = f"{REPO}/assets/PA-{name}-Front Cover.png"
    front = Image.open(front_path).convert("RGB")
    assert front.size == (1474, 2000), front.size
    # (b) the front equals the banner-free cut of the wide picture in the free area
    wide = Image.open(wide_path).convert("RGB")
    cut = wide.crop((960, 0, 960 + 943, 1280)).resize((1474, 2000), Image.LANCZOS)  # cover-scale of the 943 x 1280 cut
    best = None
    for dx in range(-2, 3):
        for dy in range(-2, 3):
            a = front.crop((20, 640, 1454, 1560))
            b = cut.crop((20 + dx, 640 + dy, 1454 + dx, 1560 + dy))
            m = sum(ImageStat.Stat(ImageChops.difference(a, b)).mean) / 3
            if best is None or m < best[0]:
                best = (m, dx, dy)
    diff = round(best[0], 2)
    if diff >= 3.0:
        raise SystemExit(f"{name}: the front differs from the cut of the wide picture: mean diff {diff} at shift {best[1:]}")
    heroes = []
    margins = []
    for oh in ob["heroes"]:
        x0, x1 = oh["x0"], oh["x1"]
        kx0 = max(0, int(x0 * KIT_W / 1474))
        kx1 = min(KIT_W, int(x1 * KIT_W / 1474) + 1)
        under = round((bottom_row(kx0, kx1) or 0) * 2000 / KIT_H, 1)
        top = oh["head_top_front_px"]
        margin = round(top - banner, 1)
        margins.append(margin)
        crop_path = f"{CROPS}/{name}-{oh['name']}.png"
        tx = round((oh["head_top_x_wide"] - 960) * SX)
        box = (max(0, tx - 110), max(0, int(top) - 90), min(1474, tx + 110), int(top) + 70)
        crop = front.crop(box).resize(((box[2] - box[0]) * 4, (box[3] - box[1]) * 4), Image.NEAREST)
        d = ImageDraw.Draw(crop)
        y_top = (top - box[1]) * 4
        d.line([(0, y_top), (crop.width, y_top)], fill=(255, 0, 0), width=1)
        y_ban = (banner - box[1]) * 4
        if 0 <= y_ban < crop.height:
            d.line([(0, y_ban), (crop.width, y_ban)], fill=(255, 255, 0), width=1)
        crop.save(crop_path)
        hero = {k: oh[k] for k in ("name", "x0", "x1", "x0_wide", "x1_wide", "head_top_x_wide", "head_top_wide_px", "head_top_front_px", "part_at_top")}
        hero.update(
            banner_bottom_under_hero_front_px=under,
            margin_front_px=margin,
            verdict="PASS" if margin >= 40 else "FAIL",
            drop_front_px=round(max(0.0, 40 - margin), 1),
            drop_wide_px=round(max(0.0, 40 - margin) / SY, 1),
            crop=crop_path,
            crop_box_front=list(box),
        )
        heroes.append(hero)
    mm = min(margins)
    books.append(
        {
            "book": name,
            "banner_bottom_front_px": banner,
            "transform": ob["transform"],
            "wide_picture": f"assets/PA-{name}-wide.png",
            "wide_sha256": sha,
            "front_png": f"assets/PA-{name}-Front Cover.png",
            "front_sha256": hashlib.sha256(open(front_path, "rb").read()).hexdigest(),
            "front_vs_wide_cut_mean_abs_diff": diff,
            "front_vs_wide_cut_best_shift_dx_dy": [best[1], best[2]],
            "old_margin_front_px_194a9eb4": ob["margin"],
            "heroes": heroes,
            "margin": mm,
            "verdict": "PASS" if mm >= 40 else "FAIL",
        }
    )
    print(f"{name:14s} old margin {ob['margin']:7.1f}  new margin {mm:6.1f}  front-vs-cut diff {diff}")

out = {
    "status": "measured",
    "schema_version": 1,
    "role": "measure-green (measuring script, round r8)",
    "track": "book_covers_20261007",
    "audited_head_sha": HEAD,
    "base_run": "measure/runs/book_covers_20261007/head-clearance-194a9eb4.json (the pre-r5 pictures; head tops carried, banner bottom and fronts measured now)",
    "rule": "every head top at least 40 front px (1474 x 2000 PNG) below the banner bottom; margin = head_top_front_px - banner_bottom_front_px",
    "min_margin_px": 40,
    "reading_error": "about 2 wide px (3 front px) per head top (carried reading); the banner bottom is a pixel measure",
    "banner": {
        "source": f"assets/cover-kit/front-frame.png scaled by scaleFrameLogo (compose.ts) with frontLogoScale {SCALE}, level bar raised 63 kit px, logo top at kit row 236",
        "logo_scale": SCALE,
        "banner_bottom_kit_px": kit_bottom,
        "banner_bottom_kit_px_alpha128": kit_bottom_128,
        "banner_bottom_front_px": banner,
        "formula": "banner_bottom_front_px = kit_row x 2000 / 3366 (lowest row with 3 or more sampled pixels at alpha >= 1, the rule of the earlier rounds)",
    },
    "transform": OLD["transform"],
    "books": books,
    "failing_books": [b["book"] for b in books if b["verdict"] == "FAIL"],
    "measurement": "r8: checker run on this json (see the r8 log)",
}
dest = f"{RUNS}/head-clearance-r8-{HEAD[:8]}.json"
json.dump(out, open(dest, "w"), indent=1)
print("wrote", dest)
