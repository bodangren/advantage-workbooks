"""Head clearance re-measure (r5): writes head-clearance-<short head>.json from the measured readings.

Same schema as head-clearance-194a9eb4.json (r4), so head-clearance-check.py reads it. Added for r5: for the fox
the chin (head bottom) and the paws bottom, and the room to the title card; `look` notes; the Green and Forge
numbers for comparison.

The readings are READ from the pixels of the NEW wide pictures (assets/PA-<Book>-wide.png) on 4x crops with a 5 px
ruler (head-clearance-r5-zoom.py; the crops are in /home/daniebo/.cache/covers-heads-r5/zoom/). They are not
computed from the Forge manifest. The manifest placement is used only as a cross-check column.
Each head top is the topmost point of the head INCLUDING hair, cowlick, hat, or ear (fox: the ear tip).
The fox chin is the lowest point of the cream head fur (not the bandana). The paws bottom is the lowest paw pixel.

Transform and banner (head-clearance-transform.py of round 4; compose.ts and the kit frame are unchanged):
  front_y = wide_y x SY ; front_x = (wide_x - 960) x SX ; banner_bottom_front = 1374 x 2000 / 3366.

Run with: python3 -I head-clearance-r5-build.py
Reads assets/ (read only). Writes only measure/runs/book_covers_20261007/head-clearance-<short head>.json.
"""
import hashlib
import json

from PIL import Image

RUNS = "/home/daniebo/Desktop/Workbooks/measure/runs/book_covers_20261007"
REPO = "/home/daniebo/Desktop/Workbooks"
HEAD = "a7c7ba2fcddbbbfe71533fca1240c474be076d3d"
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
FOX_CHIN_MAX = 1045
CROPS = "/home/daniebo/.cache/covers-heads-r5/zoom"

# book -> hero -> (x0_wide, x1_wide, top_x_wide, head_top_wide, part)
M = {
    "Quest-5": {"boy": (1065, 1250, 1202, 571, "cowlick tuft"), "girl": (1232, 1398, 1282, 649, "ponytail top")},
    "Quest-6.1": {"boy": (1142, 1332, 1270, 571, "cowlick tuft"), "girl": (1385, 1560, 1440, 657, "hair crown")},
    "Quest-6.2": {"boy": (1220, 1397, 1295, 569, "cowlick tuft"), "girl": (1417, 1590, 1480, 645, "hair strand on the crown")},
    "Adventure-7.1": {"boy": (1160, 1350, 1257, 568, "cowlick tuft"), "girl": (1372, 1552, 1450, 650, "hair crown")},
    "Adventure-7.2": {"boy": (1295, 1452, 1385, 586, "cowlick tuft"), "girl": (1500, 1760, 1600, 675, "hair crown")},
    "Adventure-8.1": {"boy": (1160, 1350, 1260, 568, "cowlick tuft"), "girl": (1390, 1550, 1440, 659, "hair crown")},
    "Adventure-8.2": {"boy": (1165, 1360, 1262, 570, "cowlick tuft"), "girl": (1415, 1585, 1490, 656, "hair crown")},
    "Adventure-8.3": {"boy": (1290, 1482, 1385, 560, "cowlick tuft"), "girl": (1525, 1735, 1600, 591, "hair crown")},
    "Adventure-9.1": {"boy": (1202, 1367, 1295, 570, "hat top"), "girl": (1415, 1590, 1500, 649, "hair crown")},
    "Adventure-9.2": {"boy": (1205, 1390, 1345, 568, "cowlick tuft"), "girl": (1407, 1595, 1480, 630, "hair crown")},
    "Adventure-9.3": {"boy": (1285, 1470, 1372, 556, "cowlick tuft"), "girl": (1470, 1750, 1540, 652, "hair crown")},
}
# fox: book -> (x0, x1, ear_x, ear_top, chin_x, chin, paws_x, paws_bottom)
FOX = {
    "Quest-5": (1480, 1650, 1570, 916, 1560, 1028, 1500, 1121),
    "Quest-6.1": (1480, 1640, 1543, 909, 1535, 1059, 1535, 1233),
    "Quest-6.2": (1520, 1700, 1591, 908, 1590, 1050, 1585, 1173),
    "Adventure-7.1": (1500, 1690, 1575, 922, 1585, 1064, 1560, 1213),
    "Adventure-7.2": (1649, 1771, 1680, 967, 1690, 1090, 1690, 1216),
    "Adventure-8.1": (1500, 1690, 1582, 904, 1585, 1049, 1590, 1220),
    "Adventure-8.2": (1500, 1690, 1583, 912, 1580, 1060, 1590, 1228),
    "Adventure-8.3": (1560, 1760, 1673, 876, 1688, 1020, 1690, 1217),
    "Adventure-9.1": (1520, 1720, 1577, 912, 1580, 1054, 1600, 1203),
    "Adventure-9.2": (1480, 1680, 1589, 902, 1585, 1057, 1590, 1231),
    "Adventure-9.3": (1659, 1779, 1694, 959, 1700, 1095, 1700, 1226),
}
# cross-check: r4 head tops (wide px, the old pictures) and the manifest placement (Green and Forge numbers)
OLD_HEAD_TOP = {  # min of boy and girl in round 4
    "Quest-5": 406, "Quest-6.1": 433, "Quest-6.2": 446, "Adventure-7.1": 498, "Adventure-8.1": 471,
    "Adventure-8.2": 434, "Adventure-8.3": 548, "Adventure-9.1": 431, "Adventure-9.2": 488,
}
PLACED = {  # scale, y0 of the old picture in the new one (manifest.json oldPicturePlacedAt), fox move up (manifest)
    "Quest-5": (0.8142, 238, 9), "Quest-6.1": (0.8404, 204, 70), "Quest-6.2": (0.8533, 188, 27),
    "Adventure-7.1": (0.9104, 115, 23), "Adventure-8.1": (0.8797, 154, 69), "Adventure-8.2": (0.8416, 203, 61),
    "Adventure-8.3": (1.0, 21, 98), "Adventure-9.1": (0.8382, 207, 50), "Adventure-9.2": (0.8989, 129, 72),
}

