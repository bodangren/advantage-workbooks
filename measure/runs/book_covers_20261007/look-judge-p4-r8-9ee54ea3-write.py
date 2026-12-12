"""Look judge p4 r8 delta (run 10648): writes look-judge-p4-r8-9ee54ea3.json (the final audit result).

Run with: python3 -I look-judge-p4-r8-9ee54ea3-write.py
Reads the round 1 result (look-judge-p4-r8-c964535c.json) for the sha256 table and the per book head margins, reads git for the
delta proof, and writes only the JSON next to this script.
"""
import json
import subprocess

ROOT = "/home/daniebo/Desktop/Workbooks"
RUNS = f"{ROOT}/measure/runs/book_covers_20261007"
OUT = f"{RUNS}/look-judge-p4-r8-9ee54ea3.json"
r1 = json.load(open(f"{RUNS}/look-judge-p4-r8-c964535c.json"))


def git(*args):
    return subprocess.run(["git", *args], cwd=ROOT, capture_output=True, text=True).stdout


head_end = git("rev-parse", "HEAD").strip()
log_after = git("log", "--oneline", "9ee54ea3..HEAD").strip()
delta_names = [n for n in git("diff", "--name-only", "c964535c..9ee54ea3").split("\n") if n]
non_measure = [n for n in delta_names if not n.startswith("measure/")]
product_stat = git("diff", "--stat", "c964535c..9ee54ea3", "--", "assets", "dashboard", "content/covers")
tree_c96 = git("ls-tree", "-r", "c964535c", "--", "assets", "content/covers", "dashboard")
tree_9ee = git("ls-tree", "-r", "9ee54ea3", "--", "assets", "content/covers", "dashboard")
phase_diff = [n for n in git("diff", "--name-only", "4f81ded2", "9ee54ea3").split("\n") if n and not n.startswith("measure/")]
assert non_measure == [] and product_stat == "" and tree_c96 == tree_9ee, "product state differs"
assert head_end.startswith("9ee54ea3") and log_after == "", "HEAD moved"

per_book = []
for pb in r1["per_book"]:
    pb = dict(pb)
    if pb["book"] == "Quest 5":
        pb["re_read_9ee54ea3"] = {
            "tip_columns": "468 to 470 (cowlick tuft)",
            "luma_column_469_rows_631_to_637": [125, 112, 93, 68, 54, 49, 55],
            "first_dark_row_luma_lt_70": 634,
            "half_level_edge_subpixel_row": 632.72,
            "banner_bottom_strict_alpha1": 593.58,
            "banner_bottom_visible_alpha128": 591.8,
            "margin_strict_px": "39.1 (half level edge) to 40.8 (dark core, Green 634.4); first dark row 634 gives 40.4",
            "margin_visible_edge_px": "40.9 to 42.6",
            "banner_lowest_row_lies_in_front_columns": "440 to 500, directly above the tip, so the vertical margin is the closest approach",
        }
        pb["margin_front_px_strict"] = 40.0
        pb["margin_range_front_px"] = "39.1 to 40.8"
        pb["margin_front_px_visible_banner_edge_591.8"] = 41.9
    per_book.append(pb)

