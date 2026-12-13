#!/usr/bin/env bash
# The control cases of the score box checker and of its driver (task S9.F4, findings R-A5 and R2-A3).
#
# Usage: bash s9f4-tool-cases.sh <scratch-folder>   (the record goes to the standard output)
# The cases write only under the scratch folder. They read the real held and round 2 Quest 5 files and
# the real lesson packages, and they never edit content/ or a PDF.
set -uo pipefail
P=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020/proof-s5
SCR=${1:?usage: s9f4-tool-cases.sh <scratch-folder>}
PR=$HOME/Desktop/print-ready
HELD=$PR/Primary-Advantage-Quest-5_PDFX-1a.pdf
SUP=$PR/primary-v2-look/s9f3-superseded/Primary-Advantage-Quest-5_PDFX-1a.round2.pdf
CONTENT=/home/daniebo/Desktop/Workbooks/content/primary
CHK="python3 -I -B $P/s9f3-scorebox-check.py"
rm -rf "$SCR"; mkdir -p "$SCR"
wrong=0
n=0

pages_of() {
  python3 -I -B - "$1" <<'PY'
import re
import subprocess
import sys

out = subprocess.run(['pdftotext', sys.argv[1], '-'], capture_output=True, text=True).stdout
print(' '.join(str(n) for n, body in enumerate(out.split('\f'), 1) if 'MY SCORE' in re.sub(r'\s+', ' ', body)))
PY
}

echo "the control cases of the score box checker and its driver"
echo "the count comes from the lesson package of the book, never from the printed denominator"
echo
echo "== part 1: the rule of one page (page_ok), 9 cases"
python3 -I -B - $P/s9f3-scorebox-check.py <<'PY'
import importlib.util
import sys

spec = importlib.util.spec_from_file_location('tool', sys.argv[1])
tool = importlib.util.module_from_spec(spec)
spec.loader.exec_module(tool)


def box(total, n, good=True, review=None):
    """The compact text of a score box with the scale n (or no good band for n = 1)."""
    review = max(n - 2, 0) if review is None else review
    text = 'MYSCORE/%d Excellent(%d/%d)' % (total, n, n)
    if good:
        text += ' Good(%d/%d)' % (n - 1, n)
    return text + ' Reviewneeded(%dorless)' % review


cases = [
    (4, box(4, 4), True, 'a 4-item box of the scale 4'),
    (4, box(5, 5), False, 'the old scale 5 on a 4-item lesson'),
    (5, box(5, 5), True, 'a 5-item box of the scale 5'),
    (1, box(1, 1, good=False, review=0), True, 'a 1-item box, no Good band'),
    (1, box(1, 1, good=True, review=0), False, 'a 1-item box with a Good band'),
    (2, box(2, 2), True, 'a 2-item box'),
    (3, box(3, 3), True, 'a 3-item box'),
    (0, box(0, 0), False, 'a lesson with 0 scored items'),
    (4, box(4, 4, review=3), False, 'a 4-item box with the wrong Review label'),
]
wrong = 0
for number, (expected, compact, want, label) in enumerate(cases, 1):
    got = tool.page_ok(expected, compact)[0]
    ok = got == want
    wrong += 0 if ok else 1
    print('case %d: expected %d, %s: rule_ok %s (want %s) %s' % (number, expected, label, got, want, 'ok' if ok else 'WRONG'))
print('part 1 wrong results: %d' % wrong)
sys.exit(1 if wrong else 0)
PY
[ $? = 0 ] || wrong=$((wrong + 1))
n=9

run_case() {  # run_case <label> <want-exit> <command...>
  label=$1; want=$2; shift 2
  n=$((n + 1))
  out=$("$@" 2>&1); rc=$?
  last=$(echo "$out" | tail -1)
  if [ "$rc" = "$want" ]; then verdict=ok; else verdict=WRONG; wrong=$((wrong + 1)); fi
  echo "case $n: $label: exit $rc (want $want) $verdict"
  echo "   last line: $last"
}

echo
echo "== part 2: the checker on whole inputs"
HP=$(pages_of "$HELD"); SP=$(pages_of "$SUP")
echo "held Quest 5 score box pages: $HP"
echo "round 2 Quest 5 score box pages: $SP"
run_case "the real held file, 14 pages (control)" 0 $CHK --book quest-5 "$HELD" $HP
run_case "the real round 2 file, 14 pages (clean verdict)" 1 $CHK --book quest-5 "$SUP" $SP