frame = Image.open(f"{REPO}/assets/cover-kit/front-frame.png").convert("RGBA")
alpha = frame.getchannel("A").load()
BOTTOM = {}
for x in range(KIT_W):
    last = None
    for y in range(BANNER_KIT, 337, -1):
        if alpha[x, y] >= 1:
            last = y
            break
    BOTTOM[x] = last


def local_banner_bottom(x0w, x1w):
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
    x0, x1, ex, ear, cx, chin, px_, paws = FOX[key]
    fx = entry(key, "fox", x0, x1, ex, ear, "ear tip")
    fx.update({
        "chin_wide_px": chin, "chin_x_wide": cx, "chin_front_px": round(chin * SY, 1),
        "chin_margin_to_card_wide_px": round(CARD_TOP_WIDE - chin, 1),
        "chin_over_request_max_wide_px": round(chin - FOX_CHIN_MAX, 1),
        "chin_verdict_request_max_1045": "PASS" if chin <= FOX_CHIN_MAX else "FAIL",
        "paws_bottom_wide_px": paws, "paws_x_wide": px_,
        "chin_crop": f"{CROPS}/{key}-fox-chin.png", "paws_crop": f"{CROPS}/{key}-fox-paws.png",
    })
    hs.append(fx)
    mm = min(h["margin_front_px"] for h in hs)
    people = [h for h in hs if h["name"] != "fox"]
    worst = min(people, key=lambda h: h["margin_front_px"])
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
        "needed_drop_wide_px": round(max(0.0, MIN_MARGIN - mm) / SY, 1),
        "min_people_head_top_wide_px": min(h["head_top_wide_px"] for h in people),
    }
    if key in PLACED:
        sc, y0, up = PLACED[key]
        pred = round(OLD_HEAD_TOP[key] * sc + y0, 1)
        b["cross_check_manifest"] = {
            "r4_old_head_top_wide_px": OLD_HEAD_TOP[key], "manifest_scale": sc, "manifest_y0": y0,
            "predicted_head_top_wide_px": pred,
            "measured_min_head_top_wide_px": b["min_people_head_top_wide_px"],
            "measured_minus_predicted_px": round(b["min_people_head_top_wide_px"] - pred, 1),
            "note": "Green's arithmetic predicts 567.7 to 569.0; this column is a cross-check only, the verdict uses the measured value",
        }
    books.append(b)
    if mm < MIN_MARGIN:
        failing.append(book_name(key))

