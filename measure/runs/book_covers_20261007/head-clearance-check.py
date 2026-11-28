"""Head clearance checker (track book_covers_20261007).

Reads the measurement JSON head-clearance-<short head>.json and checks the rule of Daniel and the PM:
every head top is at least 40 front px (1474 x 2000 PNG) below the banner bottom.

For each book the JSON holds: banner_bottom_front_px, transform, heroes[{name, x0, x1, head_top_wide_px,
head_top_front_px, crop}], margin, verdict. This script does not trust the stored margin and verdict. It
recomputes margin = head_top_front_px - banner_bottom_front_px for each hero, takes the smallest margin of
the book, and compares it with the stored values. It also checks head_top_front_px against the transform
(front_y = wide_y x 1.56263, tolerance 0.2 px) and that each crop file exists.

Prints one line for each hero, then one line for each book (smallest margin, verdict, the drop the heroes
need in front px and in wide px). The fox is a cast member too: it is in the table and in the verdict.

Exit code: 0 when every margin is 40 or more; 1 when any margin is below 40 or the JSON is inconsistent;
2 when the file cannot be read.

Run with: python3 -I head-clearance-check.py [head-clearance-<short head>.json]
Without an argument it reads the newest head-clearance-*.json next to this script. Reads only.
"""
import glob
import json
import os
import sys

MIN_MARGIN = 40.0
SY = 2.62990 * 2000 / 3366  # front px per wide px (compose.ts: cut 943 x 1280, cover scale to 2480 x 3366, PNG 1474 x 2000)
TOLERANCE = 0.2

here = os.path.dirname(os.path.abspath(__file__))
if len(sys.argv) > 1:
    path = sys.argv[1]
else:
    found = sorted(glob.glob(os.path.join(here, "head-clearance-*.json")), key=os.path.getmtime)
    if not found:
        print("no head-clearance-*.json next to this script")
        sys.exit(2)
    path = found[-1]
try:
    data = json.load(open(path))
    books = data["books"]
except (OSError, ValueError, KeyError) as exc:
    print(f"cannot read {path}: {exc}")
    sys.exit(2)

print(f"file: {os.path.basename(path)}  audited head: {data.get('audited_head_sha', '?')[:8]}  rule: margin >= {MIN_MARGIN:g} front px")
print()
print(f"{'book':14s} {'hero':5s} {'x range (front px)':18s} {'top wide':>9s} {'top front':>10s} {'banner':>7s} {'margin':>8s}  verdict")
bad = []
problems = []
summary = []
for b in books:
    banner = float(b["banner_bottom_front_px"])
    margins = []
    for h in b["heroes"]:
        top_front = float(h["head_top_front_px"])
        top_wide = float(h["head_top_wide_px"])
        margin = round(top_front - banner, 1)
        margins.append(margin)
        verdict = "PASS" if margin >= MIN_MARGIN else "FAIL"
        print(f"{b['book']:14s} {h['name']:5s} {h['x0']:>7d} .. {h['x1']:<8d} {top_wide:9.0f} {top_front:10.1f} {banner:7.1f} {margin:8.1f}  {verdict}")
        if verdict == "FAIL":
            bad.append((b["book"], h["name"], margin))
        if abs(top_wide * SY - top_front) > TOLERANCE:
            problems.append(f"{b['book']} {h['name']}: head_top_front_px {top_front} does not equal head_top_wide_px {top_wide} x {SY:.5f} = {top_wide * SY:.1f}")
        if abs(margin - float(h.get("margin_front_px", margin))) > 0.11:
            problems.append(f"{b['book']} {h['name']}: stored margin_front_px {h.get('margin_front_px')} differs from the computed {margin}")
        if not os.path.exists(h.get("crop", "")):
            problems.append(f"{b['book']} {h['name']}: crop file not found: {h.get('crop')}")
    mm = min(margins)
    stored = float(b["margin"])
    if abs(mm - stored) > 0.11:
        problems.append(f"{b['book']}: stored margin {stored} differs from the computed smallest margin {mm}")
    verdict = "PASS" if mm >= MIN_MARGIN else "FAIL"
    if verdict != b["verdict"]:
        problems.append(f"{b['book']}: stored verdict {b['verdict']} differs from the computed {verdict}")
    drop_front = round(max(0.0, MIN_MARGIN - mm), 1)
    summary.append((b["book"], mm, verdict, drop_front, round(drop_front / SY, 1)))

print()
print(f"{'book':14s} {'min margin':>10s}  {'verdict':7s} {'drop front px':>13s} {'drop wide px':>12s}")
for name, mm, verdict, df, dw in summary:
    print(f"{name:14s} {mm:10.1f}  {verdict:7s} {df:13.1f} {dw:12.1f}")

fails = [s for s in summary if s[2] == "FAIL"]
print()
print(f"books failing: {len(fails)} of {len(summary)}; heroes failing: {len(bad)}")
for p in problems:
    print("INCONSISTENT:", p)
if fails or problems:
    sys.exit(1)
print("all margins are 40 front px or more")