# R2-A3 reproduction 1: 13 lessons and 13 pages (the lesson l14 and the page of lesson 14 omitted)
mkdir -p "$SCR/c13/quest-5"
for f in "$CONTENT"/quest-5/l0[1-9].json "$CONTENT"/quest-5/l1[0-3].json; do cp "$f" "$SCR/c13/quest-5/"; done
P13=$(echo $HP | awk '{NF=13; print}')
run_case "R2-A3 repro 1: 13 lesson packages and 13 pages" 2 $CHK --content "$SCR/c13" --book quest-5 "$HELD" $P13
run_case "13 pages with all 14 lesson packages" 2 $CHK --book quest-5 "$HELD" $P13

# R2-A3 reproduction 2: page 0 in place of a required page (prepended, the last page omitted)
P0="0 $(echo $HP | awk '{NF=13; print}')"
run_case "R2-A3 repro 2: page 0 prepended, page 199 omitted (14 pages)" 2 $CHK --book quest-5 "$HELD" $P0
P0B=$(echo $HP | awk '{$1=0; print}')
run_case "page 0 in place of the first page" 2 $CHK --book quest-5 "$HELD" $P0B

# more completeness failures
run_case "a negative page" 2 $CHK --book quest-5 "$HELD" $(echo $HP | awk '{$3=-5; print}')
run_case "a duplicate page" 2 $CHK --book quest-5 "$HELD" $(echo $HP | awk '{$4=$3; print}')
run_case "pages out of order" 2 $CHK --book quest-5 "$HELD" $(echo $HP | awk '{t=$2; $2=$3; $3=t; print}')
run_case "a page outside the PDF" 2 $CHK --book quest-5 "$HELD" $(echo $HP | awk '{$14=99999; print}')
run_case "a page that is not a number" 2 $CHK --book quest-5 "$HELD" $(echo $HP | awk '{$5="x7"; print}')
run_case "15 pages" 2 $CHK --book quest-5 "$HELD" $HP 200
run_case "a page without a score box block (page 1)" 2 $CHK --book quest-5 "$HELD" $(echo $HP | awk '{$1=1; print}')
run_case "a PDF that is not a file" 2 $CHK --book quest-5 "$SCR/none.pdf" $HP
run_case "an unknown book" 2 $CHK --book quest-99 "$HELD" $HP
mkdir -p "$SCR/c15/quest-5"; cp "$CONTENT"/quest-5/l[0-9][0-9].json "$SCR/c15/quest-5/"; cp "$CONTENT/quest-5/l14.json" "$SCR/c15/quest-5/l15.json"
run_case "an extra lesson package l15" 2 $CHK --content "$SCR/c15" --book quest-5 "$HELD" $HP
mkdir -p "$SCR/c0/quest-5"; cp "$CONTENT"/quest-5/l[0-9][0-9].json "$SCR/c0/quest-5/"
python3 -I -B - "$SCR/c0/quest-5/l03.json" <<'PY'
import json
import sys

path = sys.argv[1]
data = json.load(open(path, encoding='utf-8'))
data['print']['mcq'] = []
json.dump(data, open(path, 'w', encoding='utf-8'))
PY
run_case "a lesson package with 0 scored items" 2 $CHK --content "$SCR/c0" --book quest-5 "$HELD" $HP
mkdir -p "$SCR/c5/quest-5"; cp "$CONTENT"/quest-5/l[0-9][0-9].json "$SCR/c5/quest-5/"
python3 -I -B - "$SCR/c5/quest-5/l07.json" <<'PY'
import json
import sys

path = sys.argv[1]
data = json.load(open(path, encoding='utf-8'))
data['print']['mcq'] = data['print']['mcq'] + [data['print']['mcq'][0]]
json.dump(data, open(path, 'w', encoding='utf-8'))
PY
run_case "a lesson package of 5 items against a printed scale of 4 (clean verdict)" 1 $CHK --content "$SCR/c5" --book quest-5 "$HELD" $HP