out = {
    "status": "fail",
    "schema_version": 1,
    "role": "ux-browser look judge (measuring job, round 5)",
    "track": "book_covers_20261007",
    "audited_head_sha": HEAD,
    "base_run": "measure/runs/book_covers_20261007/head-clearance-194a9eb4.json (r4: 9 of 11 failed)",
    "rule": "every head top at least 40 front px (1474 x 2000 PNG) below the banner bottom; margin = head_top_front_px - banner_bottom_front_px",
    "min_margin_px": MIN_MARGIN,
    "reading_error": "about 2 wide px (3 front px) per reading, read on 4x crops with a 5 px ruler",
    "banner": {
        "source": "assets/cover-kit/front-frame.png (2480 x 3366 RGBA, unchanged since round 4): the run of rows 338..1374",
        "banner_bottom_kit_px": BANNER_KIT,
        "banner_bottom_front_px": round(BANNER_FRONT, 1),
        "banner_bottom_wide_px": round(BANNER_FRONT / SY, 2),
        "title_card_top_kit_px": CARD_TOP_KIT,
        "title_card_top_front_px": round(CARD_TOP_FRONT, 1),
        "title_card_top_wide_px": round(CARD_TOP_WIDE, 1),
        "formula": "banner_bottom_front_px = kit_row x 2000 / 3366 = 1374 x 0.594177 = 816.4; wide px = front px / 1.56263 = 522.45; the rule in wide px: head top >= 548.1",
    },
    "transform": {
        "wide_to_front": "compose.ts cutWide + placeArt (unchanged): front crop wide x 960..1902, y 0..1279, cover scale 2.62990 to 2480 x 3366, PNG 1474 x 2000",
        "front_y": f"front_y = {SY:.5f} x wide_y",
        "front_x": f"front_x = {SX:.5f} x (wide_x - 960)",
    },
    "books": books,
    "failing_books": failing,
}

# ---- the look check (round 5): per book, on the real fronts and backs at full size -------------------------------------------------
EV = "/home/daniebo/.cache/covers-heads-r5/evidence"
LK = "/home/daniebo/.cache/covers-heads-r5/look"
MM = 210 / 1474
# band width in front px (right edge of the front; the same width on the left edge of the back) and the edge-energy ratio of the band
# against the painting next to it (head-clearance-r5-look.py: 1.0 = same detail, 0.1 = smeared)
BAND = {
    "Quest-5": (253, 0.09, 0.06), "Quest-6.1": (213, 0.13, 0.07), "Quest-6.2": (194, 0.10, 0.07), "Adventure-7.1": (108, 0.24, 0.22),
    "Adventure-8.1": (155, 0.13, 0.14), "Adventure-8.2": (211, 0.12, 0.13), "Adventure-9.1": (217, 0.13, 0.09), "Adventure-9.2": (125, 0.08, 0.13),
}
FOXSCAR = {
    "Quest-5": "black stair-step fringe around the fox neck, bag, and bandana (a mask edge); no flat blob",
    "Quest-6.1": "olive flat blob right of the head and under the chin, hard edge",
    "Quest-6.2": "lilac flat blob around the chin and right of the head, hard edge",
    "Adventure-7.1": "tan cut-out halo with a stair-step edge around the head, chin, and ear",
    "Adventure-8.1": "navy flat blob right of and under the head, blue halo around the fox",
    "Adventure-8.2": "dark green flat blob right of and under the head",
    "Adventure-8.3": "large dark green flat block right of and under the head (the largest of the 9)",
    "Adventure-9.1": "dark green flat blob under and right of the head, and a rectangular sand patch with a hard vertical and a hard horizontal edge left of the fox",
    "Adventure-9.2": "dark green flat blob right of and under the head",
}
look = {}
for b in books:
    key = b["book"]
    fx = next(h for h in b["heroes"] if h["name"] == "fox")
    chin = fx["chin_wide_px"]
    over = chin - FOX_CHIN_MAX
    defects = []
    if key in BAND:
        w, rr, rl = BAND[key]
        defects.append({
            "code": "D1", "what": "smeared outer band with a hard vertical edge",
            "front_right_band_px": w, "front_right_band_mm": round(w * MM, 1), "edge_energy_ratio_front": rr, "edge_energy_ratio_back_left": rl,
            "crops": [f"{EV}/{key}-frontband.png", f"{EV}/{key}-backband.png", f"{LK}/sideband-front-right.png", f"{LK}/sideband-back-left.png"],
        })
    if key in FOXSCAR:
        defects.append({"code": "D2", "what": "moved fox: " + FOXSCAR[key], "crops": [f"{EV}/{key}-fox.png"]})
    notes = []
    if key in FOXSCAR and over > 0:
        notes.append({"code": "D3", "severity": "Major note, not a verdict item", "what": f"fox chin y {chin} is {over} wide px under the request limit {FOX_CHIN_MAX}; the chin is {fx['chin_margin_to_card_wide_px']} wide px above the card top", "crops": [fx["chin_crop"]]})
    rebuilt = key in FOXSCAR
    look[key] = {
        "rebuilt_in_2258b475": rebuilt,
        "front": "FAIL" if defects else "PASS",
        "back": "FAIL (D1, left band)" if key in BAND else "PASS",
        "print": "matches the PNG pair (a PDF of a failing picture still carries its defects)" if rebuilt else "pass",
        "defects": defects,
        "notes": notes,
        "verdict": "FAIL" if defects else "PASS",
    }
    b["look"] = look[key]
    b["fox_check"] = {
        "chin_wide_px": chin, "ear_tip_wide_px": fx["head_top_wide_px"], "paws_bottom_wide_px": fx["paws_bottom_wide_px"],
        "card_top_wide_px": round(CARD_TOP_WIDE, 1), "chin_to_card_wide_px": fx["chin_margin_to_card_wide_px"],
        "request_max_wide_px": FOX_CHIN_MAX, "chin_over_request_wide_px": over,
        "scope": "rebuilt in 2258b475, in the Forge headroom request" if rebuilt else "unchanged since round 3, not in the Forge headroom request (the limit 1045 was not asked of this picture)",
        "chin_vs_request": "PASS" if chin <= FOX_CHIN_MAX else "FAIL",
        "chin_vs_card": "above the card" if chin < CARD_TOP_WIDE else "UNDER the card (the card hides the chin)",
        "paws_on_ground": "yes, the paws stand on the ground in the crop (no float); the flat patches sit at the neck, not at the ground",
        "paws_crop": fx["paws_crop"], "chin_crop": fx["chin_crop"],
    }