result = {
    "schema_version": 1,
    "role": "ux-browser look judge (delta, round 2) and Review C (UX and API end to end contract)",
    "track": "book_covers_20261007",
    "phase": "Phase 4 headroom r8 (plan line 260): re-look at the final plan head 9ee54ea3",
    "audited_head_sha": "9ee54ea361ad90614f9dc650c4186cfd4eb639f0",
    "role_base_sha": "9ee54ea361ad90614f9dc650c4186cfd4eb639f0",
    "phase_base_sha": "not given in the brief",
    "baseline_audit": "measure/runs/book_covers_20261007/look-judge-p4-r8-c964535c.json (round 1, PASS, 0 blockers, run 10505)",
    "code_assets_commit": "97b49484cddb0a7fbc80ef1c84bfeb7cd61126c8",
    "head_note": f"HEAD was 9ee54ea3 at the start and at the end of the run (git rev-parse HEAD = {head_end[:8]}; git log 9ee54ea3..HEAD is empty). "
                 "The working tree has untracked scratch files in dashboard/ (AGENTS.md, l7-counts-pre.out, l8-counts-pre.out, raw.json and .raw copies). "
                 "They are not tracked, not in a cover path, and not read by this audit; git diff --name-only HEAD for assets, dashboard, content/covers is empty.",
    "route": "claude-agent/sonnet#xhigh",
    "run_id": "10648",
    "mode": "report-only delta look judge; no commit; plan.md not edited; no Thai printed; no spend; no Forge; no database",
    "contract_applicability": "not_applicable: the phase diff is print cover code, cover data and PNG assets with no endpoint, route, error response or UI flow. "
                              f"Path evidence: git diff --name-only 4f81ded2 9ee54ea3 outside measure/ lists {len(phase_diff)} paths, all under dashboard/lib/covers, "
                              "dashboard/scripts/covers, content/covers or assets.",
    "criteria_source": "brief of run 10648 (round 1 criteria 1 to 7, delta rule); method and scripts of look-judge-p4-r8-c964535c",
    "delta_proof": {
        "command_1": "git diff --name-only c964535c..9ee54ea3",
        "result_1": f"{len(delta_names)} paths; 0 outside measure/ ({len([n for n in delta_names if n.startswith('measure/runs/')])} under measure/runs, "
                    f"{len([n for n in delta_names if n.startswith('measure/tracks')])} plan and registry paths)",
        "command_2": "git diff --stat c964535c..9ee54ea3 -- assets dashboard content/covers",
        "result_2": "empty (0 bytes)",
        "command_3": "git ls-tree -r <rev> -- assets content/covers dashboard | git hash-object --stdin, for c964535c and 9ee54ea3",
        "result_3": "equal (425a3f62cb4e10545d9ecd5e24aef890ffc40cbe both): the product tree is identical",
        "commits_between": 10,
        "verdict": "holds: no cover product path changed since c964535c",
    },
    "manifest": {
        "path": "/home/daniebo/Desktop/handoff/levels-5-9-covers-r8-2026-12-12/MANIFEST.txt",
        "sha256": "ea16435c598eb10ade51520e1e3689159da17646274ea17301a89a55c74d343e",
        "check": "sha256sum -c MANIFEST.txt: 32 of 32 OK, 0 failed (grep -vc ': OK' = 0). Manifest file hash equals the r8 handoff MANIFEST ea16435c...",
    },
    "overall_verdict": "PASS: the product state at 9ee54ea3 equals the judged state at c964535c (proved by script), and the re-look finds the same result. "
                       "The head rule holds on 11 books (Quest 5 sits on the 40 px floor, N1). No repair defect. Logo readable at 0.736. One series. "
                       "Two Major notes carry over (N1 Quest 5 floor, N2 level bar edge on the trim without bleed).",
    "summary": "No cover product path changed between c964535c and 9ee54ea3: 32 changed paths, all under measure/ (30 runs, 1 plan, 1 registry). The 11 fronts, 9 wide pictures, 11 PDFs and 11 backs "
               "have the sha256 of round 1. The 9 changed wide pictures equal the pre-r5 values of plan lines 231 to 239 (the lines moved by 2). "
               "I looked at the 11 fronts again (contact sheet, half scale pairs, Quest 4 side by side at 3.51 px/mm). The Quest 5 cowlick tip reads 632.7 to 634.4 front px: "
               "39.1 to 40.8 px under the strict banner bottom 593.58 and 40.9 to 42.6 px under the visible edge 591.8. All other books clear by 79 px or more. "
               "I see no mirror band, fox scar, matte fringe or sky line. The 11 PDFs are PDF/X-1a, 2 pages, fonts embedded, no Type 3, no bleed.",
    "files": r1["files"],
    "state_of_the_11": {
        "fronts_equal_assets_handoff_git9ee_and_round1": True,
        "pdfs_equal_round1_sha256": True,
        "wide_pictures": "11 of 11 equal the round 1 sha256 and git 9ee54ea3; 9 of 9 changed pictures equal the old (pre-r5) sha256 of plan lines 231 to 239; "
                         "Adventure 7.2 and 9.3 wide equal 4f81ded2",
        "backs": "11 of 11 equal their approved version: 9 restored backs equal git 2258b475^ and the handoff; Adventure 7.2 and 9.3 backs equal 4f81ded2 and 2258b475^ "
                 "(the handoff folder holds 9 backs; the 2 unchanged backs are not in it)",
        "levels_1_to_4_fronts": "not in git diff --name-only 4f81ded2 9ee54ea3 for assets and content/covers: byte-identical",
        "frontLogoScale": "0.736 in the 11 level 5 to 9 content/covers files; absent in origins-1, origins-2, origins-3.1, origins-3.2, quest-4 and series.json",
    },
    "per_book": per_book,
    "criteria_results": {
        "1_head_rule": "pass. Banner bottom, my own PIL rebuild of the logo at 0.736 (look-judge-p4-r8-banner.py rerun): lowest row alpha >= 1 is kit row 999 = front 593.58; "
                       "alpha >= 128 is kit row 996 = 591.80. Quest 5 tip: columns 468 to 470; luma at column 469 rows 631 to 637 is 125, 112, 93, 68, 54, 49, 55; "
                       "first dark row (luma < 70) 634; half level edge (luma 98) at row 632.72 (sub pixel); Green read 634.4. "
                       "Margin on the strict banner bottom: 39.1 to 40.8 px (40.0 at the middle; first dark row gives 40.4). Margin on the visible edge: 40.9 to 42.6 (41.9 at the middle). "
                       "The lowest banner row lies in front columns 440 to 500, right above the tip, so the vertical margin is the closest approach. "
                       "The stated reading error of the rule is 3 front px. Adventure 9.1 hat dome: first dark row 673, margin 79.0 (80.7 visible). Adventure 7.1: first dark row 778 (184.4). "
                       "The other 8 books are byte-equal to round 1 and carry the round 1 numbers (83.4 to 322.4 px). Faces are 150 px or more below the banner on all 11.",
        "2_repair_defects": "pass. The 9 wide pictures equal the pre-r5 sha256 values, so no repair edit exists. Mirror test rerun (heavy-run, 9 pictures): best axis over median 0.58 to 0.87, "
                            "best axes at the picture edge (x 20 or x 1898), as in round 1 (failed r6 pictures gave 0.23 to 0.27 at interior axes). "
                            "Eye check on a fresh contact sheet (0.25 scale), six half scale pairs and zooms of Quest 5 and Adventure 9.1: no mirror band, fox scar, matte fringe, "
                            "hard sky line or outpaint band.",
        "3_logo": "pass. Width ratio 0.7360 (101.27 mm against 137.60 mm, alpha >= 128). Letter heights: PRIMARY 9.1 mm by scaling the levels 1 to 4 value 12.4 mm (round 1 measure, 64 px) "
                  "and 9.4 mm by the row run reading of today (66 px); ADVANTAGE 10.0 to 10.8 mm (70 to 76 px, by threshold). The smallest letter is 9.1 mm. "
                  "At 0.6 m, 9.1 mm subtends 0.87 degrees, about three times the 0.3 degree floor for bold capitals. The logo is whole and sharp, with text, mark and colours as on Quest 4. "
                  "Seen at 3.51 px/mm next to Quest 4 it is readable.",
        "4_series": "pass with notes. Series script rerun: badge top row 144, level number white rows 40 to 93, title white bottom row 1872 on all 11; Quest 4 has badge top row 206 and "
                    "level number rows 77 to 131. Quest 4 against the 11: logo 0.736, level bar on the trim edge (5.3 mm higher), badge 62 px higher (N9). The 11 fronts agree at pixel level.",
        "5_title_and_card": "pass. Title script rerun against 4f81ded2: card interior 0 differing px on 11 of 11. The lower strip differs only where the art changed (9 books); "
                            "Adventure 7.2 and 9.3 differ on 4669 and 4662 px by at most 5 of 255.",
        "6_print": "pass. One heavy-run (pdfinfo -box, pdffonts, pdfimages -list): 11 of 11 PDFs: PDF/X-1a:2001, Ghostscript 10.06.0, 2 pages, 594.96 x 808.08 pt, MediaBox = BleedBox = TrimBox "
                   "(no bleed), 2 fonts embedded and subset (League Spartan Bold and Noto Sans Thai Regular, CID TrueType), no Type 3, 2 CMYK JPEG 2480 x 3366 at 300 ppi per PDF. "
                   "Poppler 80 dpi pages against the PNGs: blurred mean fronts 6.09 to 6.80 (Adventure 9.1 8.64), backs 7.46 to 7.92 (9.1 8.90), top strip 6.92 to 8.16, card strip 8.74 to 9.68; "
                   "worst blocks are the same logo blocks on all 11. These numbers equal round 1.",
        "7_back_covers": "pass. 11 of 11 backs equal their approved version (see state_of_the_11.backs). The back PDF pages equal round 1 (same sha256).",
        "level_bar_safety": "see N2: outer edge 0.25 mm from the trim (alpha 50% at kit row 3), no bleed. 'LV' and the number are 5.7 mm or more inside the trim.",
    },
    "series_verdict": "pass with notes at scale 0.736",
    "print_pdf_checks": {
        "command": "heavy-run.sh -c (pdfinfo -box, pdffonts, pdfimages -list for 11 PDFs); a second heavy-run made the 22 pdftoppm -r 80 page images "
                   "(the first run used a shell expansion that came out empty, so its renders overwrote one file; the facts of the first run stand)",
        "facts": "all 11: 2 pages, PDF/X-1a:2001, Ghostscript 10.06.0, 594.96 x 808.08 pt, no bleed, 2 fonts embedded (CID TrueType), no Type 3, 2 CMYK JPEG 2480 x 3366 at 300 ppi",
    },
    "blocking_findings": [],
    "nonblocking_findings": [
        "N1 [Major, carried] Quest 5 head margin sits on the 40 px floor. Strict banner bottom (alpha >= 1, 593.58): 39.1 to 40.8 px, 40.0 at the middle. Visible edge (alpha >= 128, 591.8): 40.9 to 42.6 px. "
        "The stated reading error is 3 front px, so the strict reading cannot be called either way and the visible edge passes by 0.9 px at the worst reading. "
        "0.736 is the largest scale at three decimals that passes. Any change that lowers the banner by 1 px fails Quest 5 first. The other 10 books pass by 79 px or more. "
        "The PM or Daniel accepts or refuses this floor; the pixels do not change by new reading.",
        "N2 [Major, print risk, carried] Level bar edge on the trim, no bleed. The bar outer edge is 0.25 mm from the top page edge; the PDFs have MediaBox = BleedBox = TrimBox. "
        "A cut tolerance of 0.5 to 1 mm can shave the bar outline and part of the rim. The level text is safe (5.7 mm or more inside). Note for the printer: confirm the cut tolerance before the print order.",
        "N3 [Minor, carried] The PA badge sits 5 px (0.7 mm) under the level bar rim at the centre column. Levels 1 to 4: about 4 mm. No contact.",
        "N4 [Minor, evidence, carried] Green's logo letter heights (11.6 and 11.3 mm) are too large. Measured PRIMARY 9.1 to 9.4 mm and ADVANTAGE 10.0 to 10.8 mm; the ratio 0.736 is exact.",
        "N5 [Minor, scenery, carried] Adventure 7.2: the rope bridge post and the flag run up under the banner (heroes 322 px below). Adventure 9.3: one dark bush shape is hard to read. "
        "Foxes are partly behind the card on 7.2, 8.3 and 9.3. All as in rounds 1 to 3.",
        "N6 [Nit, evidence, carried] The head tops of 9 books carry over from head-clearance-194a9eb4.json; my pixel reads agree within 1.5 px. Rerun today: Adventure 9.1 and 7.1 equal round 1.",
        "N7 [Nit, carried] Adventure 7.2 and 9.3: the lower strip differs from 4f81ded2 on about 4.7k px by 5 of 255 at most. Card interior and title text differ on 0 px on all 11.",
        "N8 [Nit, carried] CMYK page renders are duller than the PNGs on all 11. Adventure 9.1 (desert) shifts most (G -7.0, B -6.2; blurred mean 8.64 against 6.1 to 6.8).",
        "N9 [Design note, carried] Next to levels 1 to 4 the header is tighter: logo area 0.54 of the full logo, level bar 5.3 mm higher on the trim edge, badge 62 px (8.8 mm) higher. "
        "I judge it acceptable as one series. Daniel or the PM should see Quest 4 and Quest 5 side by side once.",
        "N10 [Nit, evidence] Green's file ~/.cache/covers-r8/look/quest4-printed-front.png is not the assets/ Quest 4 PNG: mean absolute difference per channel 19.9, 10.1, 12.9 at full size, "
        "signed mean shift R +8.4, G -2.9, B -3.8 at 1/8 scale (a colour conversion, no geometric shift: best shift 0, 0). The layout is the same. "
        "My side by side sheets use the assets/ PNG of Quest 4. Levels 1 to 4 files are unchanged in git.",
        "N11 [Nit, hygiene] The working tree holds untracked scratch files in dashboard/ (AGENTS.md, l7-counts-pre.out, l8-counts-pre.out, raw.json and .raw copies). They do not touch the cover product. "
        "The orchestrator should not commit them with the covers artifacts.",
    ],
    "commands": [
        "git rev-parse HEAD 9ee54ea3 c964535c; git diff --name-only c964535c..9ee54ea3; git diff --stat c964535c..9ee54ea3 -- assets dashboard content/covers; git ls-tree -r <rev> -- assets content/covers dashboard | git hash-object --stdin",
        "sha256sum -c MANIFEST.txt (handoff r8): 32 of 32 OK",
        "python3 -I look-judge-p4-r8-9ee54ea3-state.py (sha256 of 11 fronts, 11 wide, 11 PDFs against round 1, handoff and git 9ee54ea3: ALL OK)",
        "python3 -I on the plan lines 231 to 239: 9 of 9 wide pictures equal the old sha256",
        "heavy-run.sh -c pdfinfo -box, pdffonts, pdfimages -list (11 PDFs); heavy-run.sh -c pdftoppm -r 80 (22 pages); heavy-run.sh python3 -I look-judge-p4-r8-mirror.py",
        "python3 -I with PIL: look-judge-p4-r8-banner.py, -tip.py, -zoom.py, -heads.py, -montage.py, -logo.py, -series.py, -title.py (c964535c replaced by 9ee54ea3), -pdfcmp.py "
        "(round 1 scripts, cache folder changed to covers-look-r8-r2)",
        "python3 -I new scripts: look-judge-p4-r8-9ee54ea3-{state,q5,sheets,backs,letters,write}.py",
    ],
    "evidence": [
        "contact sheet and side by side views: /home/daniebo/.cache/covers-look-r8-r2/contact-12.png, sbs-q4-q5-a91.png, sbs-top-q4-q5.png, pair-0..5.png, tops-grid.png",
        "Quest 5 views: q5-tip-zoom.png (10x, lines: cyan strict banner, magenta visible edge, yellow +40, red tip), q5-boy-wide.png (2x with rulers); Adventure 9.1: a91-head.png",
        "banner measure /home/daniebo/.cache/covers-look-r8-r2/banner-measure.json and my-scaled-frame.png; PDF pages in /home/daniebo/.cache/covers-look-r8-r2/pdf/",
        "Green's inputs viewed: ~/.cache/covers-r8/look/quest4-vs-level5-9.png",
    ],
    "evidence_dir": "/home/daniebo/.cache/covers-look-r8-r2/",
    "changed_files": [
        "measure/runs/book_covers_20261007/look-judge-p4-r8-9ee54ea3.json",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-9ee54ea3.log",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-9ee54ea3-state.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-9ee54ea3-q5.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-9ee54ea3-sheets.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-9ee54ea3-backs.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-9ee54ea3-letters.py",
        "measure/runs/book_covers_20261007/look-judge-p4-r8-9ee54ea3-write.py",
    ],
    "test_strategy_violations": [],
    "live_contract_violations": [],
    "prod_wiring_violations": [],
    "route_parity_violations": [],
    "commit": "none; this role cannot commit. The orchestrator commits the artifacts.",
    "confidence": "high for the product-state proof, repair, logo, series, print and back checks; medium for Quest 5 (the head rule is met only within the reading error, N1)",
    "retry_recommendation": "none",
    "status": "pass",
    "ratings": [
        {
            "axis": "correctness",
            "score": 4,
            "evidence": "assets/PA-Quest-5-Front Cover.png: cowlick tip at front row 632.7 to 634.4 against the banner bottom 593.58 gives 39.1 to 40.8 px (look-judge-p4-r8-9ee54ea3-q5.py); the other 10 books clear by 79 px or more.",
        },
        {
            "axis": "test_meaning",
            "score": 3,
            "evidence": "head-clearance-check.py checks a rule on carried head tops; no cover test checks the look; my pixel scans (look-judge-p4-r8-tip.py, -q5.py) agree within 1.5 px.",
        },
        {
            "axis": "scope_discipline",
            "score": 5,
            "evidence": "git diff --name-only c964535c..9ee54ea3 lists 32 paths, all under measure/; git diff --stat for assets, dashboard, content/covers is empty.",
        },
        {
            "axis": "evidence_quality",
            "score": 4,
            "evidence": "sha256sum -c MANIFEST.txt 32 of 32 OK; look-judge-p4-r8-9ee54ea3-state.py ALL OK; the letter heights of Green (11.6 mm) stay wrong against the measured 9.1 to 9.4 mm.",
        },
    ],
}
json.dump(result, open(OUT, "w"), indent=2, ensure_ascii=False)
print("wrote", OUT, "delta paths", len(delta_names), "non-measure", len(non_measure), "phase diff outside measure", len(phase_diff))