# A mixed PDF: 13 held score box pages and the last page of the round 2 file (one mismatch)
mkdir -p "$SCR/sep"
for p in $HP; do pdfseparate -f $p -l $p "$HELD" "$SCR/sep/h-%d.pdf"; done
for p in $SP; do pdfseparate -f $p -l $p "$SUP" "$SCR/sep/s-%d.pdf"; done
first13=$(for p in $(echo $HP | awk '{NF=13; print}'); do echo -n "$SCR/sep/h-$p.pdf "; done)
last_sup=$(echo $SP | awk '{print $NF}')
pdfunite $first13 "$SCR/sep/s-$last_sup.pdf" "$SCR/mixed-one-bad.pdf"
sup13=$(for p in $(echo $SP | awk '{NF=13; print}'); do echo -n "$SCR/sep/s-$p.pdf "; done)
last_held=$(echo $HP | awk '{print $NF}')
pdfunite $sup13 "$SCR/sep/h-$last_held.pdf" "$SCR/mixed-one-good.pdf"
run_case "13 held pages and 1 round 2 page: 1 mismatch (clean verdict)" 1 $CHK --book quest-5 "$SCR/mixed-one-bad.pdf" 1 2 3 4 5 6 7 8 9 10 11 12 13 14

echo
echo "== part 3: the driver (one book, a scratch print-ready folder)"
drive() {  # drive <label> <held-dir> <superseded-dir>  -> the driver must exit non-zero
  label=$1; hd=$2; sd=$3
  n=$((n + 1))
  out=$(S9F4_BOOKS=quest-5 S9F4_HELD_DIR=$hd S9F4_SUPERSEDED_DIR=$sd bash $P/s9f4-scorebox-recheck.sh "$SCR/drv-$n" 2>&1); rc=$?
  if [ "$label" = "CONTROL" ]; then want0=1; else want0=0; fi
  if { [ "$want0" = 1 ] && [ "$rc" = 0 ]; } || { [ "$want0" = 0 ] && [ "$rc" != 0 ]; }; then verdict=ok; else verdict=WRONG; wrong=$((wrong + 1)); fi
  echo "case $n: driver, $4: exit $rc ($( [ "$want0" = 1 ] && echo 'want 0' || echo 'want non-zero')) $verdict"
  echo "   last line: $(echo "$out" | tail -1)"
}
mkdir -p "$SCR/d-good/held" "$SCR/d-good/sup"
cp -f "$HELD" "$SCR/d-good/held/"; cp -f "$SUP" "$SCR/d-good/sup/"
drive CONTROL "$SCR/d-good/held" "$SCR/d-good/sup" "the real held and round 2 files (control)"
# one superseded page only: a file with one score box page
mkdir -p "$SCR/d-one/sup"
pdfseparate -f $last_sup -l $last_sup "$SUP" "$SCR/d-one/one.pdf"
cp "$SCR/d-one/one.pdf" "$SCR/d-one/sup/Primary-Advantage-Quest-5_PDFX-1a.round2.pdf"
drive FAIL "$SCR/d-good/held" "$SCR/d-one/sup" "R2-A3 repro 3: one round 2 page only"
# a round 2 file where 13 pages mismatch and 1 matches
mkdir -p "$SCR/d-13/sup"; cp "$SCR/mixed-one-good.pdf" "$SCR/d-13/sup/Primary-Advantage-Quest-5_PDFX-1a.round2.pdf"
drive FAIL "$SCR/d-good/held" "$SCR/d-13/sup" "a round 2 file with 13 mismatches (not 14)"
# a held file with one mismatch
mkdir -p "$SCR/d-bad/held"; cp "$SCR/mixed-one-bad.pdf" "$SCR/d-bad/held/Primary-Advantage-Quest-5_PDFX-1a.pdf"
drive FAIL "$SCR/d-bad/held" "$SCR/d-good/sup" "a held file with 1 mismatch"
# a missing held file
mkdir -p "$SCR/d-none/held"
drive FAIL "$SCR/d-none/held" "$SCR/d-good/sup" "a missing held file"
# a round 2 file that is the held file (exit 0, 14 matches: a superseded file must exit 1)
mkdir -p "$SCR/d-same/sup"; cp "$HELD" "$SCR/d-same/sup/Primary-Advantage-Quest-5_PDFX-1a.round2.pdf"
drive FAIL "$SCR/d-good/held" "$SCR/d-same/sup" "a round 2 file that matches (exit 0)"

echo
echo "the cases: $n, the wrong results: $wrong"
[ "$wrong" = 0 ]
