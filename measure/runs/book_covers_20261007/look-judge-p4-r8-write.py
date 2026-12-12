"""Look judge p4 r8 (run 10505): writes look-judge-p4-r8-c964535c.json (the final audit result).

Run with: python3 -I look-judge-p4-r8-write.py
Reads the handoff folder and assets/ for sha256 values; writes only the JSON next to this script.
"""
import hashlib
import json
import os

ROOT = "/home/daniebo/Desktop/Workbooks"
H = os.path.expanduser("~/Desktop/handoff/levels-5-9-covers-r8-2026-12-12")
OUT = f"{ROOT}/measure/runs/book_covers_20261007/look-judge-p4-r8-c964535c.json"
BOOKS = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2",
         "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]


def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


files = {
    "front_png": {b: sha(f"{H}/front/PA-{b}-Front Cover.png") for b in BOOKS},
    "print_pdf": {b: sha(f"{H}/print/Primary-Advantage-{b}-Cover_PDFX-1a.pdf") for b in BOOKS},
    "wide_png_assets": {b: sha(f"{ROOT}/assets/PA-{b}-wide.png") for b in BOOKS},
}

# head margins: my reading of the highest head part (front px of 2000) minus the strict banner bottom 593.6
heads = [
    ("Quest-5", "boy cowlick tuft tip", 633.0, 634.4, 40.0, "39.4 to 40.8", 41.9),
    ("Quest-6.1", "boy cowlick tuft", 677.0, 677.0, 83.4, "81.9 to 84.9", 85.2),
    ("Quest-6.2", "boy cowlick tuft", 696.8, 696.8, 103.2, "101.7 to 104.7", 105.0),
    ("Adventure-7.1", "boy hair tuft", 778.0, 778.2, 184.4, "183 to 186", 186.2),
    ("Adventure-7.2", "boy hair tuft", 916.0, 916.0, 322.4, "321 to 324", 324.2),
    ("Adventure-8.1", "boy hair tuft", 736.0, 736.0, 142.4, "141 to 144", 144.2),
    ("Adventure-8.2", "boy hair tuft", 678.0, 678.0, 84.4, "83 to 86", 86.2),
    ("Adventure-8.3", "boy hair tuft", 856.0, 856.3, 262.4, "261 to 264", 264.2),
    ("Adventure-9.1", "boy hat dome (goggles hat)", 672.4, 673.0, 79.0, "78 to 80", 80.7),
    ("Adventure-9.2", "boy hair tuft", 762.5, 762.6, 168.9, "167 to 170", 170.7),
    ("Adventure-9.3", "boy hair tuft", 869.0, 868.8, 275.4, "274 to 277", 277.2),
]
per_book = []
for b, part, top, top2, margin, rng, vis in heads:
    per_book.append({
        "book": b.replace("-", " "),
        "head_top_part": part,
        "head_top_front_px_read": [top, top2],
        "margin_front_px_strict": margin,
        "margin_range_front_px": rng,
        "margin_front_px_visible_banner_edge_591.8": vis,
        "green_margin": {"Quest-5": 40.8, "Quest-6.1": 83.0, "Quest-6.2": 103.3, "Adventure-7.1": 184.6, "Adventure-7.2": 322.1,
                         "Adventure-8.1": 142.4, "Adventure-8.2": 84.6, "Adventure-8.3": 262.7, "Adventure-9.1": 79.9,
                         "Adventure-9.2": 169.0, "Adventure-9.3": 275.2}[b],
        "head_rule_40": "pass" if margin >= 40.0 else "fail",
        "verdict": "pass",
    })

