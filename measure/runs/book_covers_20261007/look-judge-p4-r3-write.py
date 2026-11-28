"""Look judge p4 re-check (r3) helper: writes look-judge-p4-r3-9113476e.json.

The hashes come from /home/daniebo/.cache/covers-look-p4/shas-r3.json (look-judge-p4-r3-prep.py) and
from the helper scripts of this folder. The verdict text is in this file.

Run with: python3 -I look-judge-p4-r3-write.py
Writes only measure/runs/book_covers_20261007/look-judge-p4-r3-9113476e.json.
"""
import hashlib
import json

RUNS = "/home/daniebo/Desktop/Workbooks/measure/runs/book_covers_20261007"
SHAS = json.load(open("/home/daniebo/.cache/covers-look-p4/shas-r3.json"))
HEAD = "9113476e82d5bc3835a0e7b954f4d42beda54c1f"


def sha(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


ORDER = [
    ("Quest 5", "Quest-5"), ("Quest 6.1", "Quest-6.1"), ("Quest 6.2", "Quest-6.2"),
    ("Adventure 7.1", "Adventure-7.1"), ("Adventure 7.2", "Adventure-7.2"), ("Adventure 8.1", "Adventure-8.1"),
    ("Adventure 8.2", "Adventure-8.2"), ("Adventure 8.3", "Adventure-8.3"), ("Adventure 9.1", "Adventure-9.1"),
    ("Adventure 9.2", "Adventure-9.2"), ("Adventure 9.3", "Adventure-9.3"),
]
NEW5 = {"Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.3", "Adventure-9.3"}

files = {k: {} for k in ("front_png", "back_png", "print_pdf", "wide_png_assets")}
state = {}
for name, key in ORDER:
    s = SHAS[key]
    files["front_png"][key] = s["front"]
    files["back_png"][key] = s["back"]
    files["print_pdf"][key] = s["print"]
    files["wide_png_assets"][key] = s["wide"]
    state[key] = {
        "front_eq_assets": s["front_eq_assets"], "back_eq_assets": s["back_eq_assets"],
        "print_eq_print_ready": s["print_eq_print_ready"],
        "changed_vs_previous_run": s["front_changed_vs_prev"] or s["back_changed_vs_prev"] or s["print_changed_vs_prev"],
    }
    if key in NEW5:
        state[key]["wide_eq_forge_r2_result"] = s["wide_eq_forge_r2"]

per_book = [
    {
        "book": "Adventure 7.1", "front": "pass", "back": "pass", "print": "pass", "verdict": "pass",
        "notes": "Faces clear. The boy's hair tuft keeps a gap of about 10 px of 2000 (1.4 mm) under the banner. "
                 "Mountain valley with river, capes, rope and carabiners on the back cliff: fits the mountain pass row. "
                 "Same boy, girl, and fox. Title right gap 16.2 CSS px, left 29.6. Back text, A2 badge, logos, QR, contact lines whole. "
                 "Notes: M1 the girl carries the staff with the crystal end down (empty gold cap up). Closed-mouth smiles, calm pose. "
                 "The fox is whole above the title band.",
    },
    {
        "book": "Adventure 7.2", "front": "pass", "back": "pass", "print": "pass", "verdict": "pass",
        "notes": "Both faces clear (boy's hair top about 120 px of 2000 under the banner edge). Staff crystal raised and visible. "
                 "Rope sky bridge over a canyon with waterfalls: fits the sky bridge row. Notes: N1 no glider in the picture (the row names gliders). "
                 "The back shows tarps on the bridge. The banner hides most of the fox (ears and tail show). Title right gap 16.2 CSS px.",
    },
    {
        "book": "Adventure 8.1", "front": "pass", "back": "pass", "print": "pass", "verdict": "pass",
        "notes": "Both faces clear. The boy's hair top touches the banner border and tucks under it by about 5 px of 2000 (0.7 mm); the forehead and eyes are clear (N2). "
                 "The staff crystal is large, bright, and fully visible. The sword has a blue glow. Crystal cave with mushrooms, opening to a valley: fits the row. "
                 "Open-mouth smiles, as on Quest 4. The fox is whole. Title right gap 16.2 CSS px. PDF front: the glow of the crystal is a little duller (R +7.3).",
    },
    {
        "book": "Adventure 8.3", "front": "pass", "back": "pass", "print": "pass", "verdict": "pass",
        "notes": "Both faces clear (boy's hair top about 55 px of 2000 under the banner edge). Library ruins with shelves, floating pages, glowing circles, glyph pillars: fits the row. "
                 "Notes: N3 a few rune marks on the pages look like single Latin letters (E, P, A); no words. The back panel hairline crease crosses a bullet line (template item). "
                 "The banner hides the lower part of the fox. Title right gap 17.8 CSS px.",
    },
    {
        "book": "Adventure 9.3", "front": "pass", "back": "pass", "print": "pass", "verdict": "pass",
        "notes": "Both faces clear (boy's hair top about 70 px of 2000 under the banner edge). River at dusk on the front; the tent, lantern, and campfire sit on the back, mostly behind and below the panel. "
                 "The monster shadow is a small dragon silhouette and a flying shape in the sky. The scene is calm. Notes: M1 the girl's staff points down with the crystal at the low end; "
                 "N4 one dragon is half behind the PA logo book and a dark shape in the right bush is hard to read. The girl stands right of the boy, as on the other books. Title right gap 17.8 CSS px.",
    },
]

blocking = []
nonblocking = [
    "M1 [Major] look-judge: Adventure 7.1 and 9.3 front: the girl carries the crystal staff with the crystal end down (the gold claw and blue crystal sit at her hand near the ground; the other end shows an empty gold cap on 7.1). In the Quest 4 reference and in the other 9 books the crystal is up. The crystal is visible, so the PM rule (staff crystal visible) holds. It looks reversed to a viewer who knows the cast. Optional Forge fix (needs a fourth reference): staff held upright, crystal at the top, below y 580 of 1280.",
    "N2 [Nit] look-judge: Adventure 8.1 front: the boy's hair top touches the banner border and tucks under it by about 5 px of 2000 (0.7 mm). The face is clear. Same class as N2 of look-judge-p4-073a72ab on Quest 5, Adventure 8.2, 9.1, 9.2, which are final.",
    "N3 [Nit] look-judge: Adventure 8.3 (front and back): rune marks on two floating pages look like single Latin letters (E, P, A). They are isolated and not words. Forge saw them as runes in check-table.md. A printer may not flag them.",
    "N4 [Nit] look-judge: Adventure 9.3 front: one dragon silhouette is half behind the PA logo book, and a dark glossy shape in the bush at the right (about x 1090 to 1180, y 790 to 900 of the front) is hard to read. Both are small. The plan row asks for a monster shadow, and the small flying shape is visible.",
    "N5 [Nit] look-judge: Adventure 7.2 front and back: the picture has no glider. The row names wind, ropes, gliders. Ropes and the sky bridge show. The first picture had gliders.",
    "N6 [Nit] look-judge: pose and expression differ inside the series. Adventure 7.1, 7.2, 9.3 stand calm with closed-mouth smiles; Quest 4, Quest 5 to 6.2, Adventure 8.1, 8.2, 9.1, 9.2 walk or smile open. The faces, hair, and clothes are the same. A fourth reference with an open smile and a walking pose would close the gap.",
    "N7 [Nit] look-judge: the banner hides most of the fox on Adventure 7.2, 8.3, 9.3 (ears and tail show). Same class as N3 of look-judge-p4-073a72ab.",
    "N8 [Nit] look-judge: Forge marked all 5 pictures FAIL on its strict head-top window (y 560 to 575 of 1280). The banner ends at y 512, and the faces are clear of it on all 5 (see the head gaps in per_book). The window is stricter than the cover needs. This role judges the covers, as the PM decided.",
    "N9 [Nit] look-judge: CMYK shift of the 5 new PDFs (poppler, 80 dpi): fronts R +3.0 to +8.0, G -1.5 to -3.0, B -2.8 to +1.0; backs G -4.1 to -6.0, B -4.8 to -6.1. Largest on the Adventure 9.3 front (R +8.0) and the Adventure 8.1 front (R +7.3, crystal glow duller). Same class as N6 of look-judge-p4-073a72ab. Acceptable; Daniel can check the printer proof.",
    "N10 [Nit] look-judge: template items carried from look-judge-p2-p3 and look-judge-p4-073a72ab, unchanged: the panel hairline crease (visible near a bullet line on the Adventure 8.3 back), a number split from its noun at a line end on the 7.1 back, the badge ring 1.7 mm from the top trim, the font name LeagueSpartanThin-Bold, and the QR target not decoded (no decoder installed).",
]

result = {
    "schema_version": 1,
    "role": "ux-browser look judge",
    "track": "book_covers_20261007",
    "phase": "Phase 4 re-check (r3): the 5 Adventure covers rebuilt from the Forge r2 pictures (commit bcb576cf), and series consistency of the 11",
    "audited_head_sha": HEAD,
    "base_runs": [
        "measure/runs/book_covers_20261007/look-judge-p4-073a72ab.json (round 1)",
        "measure/runs/book_covers_20261007/look-judge-p4-r2-3d97143e.json (round 2)",
    ],
    "head_note": "HEAD was 9113476e for the whole run; git log 9113476e..HEAD is empty. The files audited are the handoff copies; they equal assets/ (front, back) and ~/Desktop/print-ready/ (print) by sha256 for all 11 books.",
    "route": "claude-agent/sonnet#xhigh",
    "run_id": "6160 (same session as rounds 1 and 2; the brief gave no new run id)",
    "mode": "report-only look judge; no commit; plan.md not edited; no Thai printed",
    "criteria_source": "PM decision 18:40 (judge the real covers): faces and heads clear of the banner, title clear of the stars, series consistency, no seam, back text and badge, print PDF against PNG",
    "manifest": {
        "path": "/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28/MANIFEST.txt",
        "sha256": "3f57fbafeea0be57209a067e5fd197a7920f1c3569ac90304e8c0ec4a2f62b82",
        "check": "sha256sum -c MANIFEST.txt: 34 of 34 files OK, 0 failed (checked at the start and at the end of the run)",
    },
    "overall_verdict": "pass for the 5 rebuilt books; series consistency pass with notes",
    "summary": "All 5 rebuilt fronts show both faces clear of the title banner, the staff crystal visible, the title clear of the stars, and the back covers whole. "
               "Each print PDF matches its PNG pair. No seam on any of the 11. The 11 books read as one series: same boy, girl, and fox, same painted style. "
               "No blocker. One Major note (the staff crystal end points down on 7.1 and 9.3) and 9 Nit notes. No new Forge round is needed for release; the notes list optional fixes.",
    "files": {
        **files,
        "contact_sheet": {
            "path": "/home/daniebo/.cache/covers-look-p4/r3-contact-all11.png",
            "sha256": sha("/home/daniebo/.cache/covers-look-p4/r3-contact-all11.png"),
            "note": "3300 x 862 px, 11 columns in the order Quest 5, 6.1, 6.2, Adventure 7.1 to 9.3, front row above back row, 22 PNGs",
        },
        "forge_r2_results": "wide pictures assets/PA-Adventure-<7.1|7.2|8.1|8.3|9.3>-wide.png equal ~/Desktop/handoff/levels-5-9-cover-art-rerender-2026-11-28/results/cover-wide-adventure-<n>-r2-1920x1280.png by sha256 (5 of 5)",
        "scripts": {n: sha(f"{RUNS}/{n}") for n in (
            "look-judge-p4-r3-prep.py", "look-judge-p4-r3-crops.py", "look-judge-p4-r3-series.py",
            "look-judge-p4-r3-pdfcmp.py", "look-judge-p4-r3-zoom.py", "look-judge-p4-r3-write.py")},
    },
    "state_of_the_11": state,
    "per_book": per_book,
    "carried_final_from_earlier_rounds": [
        {"book": b, "verdict": "pass", "note": "files unchanged since round 1 or 2 (sha256 equal); not re-judged in detail, seen again in the contact sheet and the seam check"}
        for b in ("Quest 5", "Quest 6.1", "Quest 6.2", "Adventure 8.2", "Adventure 9.1", "Adventure 9.2")
    ],
    "criteria_results": {
        "1_faces_and_heads_clear_of_banner_and_crystal_visible": "pass for the 5. Face zone crops of the 5 fronts at 1:1 and at 2x. Gap between the boy's hair top and the banner edge, in px of 2000: 7.1 about 10, 7.2 about 120, 8.1 touches (tucked about 5), 8.3 about 55, 9.3 about 70. The girl's head is clear on all 5. Staff crystal visible on all 5: raised on 7.2, 8.1, 8.3; carried low on 7.1 and 9.3 (M1).",
        "2_title_readable_and_clear_of_stars": "pass for the 5. Title ink gap to the banner stars on the front PNG (px of 1474, CSS px in brackets): 7.1 left 55 (29.6) right 30 (16.2); 7.2 55 (29.6) / 30 (16.2); 8.1 55 (29.6) / 30 (16.2); 8.3 55 (29.6) / 33 (17.8); 9.3 55 (29.6) / 33 (17.8). The floor of commit 9ce1fc79 is 15.7 CSS px. Ink width is 881 to 886 px on all 8 Adventure titles, so the titles agree. White, whole, centered within +3.5 px.",
        "3_heroes_and_style_consistent": "pass with notes. Same boy (brown spiky hair, green hooded tunic with gold clasp), same girl (black ponytail with pink tie, red jacket with white hood, blue skirt), same fox (cream and gold, red bandana) on all 11 and on Quest 4. Same painted cel-shaded look. Notes M1 and N6. No extra face, no deformed hand or face seen on the 5.",
        "4_no_divider_and_scene_fits_plan_row": "pass. Seam: a 340 px band across the join of each flat of the 5 reads as one painting; the column difference at the join is 1.55 to 2.14 times the neighbor difference (all 11: 1.46 to 2.55, the same range as round 1; no line). Scenes: 7.1 mountain pass, 7.2 sky bridge (no glider, N5), 8.1 crystal cave, 8.3 library ruins, 9.3 night camp on the back with the dragon silhouette in the sky (N4).",
        "5_back_text_thai_badge_logos_qr_contact": "pass for the 5. Both text blocks inside the panel, Thai marks and vowels correct, no tofu, Latin text legible over the new art, bold words (because, but) correct on 8.1. A2 badge, RA logo, step graphic, QR, wooden sign, 099-005-8038, and TikTok whole. Level bar LV 7, 7, 8, 8, 9.",
        "6_print_pdf_matches_png": "pass for the 5, see print_pdf_checks.",
        "7_other_defects": "none new: no watermark or logo in the pictures; the glyph marks are scene motifs (N3).",
    },
    "series_consistency_of_the_11": {
        "verdict": "pass with notes",
        "evidence": "contact sheet /home/daniebo/.cache/covers-look-p4/r3-contact-all11.png (22 PNGs); hero strip of Quest 4 and the 11 fronts at one scale /home/daniebo/.cache/covers-look-p4/r3/series-hero-strip.png; old against new pairs /home/daniebo/.cache/covers-look-p4/r3/old-vs-new-new5.png",
        "same": "cast (faces, hair, clothes colors, fox), painted style, level bar, PA logo, title banner with stars, back layout, badge, QR, sign. A1 on levels 5 and 6, A2 on levels 7 to 9. The 11 titles have the same width in the Adventure series.",
        "differs_but_acceptable": "The background of each book differs by design (river, ruins, forest shrine, mountain, canyon, cave, library, desert, jungle, dusk river). Palettes: cave and dusk are darker than the sunlit books.",
        "notes": "N6 (pose and expression on 7.1, 7.2, 9.3) and M1 (staff crystal end down on 7.1, 9.3). Hero size and head height: the heads of the 5 new books sit at about 40 to 47 percent of the page height, like Quest 4 (about 41 percent). The 5 new books show more body and less foreground than the walking poses of Quest 5 to 6.2.",
        "if_a_forge_round_is_wanted": "Use the approved first picture of the book as a fourth reference. Keep the new heroes' size and place. Fix: crystal staff held upright with the crystal at the top (7.1, 9.3); open smile and a walking pose as on Quest 4 (7.1, 7.2, 9.3); boy's hair top below the banner edge (8.1); a glider in the sky (7.2); the dragon away from the logo zone and the bush shape removed or clarified (9.3). None of this blocks release."
    },
    "print_pdf_checks": {
        "command": "one heavy-run: pdfinfo, pdffonts, pdfimages -list, pdftoppm -r 80 -png for the 5 PDFs; exit 0, 10 page images in /home/daniebo/.cache/covers-look-p4/pdf-r3/",
        "facts": "all 5: 2 pages (page 1 front, page 2 back), 594.96 x 808.08 pt, PDF/X-1a:2001, Ghostscript 10.06.0, created 2026-11-28 18:32 to 18:33 (+07), one CMYK JPEG 2480 x 3366 at 300 ppi per page, LeagueSpartanThin-Bold and NotoSansThai-Regular embedded (CID TrueType), no Type 3 font",
        "match_with_png": "All 10 pages show the same elements as their PNG: level bar, PA logo, banner, title, heroes, fox, RA logo, steps, badge, panel text with the same line breaks, sign, QR. Blurred (radius 5) 12 x 16 block comparison, mean: fronts 6.52 to 7.10, backs 7.45 to 7.91 (round 1 values for the same books were 7.16 to 7.79 and 7.33 to 7.89). The worst blocks are the same template blocks as in rounds 1 and 2 (front block (8,4) 18.9 banner blue, back block (1,2) about 21.5 RA logo cyan); on the 8.1 front the worst block is (9,7) 19.6, the glowing crystal.",
        "cmyk_shift": "mean RGB shift of the 80 dpi poppler render minus the PNG: 7.1 front [+3.0, -3.0, -2.8] back [-1.6, -6.0, -6.1]; 7.2 front [+4.1, -2.9, -1.7] back [-0.4, -6.0, -6.1]; 8.1 front [+7.3, -2.0, -1.3] back [+3.4, -4.1, -5.1]; 8.3 front [+3.7, -3.0, -0.5] back [-0.8, -5.7, -5.3]; 9.3 front [+8.0, -1.5, +1.0] back [+0.1, -5.8, -4.8]. Same class as round 1; acceptable (N9).",
    },
    "blocking_findings": blocking,
    "nonblocking_findings": nonblocking,
    "commands": [
        "git rev-parse HEAD; git log 9113476e..HEAD; git diff --name-only 3d97143e HEAD; git show --stat bcb576cf",
        "sha256sum -c MANIFEST.txt (handoff folder): 34 of 34 OK, twice",
        "heavy-run.sh: pdfinfo, pdffonts, pdfimages -list, pdftoppm -r 80 (5 PDFs, exit 0)",
        "python3 -I look-judge-p4-r3-prep.py (sha256 of 11 books against earlier runs and the Forge r2 results, flats, the contact sheet of 22 PNGs)",
        "python3 -I look-judge-p4-r3-crops.py (face zone, hero crops, title band, back text crops, seam column difference for all 11, old against new pairs)",
        "python3 -I look-judge-p4-r3-series.py (hero strip of Quest 4 and the 11 fronts, the 9.3 dark shapes zoom)",
        "python3 -I look-judge-p4-r3-pdfcmp.py (5 PDF pages against PNG, title gap to the stars)",
        "python3 -I look-judge-p4-r3-zoom.py and inline python3 -I with PIL (head top against banner at 2x, staff crystal zones, glyph marks of 8.3)",
    ],
    "evidence": [
        "git log 9113476e..HEAD is empty; bcb576cf changed only the 15 Adventure files in assets/ (5 wide, 5 front, 5 back)",
        "front, back, and print sha256 of the 6 unchanged books equal the earlier runs (Quest 5, 6.1, 6.2, Adventure 8.2, 9.1, 9.2)",
        "face zone crops /home/daniebo/.cache/covers-look-p4/r3/faces-new5.png, headtops-new5.png, headtop-zoom-71-81.png",
        "staff crystal crops /home/daniebo/.cache/covers-look-p4/r3/staff-zoom2.png, staff-zoom3.png",
        "seam views /home/daniebo/.cache/covers-look-p4/r3/seam-new5.png and flat3/<Book>.png",
        "PDF page against PNG side by side /home/daniebo/.cache/covers-look-p4/r3/sbs-<Book>-p1.png and -p2.png",
    ],
    "evidence_dir": "/home/daniebo/.cache/covers-look-p4/ (r3/, flat3/, wide3/, pdf-r3/, r3-contact-all11.png)",
    "changed_files": [
        f"measure/runs/book_covers_20261007/{n}" for n in (
            "look-judge-p4-r3-9113476e.json", "look-judge-p4-r3-9113476e.log", "look-judge-p4-r3-prep.py",
            "look-judge-p4-r3-crops.py", "look-judge-p4-r3-series.py", "look-judge-p4-r3-pdfcmp.py",
            "look-judge-p4-r3-zoom.py", "look-judge-p4-r3-write.py")
    ],
    "test_strategy_violations": [],
    "live_contract_violations": [],
    "prod_wiring_violations": [],
    "route_parity_violations": [],
    "commit": "none; this role cannot commit. The orchestrator commits the artifacts.",
    "confidence": "high",
    "retry_recommendation": "none",
    "status": "pass",
    "ratings": [
        {"axis": "correctness", "score": 4, "evidence": "Faces clear of the banner on 5 of 5 fronts (assets/PA-Adventure-8.1-Front Cover.png tucks the hair top by about 5 px) and the staff crystal end points down on 7.1 and 9.3 (M1)."},
        {"axis": "test_meaning", "score": 3, "evidence": "This role ran no repo tests; Forge's placement check (check-table.md) failed all 5 on a 560 to 575 window stricter than the banner (ends y 512), and no test covers hero and banner overlap on the built front."},
        {"axis": "scope_discipline", "score": 5, "evidence": "git show --stat bcb576cf lists only the 15 Adventure PNGs in assets/; the 6 other books keep the same sha256."},
        {"axis": "evidence_quality", "score": 5, "evidence": "sha256sum -c MANIFEST.txt 34 of 34 OK; one heavy-run pdfinfo, pdffonts, pdfimages, pdftoppm exit 0; the seam difference and the title gap measured for all 11 or all 5."},
    ],
}

with open(f"{RUNS}/look-judge-p4-r3-9113476e.json", "w") as f:
    json.dump(result, f, indent=2, ensure_ascii=False)
    f.write("\n")
print("ok", len(result["nonblocking_findings"]), "nonblocking,", len(result["blocking_findings"]), "blocking")