out["status"] = "fail"
out["measurement"] = "final"
out["look_verdicts"] = {k: v["verdict"] for k, v in look.items()}
out["feet_and_frame"] = {
    "method": "boots bottoms read on 1.5x ruler sheets of the wide pictures (/home/daniebo/.cache/covers-heads-r5/feet2/feet2-<n>.png), reading error about 5 wide px",
    "feet_wide_y_boy_girl": {k: v for k, v in {
        "Quest-5": (1137, 1118), "Quest-6.1": (1219, 1182), "Quest-6.2": (1155, 1155), "Adventure-7.1": (1218, 1212),
        "Adventure-7.2": (1207, 1210), "Adventure-8.1": (1219, 1209), "Adventure-8.2": (1229, 1192), "Adventure-8.3": (1212, 1188),
        "Adventure-9.1": (1200, 1163), "Adventure-9.2": (1199, 1206), "Adventure-9.3": (1205, 1219)}.items()},
    "result": "All feet are inside the picture: 51 to 162 wide px above the picture bottom (wide y 1280). No hero crosses the spine (the leftmost hero x is front 164) or the right trim (the rightmost is front 1313 of 1474; the fox on 9.3 ends at 1280). The title card (front y 1664 to 1913) hides the boots on all 11 books: 83 to 256 front px of the legs, as it did in the earlier rounds. On Quest 4 the boots end at the card top.",
    "evidence": "/home/daniebo/.cache/covers-heads-r5/feet2/feet2-0.png, feet2-1.png, feet2-2.png",
}
out["transparency"] = "The 9 Forge wide pictures are RGBA with alpha 255 to 255 (fully opaque). The 11 fronts and 11 backs are RGB without alpha. The 11 print pages are CMYK JPEG. No transparency reached a front, a back, or a PDF."
out["back_qr_region"] = "the largest mean difference between any two of the 11 backs is 0.31 of 255: one code image on all 11 backs; the target is not decoded (no decoder)"
out["manifest_check"] = {
    "handoff": "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28/MANIFEST.txt sha256 a83d78ccf907a0dd5b584974132e9a633966aa34c5fbdcda3350c4218a08ddaa (34 files, sha256sum -c: 0 failed)",
    "forge_headroom_wide_pictures": "assets/PA-<Book>-wide.png equal results/cover-wide-<Book>-r3-1920x1280.png for the 9 books (sha256, 9 of 9)",
}
out["blocking_findings"] = [
    "B1 [Blocker] look-judge: Quest 5, 6.1, 6.2 and Adventure 7.1, 8.1, 8.2, 9.1, 9.2 (8 books): D1. The zoom-out extension of the sides is a smeared band with a hard vertical edge at the outer edge of the front (right) and of the back (left). Width on the front 253, 213, 194, 108, 155, 211, 217, 125 px = 36, 30, 28, 15, 22, 30, 31, 18 mm. The edge energy of the band is 0.08 to 0.24 of the painting next to it (column profile of Quest 5, 20 px columns: 14.0, 5.0, 1.6, 0.9, so the detail is gone within 80 px). Crops: /home/daniebo/.cache/covers-heads-r5/look/sideband-front-right.png and sideband-back-left.png; per book /home/daniebo/.cache/covers-heads-r5/evidence/<Book>-frontband.png and -backband.png.",
    "B2 [Blocker] look-judge: all 9 rebuilt books (Quest 5, 6.1, 6.2, Adventure 7.1, 8.1, 8.2, 8.3, 9.1, 9.2): D2. The moved fox carries the scar of the move: Quest 6.1 olive blob, Quest 6.2 lilac blob, Adventure 7.1 tan halo, Adventure 8.1 navy blob, Adventure 8.2 / 9.2 dark green blob, Adventure 8.3 large dark green block, Adventure 9.1 dark green blob plus a rectangular sand patch with hard edges, Quest 5 black stair-step fringe. Crops: /home/daniebo/.cache/covers-heads-r5/look/foxfront-0.png to foxfront-2.png; per book /home/daniebo/.cache/covers-heads-r5/evidence/<Book>-fox.png.",
]
out["nonblocking_findings"] = [
    "M1 [Major] look-judge: Fox chin against the request limit (D3). On Quest 6.1, 6.2 and Adventure 7.1, 8.1, 8.2, 9.1, 9.2 (7 books) the fox chin is 14, 5, 19, 4, 15, 9, 12 wide px under the request limit y 1045 (chin y 1059, 1050, 1064, 1049, 1060, 1054, 1057). The chin is above the card top (y 1065.1) on all 7: by 6.1, 15.1, 1.1, 16.1, 5.1, 11.1, 8.1 px. On Adventure 7.1 and 8.2 the chin nearly touches the card. Quest 5 (1028) and Adventure 8.3 (1020) meet the limit. This is the fox request, not Daniel's head rule, so it does not decide the verdict.",
    "N1 [Nit] look-judge: Head numbers. All 11 books meet the 40 front px rule: the smallest margin is 52.4 (Adventure 9.3, unchanged), 58.7 (Adventure 8.3), and 71.2 to 99.3 on the others. Green's arithmetic (head top 567.7 to 569.0) holds for 8 of 9 books within 3.1 px; Adventure 8.3 differs by -9: the manifest says the old picture sits at y 21, the pixels show a shift of 10 (best dy 10, mean difference 0.48; at dy 21 it is 45.7), so the boy head top is y 560, not 569. The rule still passes (margin 58.7).",
    "N2 [Nit] look-judge: Fox chin on the two unchanged books Adventure 7.2 (chin y 1090) and 9.3 (chin y 1095): the card hides the chin by 25 and 30 wide px (39 and 47 front px). They were not in the request; the fox reads as peeking over the card; the crops are clean.",
    "N3 [Nit] look-judge: Boots. The title card hides 83 to 256 front px of the legs on all 11 books (the boots bottoms are wide y 1118 to 1229, the card top is 1065.1). On Quest 4 the boots end at the card top. The plan rule says feet one sixth above the bottom (wide y 1067). This is a series difference, not new in this round.",
    "N4 [Nit] look-judge: Top sky. Adventure 7.1 and 8.3 show a clean painted sky or ruins at the top. On Quest 5, 6.1, 6.2 and Adventure 8.1, 8.2, 9.1, 9.2 the top corners carry the same smear as the side bands (Quest 6.1 has a dark smear across the top right; Adventure 8.1 has dark navy corners). Crop: /home/daniebo/.cache/covers-heads-r5/look/top-front.png.",
    "N5 [Nit] look-judge: Series look. The 9 rebuilt books keep the same boy, girl, and fox (faces, hair, clothes colors) and the painted look of Quest 4; the heroes read about 0.9 times the Quest 4 visible height (head top to the card: Quest 4 about 850 front px, the new books 748 to 795). Same light on the heroes and the old scene. The outpainted sky of Adventure 7.1 matches the picture; no repeated texture was seen.",
    "N6 [Nit] look-judge: Back covers. Text, Thai marks, A1 or A2 badge, logos, QR, and contact lines are whole on all 11 (contact sheet /home/daniebo/.cache/covers-heads-r5/contact-r5-all11.png). The only back defect is the left band (B1). The back picture of the rebuilt books differs from the first picture (the left part of the wide picture changed), the scene still fits the plan row.",
    "N7 [Nit] look-judge: Print PDFs. All 11 are PDF/X-1a, 2 pages, CMYK 2480 x 3366 at 300 ppi, fonts embedded (one heavy-run, exit 0). Each page matches its PNG: blurred mean difference fronts 6.5 to 8.7, backs 7.4 to 8.7 (rounds 1 to 3: 6.5 to 8.7 and 7.2 to 8.9); the worst blocks are the template blocks (front (8,4), back (1,2)). CMYK shift as in earlier rounds. The QR target is not decoded (no decoder installed).",
]
out["forge_round_fix_list"] = {
    "reference": "Use the first approved picture of each book as a fourth reference. Keep the heroes at head top y 568 to 575 or lower (rule: 548.1), and the old scene.",
    "D1": "Paint the extended sky and sides in the picture style with real detail, no blur and no vignette. The painted width needed on each side after the zoom-out (the placed picture x in the manifest): Quest 5 178, 6.1 153, 6.2 141, Adventure 7.1 86, 8.1 115, 8.2 152, 9.1 155, 9.2 97 wide px; and the same sky height on top (placed y: 238, 204, 188, 115, 154, 203, 207, 129). The old picture must not show a seam. Alternative without side painting: the crop method of Adventure 8.3 (sky on top, crop at the bottom), which hides the boots further and moves the fox toward the card.",
    "D2": "Inpaint the scenery where the fox head left (water, stones, plants, sand) with the texture of the picture; no flat fill, no mask fringe. Adventure 9.1: remove the rectangular sand patch.",
    "D3": "Put the fox chin at wide y 1045 or higher (smaller y). Measured with the zoom crops: Quest 6.1 1059, Quest 6.2 1050, Adventure 7.1 1064, 8.1 1049, 8.2 1060, 9.1 1054, 9.2 1057.",
    "check": "Run python3 -I measure/runs/book_covers_20261007/head-clearance-check.py on a new measurement, and view the outer 374 px bands and the fox zone of each front at 1:1 before the PM approval.",
}
out["retry_recommendation"] = "escalate_human"
out["confidence"] = "high"
out["route"] = "claude-agent/sonnet#xhigh"
out["route_note"] = "Route deviation recorded: the covers carry Thai, so the PM Thai rule keeps the judge on Claude."
out["ratings"] = [
    {"axis": "correctness", "score": 2, "evidence": "Heads meet the 40 px rule on 11 of 11 (checker exit 0), but 9 of 11 fronts show a smeared band or a fox patch (assets/PA-Quest-6.1-Front Cover.png olive blob; Quest 5 band 253 px)."},
    {"axis": "test_meaning", "score": 2, "evidence": "The head check passes, but no check covers the side bands or the fox patch; Forge's own machine checks did not see them (manifest meanAbsDiffOldArea 0.36 to 1.36 measures only the old area)."},
    {"axis": "scope_discipline", "score": 5, "evidence": "git diff --name-only a7c7ba2f HEAD for assets, dashboard/lib, content is empty; this job changed only measure/runs and the cache folder."},
    {"axis": "evidence_quality", "score": 5, "evidence": "Every head top, chin, and paws bottom has a 4x ruler crop; head-clearance-check.py exit 0 over 33 hero rows; blur ratios measured on 11 books."},
]
with open(f"{RUNS}/head-clearance-{SHORT}.json", "w") as f:
    json.dump(out, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("wrote", len(books), "books;", len(failing), "failing:", failing)
for b in books:
    fx = next(h for h in b["heroes"] if h["name"] == "fox")
    boy = next(h for h in b["heroes"] if h["name"] == "boy")
    girl = next(h for h in b["heroes"] if h["name"] == "girl")
    print(f"  {b['book']:14s} boy {boy['head_top_wide_px']} girl {girl['head_top_wide_px']} min margin {b['margin']:6.1f} {b['verdict']} | fox ear {fx['head_top_wide_px']} chin {fx['chin_wide_px']} (to card {fx['chin_margin_to_card_wide_px']}) paws {fx['paws_bottom_wide_px']}")
