"""Head clearance job: writes head-clearance-<short head>.json from the measured head tops.

The head tops are READ from zoomed crops of the WIDE pictures (head-clearance-grid.py: 2x grid with a
line every 10 wide px; head-clearance-zoom.py: 4x crop around each head top with a line every 5 wide px
and the measured line drawn; head-clearance-fox.py: 2x grid of the fox zone). The values below are the
verified readings (reading error about 2 wide px, 3 front px). Each value is the topmost point of the
head INCLUDING hair, cowlick, hat, goggles, or ears (the part that sits on the head). The staff crystal
that comes closest to the banner is listed apart as a prop (information only, not part of the verdict).

Transform and banner (see head-clearance-transform.py):
  front_y = wide_y x SY ; front_x = (wide_x - 960) x SX ; banner_bottom_front = 1374 x 2000 / 3366.
Also computed here: the banner bottom under the x range of each hero (the banner bottom is not flat),
and, for each failing book, where the fox head would stand after the heroes drop by the needed amount.

Run with: python3 -I head-clearance-build.py
Reads assets/ (read only). Writes only measure/runs/book_covers_20261007/head-clearance-<short head>.json.
"""
import hashlib
import json

from PIL import Image

RUNS = "/home/daniebo/Desktop/Workbooks/measure/runs/book_covers_20261007"
REPO = "/home/daniebo/Desktop/Workbooks"
HEAD = "194a9eb43908a8b56db995f2a890331c03b734f7"
HEAD_NOW = "44cabc676a623d393dc03e300f5228dda0e12043"
SHORT = HEAD[:8]
SY = 2.62990 * 2000 / 3366  # 1.56263
SX = 2.62990 * 1474 / 2480  # 1.56310
KIT_W, KIT_H = 2480, 3366
BANNER_KIT = 1374
BANNER_FRONT = BANNER_KIT * 2000 / KIT_H  # 816.40
CARD_TOP_KIT = 2801
CARD_TOP_FRONT = CARD_TOP_KIT * 2000 / KIT_H  # 1664.2
CARD_TOP_WIDE = CARD_TOP_FRONT / SY  # 1065.0
MIN_MARGIN = 40
CROPS = "/home/daniebo/.cache/covers-heads/zoom"

# book -> hero -> (x0_wide, x1_wide, top_x_wide, head_top_wide, part)
M = {
    "Quest-5": {
        "boy": (1090, 1312, 1261, 406, "cowlick tuft"),
        "girl": (1280, 1492, 1345, 500, "ponytail top"),
    },
    "Quest-6.1": {
        "boy": (1177, 1400, 1300, 433, "cowlick tuft"),
        "girl": (1460, 1700, 1530, 538, "hair crown"),
    },
    "Quest-6.2": {
        "boy": (1262, 1472, 1370, 446, "cowlick tuft"),
        "girl": (1492, 1740, 1500, 535, "hair strand on the crown"),
    },
    "Adventure-7.1": {
        "boy": (1180, 1387, 1282, 498, "cowlick tuft"),
        "girl": (1407, 1645, 1500, 589, "hair crown"),
    },
    "Adventure-7.2": {
        "boy": (1295, 1452, 1390, 586, "cowlick tuft"),
        "girl": (1500, 1760, 1600, 675, "hair crown"),
    },
    "Adventure-8.1": {
        "boy": (1177, 1395, 1287, 471, "cowlick tuft"),
        "girl": (1417, 1647, 1505, 565, "hair crown"),
    },
    "Adventure-8.2": {
        "boy": (1207, 1437, 1325, 434, "cowlick tuft"),
        "girl": (1495, 1745, 1550, 536, "hair crown"),
    },
    "Adventure-8.3": {
        "boy": (1290, 1482, 1395, 548, "cowlick tuft"),
        "girl": (1525, 1747, 1600, 583, "hair crown"),
    },
    "Adventure-9.1": {
        "boy": (1245, 1460, 1350, 431, "hat top"),
        "girl": (1510, 1755, 1590, 518, "hair crown"),
    },
    "Adventure-9.2": {
        "boy": (1232, 1440, 1350, 488, "cowlick tuft"),
        "girl": (1457, 1692, 1550, 557, "hair crown"),
    },
    "Adventure-9.3": {
        "boy": (1285, 1470, 1372, 556, "cowlick tuft"),
        "girl": (1470, 1750, 1540, 651, "hair crown"),
    },
}
# foxes: book -> (x0_wide, x1_wide, top_x_wide, head_top_wide, part); the tallest ear tip
FOX = {
    "Quest-5": (1612, 1746, 1710, 842, "ear tip"),
    "Quest-6.1": (1608, 1763, 1654, 923, "ear tip"),
    "Quest-6.2": (1645, 1795, 1699, 876, "ear tip"),
    "Adventure-7.1": (1568, 1741, 1632, 887, "ear tip"),
    "Adventure-7.2": (1649, 1771, 1680, 967, "ear tip"),
    "Adventure-8.1": (1614, 1769, 1668, 931, "ear tip"),
    "Adventure-8.2": (1635, 1798, 1700, 913, "ear tip"),
    "Adventure-8.3": (1628, 1760, 1665, 962, "ear tip"),
    "Adventure-9.1": (1645, 1800, 1697, 899, "ear tip"),
    "Adventure-9.2": (1595, 1762, 1660, 938, "ear tip"),
    "Adventure-9.3": (1659, 1779, 1694, 959, "ear tip"),
}
# props (information only): the staff crystal that comes closest to the banner
PROPS = {
    "Adventure-8.1": [("staff_crystal", 1640, 1760, 1725, 529, "crystal top")],
}