nonblocking = [
    "N1 [Major] Quest 5 head margin sits on the 40 px floor. My reading of the boy's cowlick tuft tip (x 468 to 470, front rows 633.0 at the 50% edge, 634.4 at the dark core) against the strict banner bottom 593.6 (alpha >= 1, kit row 999) gives 40.0 px, range 39.4 to 40.8 (error about 1.5 px); against the visible banner edge (alpha >= 128, row 591.8) it gives 41.9 px, range 41.2 to 43.0. Green: 40.8. The pass holds on the visible edge and cannot be called either way on the strict rule. 0.736 is the largest scale at three decimals that passes (Green: 0.737 gives 39.0); the other 10 books pass by 79 px or more. Any later change that lowers the banner by 1 px fails Quest 5 first.",
    "N2 [Major, print risk] Level bar edge on the trim, no bleed. The bar's outer edge is 0.25 mm from the top page edge (alpha 50% at kit row 3; dark outline at front rows 2 to 4 = 0.3 to 0.55 mm; silver rim highlight from row 5). The PDFs have MediaBox = BleedBox = TrimBox = 594.96 x 808.08 pt, so no bleed. A cut tolerance of 0.5 to 1 mm can shave the outline and part of the rim on some copies. The level text is not at risk: 'LV' and the number are 5.7 to 13.3 mm inside the top edge (white rows 40 to 93 of 2000, same on all 11), and the bar plate starts about 1.8 mm inside. Not counted as blocking: the level text is safe, the PM design puts the bar on the trim, and the whole series runs art to the edge with no bleed. The PM should confirm the printer's cut tolerance before the print order.",
    "N3 [Minor] The PA badge sits close under the level bar. At the centre column of Quest 5 the bar's lower rim ends at front row 137, the bar shadow fades by row 141, and the badge blue starts at row 143: a gap of about 5 px (0.7 mm). Levels 1 to 4: about 30 px (4 mm). No contact, but the badge looks hung from the bar. Same on all 11 (badge top row 144).",
    "N4 [Minor, evidence] Green's logo letter heights are too large. Measured on the frame and on the fronts: levels 1 to 4 PRIMARY cap height 12.4 mm and ADVANTAGE (D, V, N) 14.7 mm; levels 5 to 9 PRIMARY 9.1 mm (64 front px) and ADVANTAGE 10.8 mm (76 px). Green wrote 11.6 and 11.3 mm for the scaled logo and 15.7 and 15.4 mm for levels 1 to 4. The ratio 0.736 is exact (banner width 101.3 mm against 137.6 mm at alpha >= 128). The smallest letter is PRIMARY at 9.1 mm.",
    "N5 [Minor, scenery] On Adventure 7.2 the rope-bridge post and the flag run up into the lower right of the banner (the banner hides the post top); the heroes are 322 px below. On Adventure 9.3 one dark bush shape is hard to read. The foxes are partly behind the card on 7.2, 8.3, 9.3. All as in the pictures judged in rounds 1 to 3 (notes N4, N7 of r3).",
    "N6 [Nit, evidence] Green carried the head tops of the 9 books from head-clearance-194a9eb4.json and did not re-read them in r8. My crops confirm them within 1.5 px for all 11 (Quest 5 is 0.8 to 1.4 px lower on the strict reading, Adventure 9.1 is 0.9 px lower).",
    "N7 [Nit] Adventure 7.2 and 9.3 fronts: below the old banner area the art is identical to 4f81ded2; the lower strip (rows 1600 to 2000) differs on 4.7k px by at most 2 of 255 (card band re-composite). Card interior and title text: 0 differing px on all 11 against 4f81ded2.",
    "N8 [Nit] Print colour: the CMYK page renders are duller than the PNGs on all 11; Adventure 9.1 (desert) shifts most: G -7.0, B -6.2 (fronts), blurred mean 8.64 against 6.1 to 6.8 on the others. Acceptable, as in r3.",
    "N9 [Design note] Next to levels 1 to 4 the header is visibly tighter: logo area 0.54 of the full logo (101.6 x 64.6 mm against 138.1 x 87.8 mm), level bar 5.3 mm higher (on the trim edge, against 5.3 mm of sky above it on Quest 4), badge top 62 px (8.8 mm) higher. The 11 fronts agree with each other at the pixel level; the step is between level 4 and level 5. Judged acceptable as one series; Daniel or the PM should see Quest 4 and Quest 5 side by side once (quest4-vs-level5-9.png).",
]

