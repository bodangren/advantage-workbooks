"""Add the audit-contract keys to the look-judge JSON and tag the findings. Edits only the artifact."""
import json
import re

P = "/home/daniebo/Desktop/Workbooks/measure/runs/teacher_manual_app_20261020/look-judge-p1-p4-c42be3ec.json"
d = json.load(open(P, encoding="utf-8"))

rationale = {
    1: "The footer line is a page-margin-box item; it stays inside the printable area of an office printer, so no text clips.",
    2: "A box edge or caption 1 to 4 mm above the page number looks cramped on paper; the text stays legible.",
    3: "Mid-grey and mid-green text prints lighter on a black-and-white printer; it is not the main teacher text, so it stays readable.",
    4: "The brief and the spec ask for marked boxes on screenshots; the plan counts 12 marked screens, so the 2 unmarked ones are by design.",
    5: "A marker that hides a label letter can confuse a reader who looks for that label.",
    6: "Blank paper costs toner-free pages only; it does not change the meaning of the manual.",
    7: "The plan note says no AI feedback is in the manual; the one mention is a negative one, so no promise is made.",
    8: "A separator dot at a line end looks like a stray mark.",
}
scope_notes = []
out = []
for s in d["nonblocking_findings"]:
    m = re.match(r"N(\d+) \(([^)]*)\): (.*)", s, re.S)
    k = int(m.group(1))
    if k in (9, 10):
        scope_notes.append(m.group(3))
        continue
    out.append("F%d [Nit] %s: %s Rationale: %s" % (k, m.group(2), m.group(3), rationale[k]))
d["nonblocking_findings"] = out
d["scope_notes"] = scope_notes

d["schema_version"] = 1
d["status"] = "pass"
d["summary"] = ("Look judge pass for Phases 1 to 4 on both Origins 3.1 Thai manual PDFs (182 A4 pages each) at head c42be3ec: "
                "no blocking finding; 8 nonblocking nits (footer 13.2 mm from the bottom edge, 4 tight footer gaps, mid-grey sample-card text, "
                "2 unmarked screenshots, one marker over a label, blank paper, one negative AI mention, one stray dot).")
d["evidence"] = [
    "pdfinfo: 182 pages, every page 594.96 x 841.92 pts (A4), both files",
    "pdffonts: 11 fonts embedded, 0 Type 3, both files",
    "pdftotext: CJK 0; 'Reading Advantage' 0; 'AI chatbot' 0; '<span' 0; 'placeholder' 0; 56 in-app boxes, each with a quoted app label; 14 x 13 step names",
    "footers: pages 2 to 182 each end with its own number (181 of 181; 7 of 7 differing after-deploy pages)",
    "page diff live vs after-deploy: text [4,5,6,7,8,12,13]; 50 dpi pixels [4,5,6,7,8,12,13]; 175 pages identical",
    "pdftocairo SVG scan: 0 gradient, 0 filter, 0 mask, 0 opacity below 1; 14 rasters on pages 4 to 13 (the screenshots)",
    "contact sheets of all 182 pages (both files) and 100 dpi views of pages 3 to 13 (live) and 4 to 8, 12, 13 (after-deploy) viewed by eye",
    "sha256 live 9810aa41dd2c9011f35f364382cef3b548d8605eacc4168c481b76710e6437c2; after-deploy 816e5a05f5ab3d729a7173283dd9bb45a876f405e06b110f98a05af203ef3c07",
]
d["commands"] = [
    "pdfinfo; pdffonts; sha256sum on the three PDFs in ~/Desktop/print-ready/teacher-manual/",
    "python3 -I look-tools/facts.py (pdftotext per page, counts, page diff): pass",
    "heavy-run.sh -c 'python3 -I look-tools/render.py' (pdftoppm 50 and 100 dpi, PIL contact sheets, margins): pass",
    "heavy-run.sh -c 'python3 -I look-tools/colors.py' (pdftocairo -svg glyph colours, features): pass",
    "python3 -I look-tools/checks.py --show; checks2.py --show; blank.py: pass",
    "heavy-run.sh -c 'python3 -I look-tools/gaps.py' (footer gaps, 50 dpi pixel diff): pass",
]
d["changed_files"] = [
    "measure/runs/teacher_manual_app_20261020/look-judge-p1-p4-c42be3ec.json",
    "measure/runs/teacher_manual_app_20261020/look-judge-p1-p4-c42be3ec.log",
    "measure/runs/teacher_manual_app_20261020/look-tools/ (facts.py, render.py, colors.py, checks.py, checks2.py, gaps.py, blank.py, fix_json.py)",
    "/home/daniebo/.cache/tm-look/ (renders, sheets, text)",
]
d["test_strategy_violations"] = []
d["live_contract_violations"] = []
d["prod_wiring_violations"] = []
d["route_parity_violations"] = []
d["confidence"] = "high"
d["retry_recommendation"] = "none"
d.pop("commits", None)
d["commits"] = "none (this role cannot commit)"
json.dump(d, open(P, "w", encoding="utf-8"), indent=2, ensure_ascii=False)
open(P, "a", encoding="utf-8").write("\n")
print("ok", len(out), "findings,", len(scope_notes), "scope notes")