frame = Image.open(f"{REPO}/assets/cover-kit/front-frame.png").convert("RGBA")
alpha = frame.getchannel("A").load()
# lowest opaque kit row of the banner run (rows 338..1374) for each kit column
BOTTOM = {}
for x in range(KIT_W):
    last = None
    for y in range(BANNER_KIT, 337, -1):
        if alpha[x, y] >= 1:
            last = y
            break
    BOTTOM[x] = last


def local_banner_bottom(x0w, x1w):
    """Banner bottom (front px) under the front x range of a wide x range; None when no banner is there."""
    x0f, x1f = (x0w - 960) * SX, (x1w - 960) * SX
    xs = range(max(0, int(x0f * KIT_W / 1474)), min(KIT_W, int(x1f * KIT_W / 1474)))
    vals = [BOTTOM[x] for x in xs if BOTTOM.get(x)]
    return round(max(vals) * 2000 / KIT_H, 1) if vals else None


def sha(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def book_name(key):
    return key.replace("-", " ")


def entry(key, name, x0, x1, tx, top, part):
    top_front = round(top * SY, 1)
    margin = round(top_front - BANNER_FRONT, 1)
    return {
        "name": name,
        "x0": round((x0 - 960) * SX), "x1": round((x1 - 960) * SX),
        "x0_wide": x0, "x1_wide": x1,
        "head_top_x_wide": tx,
        "head_top_wide_px": top,
        "head_top_front_px": top_front,
        "part_at_top": part,
        "banner_bottom_under_hero_front_px": local_banner_bottom(x0, x1),
        "margin_front_px": margin,
        "verdict": "PASS" if margin >= MIN_MARGIN else "FAIL",
        "drop_front_px": round(max(0.0, MIN_MARGIN - margin), 1),
        "drop_wide_px": round(max(0.0, MIN_MARGIN - margin) / SY, 1),
        "crop": f"{CROPS}/{key}-{name}.png",
    }


books = []
failing = []
for key, heroes in M.items():
    hs = [entry(key, name, *v) for name, v in heroes.items()]
    fx = entry(key, "fox", *FOX[key])
    hs.append(fx)
    people = [h for h in hs if h["name"] != "fox"]
    worst = min(people, key=lambda h: h["margin_front_px"])
    mm = min(h["margin_front_px"] for h in hs)
    drop_wide = round(max(0.0, MIN_MARGIN - mm) / SY, 1)
    fox_after = round(fx["head_top_wide_px"] + drop_wide, 1)
    b = {
        "book": key,
        "banner_bottom_front_px": round(BANNER_FRONT, 1),
        "transform": f"front_y = wide_y x {SY:.5f}; front_x = (wide_x - 960) x {SX:.5f}",
        "wide_picture": f"assets/PA-{key}-wide.png",
        "wide_sha256": sha(f"{REPO}/assets/PA-{key}-wide.png"),
        "front_png": f"assets/PA-{key}-Front Cover.png",
        "heroes": hs,
        "margin": mm,
        "worst_hero": worst["name"],
        "verdict": "PASS" if mm >= MIN_MARGIN else "FAIL",
        "needed_drop_front_px": round(max(0.0, MIN_MARGIN - mm), 1),
        "needed_drop_wide_px": drop_wide,
        "fox_head_top_after_drop_wide_px": fox_after,
        "fox_head_top_after_drop_vs_title_card_top_wide_px": round(CARD_TOP_WIDE - fox_after, 1),
    }
    if key in PROPS:
        b["props_info_only"] = [
            {**entry(key, name, *rest), "verdict": "info only, not in the rule", "drop_front_px": None, "drop_wide_px": None,
             "crop": f"{CROPS}/{key}-{name}.png"}
            for name, *rest in PROPS[key]
        ]
    books.append(b)
    if mm < MIN_MARGIN:
        failing.append(book_name(key))

out = {
    "status": "final",
    "role": "ux-browser look judge (measuring job)",
    "track": "book_covers_20261007",
    "audited_head_sha": HEAD,
    "head_now_at_write": HEAD_NOW,
    "head_note": "HEAD moved from 194a9eb4 to 44cabc67 during the run (a Red test and a plan commit). git diff --name-only 194a9eb4 HEAD for assets, content, dashboard/lib is empty, so the measured pictures and the kit are unchanged.",
    "rule": "every head top at least 40 front px (1474 x 2000 PNG) below the banner bottom; margin = head_top_front_px - banner_bottom_front_px",
    "min_margin_px": MIN_MARGIN,
    "reading_error": "about 2 wide px (3 front px) per head top, read on 4x zoom crops with a 5 px ruler; a margin within 3 px of 40 is borderline",
    "banner": {
        "source": "assets/cover-kit/front-frame.png (2480 x 3366 RGBA): the run of rows 338..1374 (PA logo and PRIMARY ADVANTAGE shape); the level bar (rows 63..299) and the title card (rows 2801..3219) are separate runs",
        "banner_bottom_kit_px": BANNER_KIT,
        "banner_bottom_front_px": round(BANNER_FRONT, 1),
        "banner_bottom_wide_px": round(BANNER_FRONT / SY, 2),
        "title_card_top_kit_px": CARD_TOP_KIT,
        "title_card_top_front_px": round(CARD_TOP_FRONT, 1),
        "title_card_top_wide_px": round(CARD_TOP_WIDE, 1),
        "formula": "banner_bottom_front_px = kit_row x 2000 / 3366 = 1374 x 0.594177 = 816.4 (lowest row with alpha >= 1, includes the soft shadow; the lowest row with alpha >= 128 is kit row 1372 = 815.2); wide px = front px / 1.56263 = 522.45",
    },
    "transform": {
        "wide_to_front": "compose.ts cutWide: half = floor(1280 x (210/285)) = 943, left = floor((1920 - 1886) / 2) = 17, front crop x = 960..1902, y = 0..1279; placeArt: resize cover to 2480 x 3366 (scale 2.62990; 0.28 px of height cropped at the center); front PNG = the page at 1474 x 2000",
        "front_y": f"front_y = {SY:.5f} x wide_y",
        "front_x": f"front_x = {SX:.5f} x (wide_x - 960)",
        "check": "front PNG equals the banner-free cut of the wide picture: mean abs difference in the free area 1.7 to 2.4 at a constant 1 px shift (dx=1, dy=1) for all 11 books, against 6.4 to 9.7 at shift 0. The 1 px is not added to the head tops (conservative: it would add 1 px of margin).",
    },
    "books": books,
    "failing_books": failing,
}


def fail_line(i, b):
    people = {h["name"]: h for h in b["heroes"]}
    boy, girl = people["boy"], people["girl"]
    note = " Borderline: inside the reading error (the rule needs 40.0)." if b["margin"] >= MIN_MARGIN - 3 else ""
    return (
        f"H{i} [Blocker] look-judge: {book_name(b['book'])} front (assets/PA-{b['book']}-wide.png, assets/PA-{b['book']}-Front Cover.png): "
        f"the smallest margin is {b['margin']} front px ({b['worst_hero']}). Boy head top y {boy['head_top_front_px']} (margin {boy['margin_front_px']}), "
        f"girl head top y {girl['head_top_front_px']} (margin {girl['margin_front_px']}), banner bottom y {round(BANNER_FRONT, 1)} of 2000. "
        f"The heroes must drop {b['needed_drop_front_px']} front px = {b['needed_drop_wide_px']} wide px.{note}"
    )


out["blocking_findings"] = [fail_line(i + 1, b) for i, b in enumerate(x for x in books if x["verdict"] == "FAIL")]
out["nonblocking_findings"] = [
    "N1 [Nit] look-judge: Reading error. Each head top is read on a 4x crop with a 5 px ruler: about 2 wide px (3 front px). Adventure 8.3 (margin 39.9) is inside that error; it is a mechanical FAIL by 0.1 px and needs no real drop.",
    "N2 [Major] look-judge: Earlier rounds of this role are wrong for these head tops. look-judge-p4-073a72ab.json (round 1), look-judge-p4-r2-3d97143e.json (round 2) and look-judge-p4-r3-9113476e.json (round 3) passed Quest 5, 6.1, 6.2 and Adventure 7.1, 8.1, 8.2, 8.3, 9.1, 9.2 on a by-eye reading of the hair against the banner edge in the PNG. The PNG hides the true top, so the hidden hair showed only as 'touches the banner'. The measure on the wide pictures shows a head top above the banner bottom, so under the banner, on 8 books: the boy on Quest 5 (182.0 front px, 26 mm), Quest 6.1 (139.8), Quest 6.2 (119.5), Adventure 7.1 (38.2), 8.1 (80.4), 8.2 (138.2), 9.1 (142.9), 9.2 (53.8), and the girl on Quest 5 (35.1) and Adventure 9.1 (7.0). Those pass verdicts are withdrawn for the 8 books. Adventure 8.3 has a clearance of 39.9 px, a pass in substance. Faces and eyes are clear on most books; the hair and the forehead are not.",
    "N3 [Major] look-judge: A pure drop of the whole picture content also moves the fox. The room between the fox ear tip after the drop and the title card top (wide y 1065) is 27 to 128 wide px for the 9 failing books (Quest 6.1 27, Adventure 8.2 38, Adventure 9.1 49, Adventure 8.1 57, Adventure 9.2 67, Quest 5 81, Quest 6.2 87, Adventure 8.3 103, Adventure 7.1 128). The fox head is about 150 to 165 wide px tall from the ear tip to the chin, so the card then hides part of the fox head on all 9 books. The fox eyes sit about 100 wide px under the ear tip, so they go under the card on 8 books (all but Adventure 7.1). These are by-eye sizes (about). Move the fox on its own layer, or scale the heroes down, instead of a pure drop.",
    "N4 [Nit] look-judge: The banner bottom is wide y 522.45 (front y 816.4), not 512. The Forge request and the r2 check table used 512 (the banner zone y 0 to 512). The rule head top >= banner bottom + 40 front px is wide y 548.1 or more. The Forge window y 560 to 575 gives margins of 58.7 to 82.1 front px, so it satisfies the rule; the 512 figure for the banner was the error.",
    "N5 [Nit] look-judge: Forge's head tops for the 5 r2 pictures (check-table.md, boy / girl: 7.1 512/525, 7.2 520/535, 8.1 500/520, 8.3 520/535, 9.3 530/545) differ from this measure (7.1 498/589, 7.2 586/675, 8.1 471/565, 8.3 548/583, 9.3 556/651) by -29 to +66 px for the boy and +45 to +140 px for the girl. The judge model of that table read the picture without a fine ruler. Use the zoom crops of this job.",
    "N6 [Nit] look-judge: Adventure 8.1 staff crystal (info only, not in the rule): top at wide y 529 (front y 826.6), 10 px under the lowest point of the banner shape (816.4). It stands at the right end of the banner and shows beside the banner in the front PNG (round 3 look).",
    "N7 [Nit] look-judge: The measured front PNG equals the banner-free cut of the wide picture shifted by a constant (dx 1, dy 1) px; this 1 px is not added to the head tops (conservative). The banner bottom in the front PNG (lowest row that differs from the banner-free rebuild) is row 815 or 816 for 9 of 11 books at T 15, and row 809 to 815 for all 11 at T 40. This confirms the kit value 816.4 within 1 px (Adventure 7.2 and 9.1 read 885 and 841 at T 15 because the art itself differs there).",
]
out["commands"] = [
    "git rev-parse HEAD; git log 194a9eb4..HEAD; git diff --name-only 194a9eb4 HEAD -- assets dashboard/lib content (empty)",
    "python3 -I head-clearance-frame.py (opaque row runs of assets/cover-kit/front-frame.png: banner run 338..1374)",
    "python3 -I head-clearance-transform.py (compose.ts cut and scale, the banner-free rebuild of 11 fronts, best shift (1,1), mean difference 1.7 to 2.4 against 6.4 to 9.7 at shift 0)",
    "python3 -I head-clearance-grid.py (2x grid crops of the head zone of the 11 wide pictures)",
    "python3 -I head-clearance-zoom.py head-clearance-194a9eb4.json (4x crops with a 5 px ruler for each hero)",
    "python3 -I head-clearance-fox.py head-clearance-194a9eb4.json (2x grid crops of the fox zone)",
    "python3 -I head-clearance-crosscheck.py head-clearance-194a9eb4.json (banner bottom in the front PNG; side by side crops of Quest 5, Adventure 8.1, 9.3, 7.2)",
    "python3 -I head-clearance-build.py (writes this JSON)",
    "python3 -I head-clearance-check.py head-clearance-194a9eb4.json (exit 1)",
]
out["evidence"] = [
    "crops of each hero: /home/daniebo/.cache/covers-heads/zoom/<Book>-<hero>.png and sheet-<Book>.png (4x, ruler every 5 wide px, measured line in blue, banner bottom red, banner bottom + 40 px green)",
    "grids: /home/daniebo/.cache/covers-heads/grid/<Book>.png (2x, ruler every 10 wide px); fox: /home/daniebo/.cache/covers-heads/fox/fox-sheet-<n>-marked.png",
    "cross-check on the real front PNG: /home/daniebo/.cache/covers-heads/cross/<Book>.png (left the PNG with the banner, right the banner-free rebuild; the blue line touches the hair top on the right side)",
    "Quest 5 boy: head top front y 634.4, banner bottom 816.4: 182 px (26 mm) of the head are under the banner; in /home/daniebo/.cache/covers-heads/cross/Quest-5.png the eyes sit at the banner edge",
]
out["changed_files"] = [f"measure/runs/book_covers_20261007/{n}" for n in (
    f"head-clearance-{SHORT}.json", "head-clearance-check.py", "head-clearance-build.py", "head-clearance-frame.py",
    "head-clearance-transform.py", "head-clearance-grid.py", "head-clearance-zoom.py", "head-clearance-fox.py",
    "head-clearance-crosscheck.py", f"head-clearance-{SHORT}.log")]
out["schema_version"] = 1
out["status"] = "fail"
out["measurement"] = "final"
out["retry_recommendation"] = "escalate_human"
out["confidence"] = "high"
out["route"] = "claude-agent/sonnet#xhigh"
out["ratings"] = [
    {"axis": "correctness", "score": 2, "evidence": "9 of 11 fronts miss the 40 front px rule and 8 have a head top under the banner (Quest 5 boy margin -182.0 px in head-clearance-194a9eb4.json); only Adventure 7.2 and 9.3 pass."},
    {"axis": "test_meaning", "score": 1, "evidence": "No test or Forge check measured the head top against the banner bottom: the Forge table used 512 for the banner (the kit value is 522.45) and read the head tops by a judge model."},
    {"axis": "scope_discipline", "score": 5, "evidence": "git diff --name-only 194a9eb4 HEAD for assets, dashboard/lib, content is empty; this job changed no repo file outside measure/runs."},
    {"axis": "evidence_quality", "score": 5, "evidence": "Every head top has a 4x crop with a 5 px ruler; head-clearance-check.py recomputes all margins and exits 1."},
]
with open(f"{RUNS}/head-clearance-{SHORT}.json", "w") as f:
    json.dump(out, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("wrote", len(books), "books;", len(failing), "failing:", failing)
for b in books:
    print(f"  {b['book']:14s} margin {b['margin']:7.1f} {b['verdict']} drop wide {b['needed_drop_wide_px']:6.1f}; fox after drop {b['fox_head_top_after_drop_wide_px']} (card top {round(CARD_TOP_WIDE, 1)})")