result = {
    "schema_version": 1,
    "role": "ux-browser look judge",
    "track": "book_covers_20261007",
    "phase": "Phase 4 headroom r8: one logo scale 0.736 for the 11 level 5-9 fronts, pre-r5 art (plan line 260, parent task Head clearance)",
    "audited_head_sha": "c964535ca7a77b81645ab0131e854ed3787a73f7",
    "role_base_sha": "c964535ca7a77b81645ab0131e854ed3787a73f7",
    "phase_base_sha": "not given in the brief",
    "code_assets_commit": "97b49484cddb0a7fbc80ef1c84bfeb7cd61126c8",
    "head_note": "HEAD was c964535c at the start and at the end of the run (git log c964535c..HEAD is empty). assets/ and content/covers/ in the working tree equal c964535c (git status clean for those paths).",
    "route": "claude-agent/sonnet#xhigh",
    "run_id": "10505",
    "mode": "report-only look judge; no commit; plan.md not edited; no Thai printed; no spend",
    "contract_applicability": "not_applicable: the phase diff is print cover code, data and assets (dashboard/lib/covers/{compose,schema,template}.ts, dashboard/scripts/covers/make-cover.ts, content/covers/*.json, assets/*.png); it has no endpoint, route, error response, or UI flow. Path evidence: git diff --name-only 4f81ded2 c964535c.",
    "criteria_source": "brief of run 10505 (criteria 1 to 7 and the verdict rule); method and scripts of look-judge-p4-r3-9113476e and look-r6-analyze.py",
    "manifest": {
        "path": f"{H}/MANIFEST.txt",
        "sha256": sha(f"{H}/MANIFEST.txt"),
        "check": "sha256sum -c MANIFEST.txt: 32 of 32 files OK, 0 failed. The 11 handoff fronts equal assets/ and the git blobs at c964535c (11 of 11); the 9 handoff backs equal assets/.",
    },
    "overall_verdict": "pass with notes: head rule met on 11 (Quest 5 on the floor), no repair defect, logo readable, one series at 0.736; two Major notes (N1 Quest 5 on the floor, N2 level bar edge on the trim with no bleed)",
    "summary": "The 11 level 5 to 9 fronts carry one header (badge top row 144, level number rows 40 to 93, title rows and card the same on all 11). Every hero head clears the banner by at least 40 px by my reading (Quest 5 40.0 +/- 1.5 on the strict rule, 41.9 on the visible edge; Adventure 9.1 79.0; all others 83 or more). The 9 pictures are byte-equal to the pre-r5 pictures, so no mirror band, fox scar, matte fringe, sky line, or outpaint band exists; the mirror test gives ratios 0.58 to 0.87 (the failed r6 pictures gave 0.23 to 0.27). The logo is whole and sharp at 0.736 (PRIMARY letters 9.1 mm, ADVANTAGE 10.8 mm) and reads at arm's length. The level text is 5.7 mm inside the trim; the bar's outer edge is 0.25 mm from the trim with no bleed (print risk, N2). Back covers: 9 equal to 2258b475^, 7.2 and 9.3 unchanged. Print PDFs: PDF/X-1a, 2 pages, fonts embedded, no Type 3, same elements as the PNGs.",
    "files": files,
    "state_of_the_11": {
        "fronts_equal_assets_and_git_c964535c": True,
        "backs": "9 restored backs equal git 2258b475^ (9 of 9, handoff equal); Adventure 7.2 and 9.3 backs equal 4f81ded2 (2 of 2)",
        "wide_pictures": "9 of 9 equal the old sha256 values of plan lines 229 to 238 and git 2258b475^; Adventure 7.2 and 9.3 wide equal 4f81ded2",
        "levels_1_to_4_fronts": "5 of 5 (Origins 1, 2, 3.1, 3.2, Quest 4) not in git diff --name-only 4f81ded2 c964535c: byte-identical",
        "frontLogoScale": "0.736 in 11 content/covers files; absent in origins-1, 2, 3.1, 3.2, quest-4",
    },
    "per_book": per_book,
    "criteria_results": {
        "1_head_rule": "pass. Banner bottom, my independent measure: logo rebuilt with PIL from assets/cover-kit/front-frame.png at scale 0.736: lowest row alpha >= 1 is kit row 999 = front 593.58; alpha >= 128 row 996 = 591.8. On the real fronts the diff against the banner-free cut of each wide picture (registration shift (-1,-1), free-area mean diff 1.8 to 2.3) puts the banner bottom at 589 to 594 front px. Heads: see per_book (crops with the claimed line, and a pixel scan for Quest 5, 7.1, 9.1). Faces are at least 150 px below the banner on all 11 (the eyes of the Quest 5 boy are at about row 790; girls' hair tops are 187 to 461 px below). Staff crystals are at least 200 px below the banner (read on the half-scale views; the closest is the Adventure 8.1 crystal top at about row 824, whose glow rays reach about row 660); no crystal and no face touches the banner.",
        "2_repair_defects": "pass. 9 of 9 wide pictures equal the pre-r5 sha256 values; the repair edits cannot be present. Mirror test (look-r6 method, half resolution): best/median ratio 0.58 to 0.87 on all 9, and the best axes sit at the picture edge (strip shrink), not inside the picture; the failed r6 pictures gave 0.23 to 0.27 at interior axes. Eye check of all 11 fronts at half scale and the head crops at 2x to 5x: no fox scar, matte fringe, hard sky line, mirrored shape, or band.",
        "3_logo": "pass. Banner 101.3 to 101.6 x 64.6 mm against 137.6 to 138.1 x 87.8 mm: width ratio 0.7360. Letters measured: PRIMARY 9.1 mm, ADVANTAGE 10.8 mm (levels 1 to 4: 12.4 and 14.7 mm; Green's table is too large, N4). Sharp (Lanczos), whole, colours and text as on Quest 4, no touch of the trim (banner 52.6 mm from the left and 56.2 mm from the right trim), no contact with the level bar (gap 5 px = 0.7 mm, N3). At arm's length (0.6 m) PRIMARY subtends 0.87 degrees and ADVANTAGE 1.0 degrees, about three times the usual 0.3 degree floor for bold capitals: readable. The viewer sees the logo 0.736 as wide and 0.54 as large by area against levels 1 to 4. Acceptable as one series.",
        "4_series": "pass with notes. The 11 fronts: badge top row 144, level number white rows 40 to 93, title card interior 0 differing px against the pre-r8 fronts, same on all 11. Against Quest 4 (printed): logo 0.736, level bar on the trim, badge 62 px higher (N9). Level text: 5.7 mm to 13.3 mm from the top edge, not cut. Level bar outer edge 0.25 mm from the trim (N2). The page is 210 mm wide (1474 px, 7.02 px/mm).",
        "5_title_and_card": "pass. Title, card, stars: 0 differing px in the card interior on 11 of 11 against 4f81ded2. Level number moved up 37 to 38 front px (5.3 mm = 15.1 pt) and stays in the line of 'LV' (same baseline and cap height as Quest 4); it is inside the bar and 140 px or more from the logo. No Thai on the fronts; the Thai text is on the backs, which are byte-equal to the earlier approved backs.",
        "6_print": "pass. 11 of 11 PDFs: PDF/X-1a:2001, 2 pages, 594.96 x 808.08 pt, MediaBox = BleedBox = TrimBox (no bleed), one CMYK JPEG 2480 x 3366 at 300 ppi per page, League Spartan Bold and Noto Sans Thai Regular embedded (CID TrueType), no Type 3. Poppler 80 dpi pages against the PNGs: blurred mean fronts 6.09 to 6.80 (Adventure 9.1 8.64), backs 7.46 to 7.92 (9.1 8.90); top strip (level bar and logo) 6.92 to 8.16, card strip 8.74 to 9.68; worst blocks are the same logo blocks on all 11, so no element is missing or moved.",
        "7_back_covers": "pass. 9 restored backs equal git 2258b475^ (9 of 9) and the handoff; Adventure 7.2 and 9.3 backs equal 4f81ded2.",
    },
    "series_verdict": "pass with notes at scale 0.736",
    "print_pdf_checks": {
        "command": "one heavy-run: for each of 11 PDFs pdfinfo -box, pdffonts, pdfimages -list, pdftoppm -r 80 -png (22 page images in /home/daniebo/.cache/covers-look-r8/pdf/)",
        "facts": "all 11: 2 pages, PDF/X-1a:2001, Ghostscript 10.06.0, 594.96 x 808.08 pt, no bleed, 2 fonts embedded (CID TrueType), 2 CMYK JPEG 2480 x 3366 300 ppi",
    },
    "blocking_findings": [],
    "nonblocking_findings": nonblocking,
    "commands": [
        "git rev-parse c964535c 97b49484; git log c964535c..HEAD; git diff --name-only 4f81ded2 c964535c; git diff 4f81ded2 97b49484 -- compose.ts template.ts schema.ts",
        "sha256sum -c MANIFEST.txt (handoff r8): 32 of 32 OK; sha256 of fronts, wide pictures, backs against assets/, git c964535c, git 2258b475^ and the plan values",
        "pdfinfo -box; pdffonts; pdfimages -list; pdftoppm -r 80 (11 PDFs, one heavy-run)",
        "heavy-run.sh python3 -I look-judge-p4-r8-mirror.py (9 wide pictures)",
        "python3 -I with PIL: look-judge-p4-r8-banner.py, -heads.py, -zoom.py, -tip.py, -montage.py, -logo.py, -series.py, -title.py, -pdfcmp.py (same folder)",
    ],
    "evidence": [
        "banner measure /home/daniebo/.cache/covers-look-r8/banner-measure.json and my-scaled-frame.png",
        "head crops /home/daniebo/.cache/covers-look-r8/heads/head-<Book>.png (claimed line in red, banner in cyan, rule line in yellow), q5-boy-zoom.png, zoom-<Book>.png",
        "pixel scans: Quest 5 tip columns 462 to 480 (first dark row 634 at x 468 to 470, luma half point about 632.9); Adventure 9.1 first dark row 673 at x 602; Adventure 7.1 first dark row 778 at x 501",
        "contact and series views: pair-0..5.png, tops-grid.png, frame-text.png, q5-levelbar-left.png, q4-levelbar-left.png, a91-logo-2x.png, sbs-Quest-5-front.png, sbs-Adventure-9.1-front.png",
        "Green's inputs viewed: ~/.cache/covers-r8/look/contact-11.png (sha256 b819b9c7...), quest4-vs-level5-9.png, quest4-vs-level5-9-top.png",
    ],
    "evidence_dir": "/home/daniebo/.cache/covers-look-r8/",
    "changed_files": [
        "measure/runs/book_covers_20261007/look-judge-p4-r8-c964535c.json",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-c964535c.log",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-banner.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-heads.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-zoom.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-tip.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-montage.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-logo.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-series.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-title.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-pdfcmp.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-mirror.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-write.py",
    ],
    "test_strategy_violations": [],
    "live_contract_violations": [],
    "prod_wiring_violations": [],
    "route_parity_violations": [],
    "commit": "none; this role cannot commit. The orchestrator commits the artifacts.",
    "confidence": "high for the repair, logo, series, print and back checks; medium for Quest 5 (the head rule is met only within the reading error, N1)",
    "retry_recommendation": "none",
    "status": "pass",
    "ratings": [
        {"axis": "correctness", "score": 4, "evidence": "assets/PA-Quest-5-Front Cover.png: boy tuft tip at front row 633 to 634 against the banner bottom 593.6 gives 40.0 +/- 1.5 px; the other 10 books clear by 79 px or more (look-judge-p4-r8-heads.py crops)."},
        {"axis": "test_meaning", "score": 3, "evidence": "head-clearance-check.py checks a rule, but its head tops are carried from head-clearance-194a9eb4.json and no cover test checks the look; my pixel scans (look-judge-p4-r8-tip.py) agree within 1.5 px."},
        {"axis": "scope_discipline", "score": 5, "evidence": "git diff --name-only 4f81ded2 c964535c lists only the 4 code files, 11 cover data files, 29 asset PNGs, and measure files; levels 1 to 4 fronts are byte-identical."},
        {"axis": "evidence_quality", "score": 4, "evidence": "Green's log gives commands and sha256 for every claim; the logo letter heights in logo-size.txt (PRIMARY 11.6 mm) are wrong, measured 9.1 mm (look-judge-p4-r8-logo.py, frame measure)."},
    ],
}

with open(OUT, "w") as f:
    json.dump(result, f, indent=2, ensure_ascii=False)
    f.write("\n")
print(OUT, len(json.dumps(result)))
