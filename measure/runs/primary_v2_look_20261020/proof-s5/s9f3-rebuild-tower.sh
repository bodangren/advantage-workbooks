#!/usr/bin/env bash
# The tower rebuild of the S9 fix round 3 (track primary_v2_look_20261020, task S9.F3).
#
# This is a copy of proof-s5/s9f3-page-equal-rebuild.sh with three changes, because a tower book
# (Adventure 9.3 first) is not page-equal: rule B-4 releases the break inside the hero row, so the
# pages after the first changed lesson move. The changes:
#
# 1. The script accepts the tower books: adventure-9.3, adventure-9.1, adventure-8.2,
#    adventure-7.2, quest-6.2, quest-6.1 and (later) quest-5.
# 2. The page counts must NOT be equal. proof-s5/s9-compare-look.py is reported, never judged by
#    this script. Two extra reports stand beside it: (i) the page count of the old and of the new
#    book; (ii) the pages before the first moved lesson must be equal except the score box band
#    (the N11 change), and the lessons from the first moved lesson and everything after are
#    reported by page count per lesson range. The before-region rule is a gate: a page that
#    differs outside the score box band, or a score box page that is unchanged or whose change is
#    not one band, fails the script.
# 3. The build and the checks run in two drivers. This script builds and proves the build. The
#    delivery driver proof-s5/s9f3-deliver-tower.sh (a copy of s9f3-deliver.sh for the tower books)
#    replaces the held file, promotes nothing (the checks read the build folder that the manifest
#    names), and runs the manifest and the 21 checks against the new held file and the new build.
#    This script calls it as its last stage. The old book of a tower book cannot be the record of
#    the new build: its pages differ, and P17, P20 and V15 fail on it. So the checks read the new
#    build folder through S6_WORK and the new held file through the default delivery path.
#
# Every heavy command runs in ONE heavy-run wrapper, never nested. The pipeline and the check
# scripts hold one wrapper per stage. Chrome uses TMPDIR=/home/daniebo/.cache/tmp; the Ghostscript
# steps (make-pdfx, check P16) use TMPDIR=/tmp.
#
# The exit code of every step is counted. The script exits 1 when any step failed, and 0 only when
# every step passed. The records of an earlier run in the gate folder of the book are deleted
# before the build, so a step that did not run is never read as a pass.
#
# The Thai filter runs as the first stage, before any package is read. It prints counts only.
#
# Usage: bash s9f3-rebuild-tower.sh <book>   with book in adventure-9.3, adventure-9.1,
#        adventure-8.2, adventure-7.2, quest-6.2, quest-6.1, quest-5
set -uo pipefail
RUNS=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020
P=$RUNS/proof-s5
REPO=/home/daniebo/Desktop/Workbooks
TMP_CHROME=/home/daniebo/.cache/tmp
heavy() { HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "$1"; }
BOOK=${1:?usage: s9f3-rebuild-tower.sh adventure-9.3|adventure-9.1|adventure-8.2|adventure-7.2|quest-6.2|quest-6.1|quest-5}
FAILED=0
step() { # <step name> <command...>: runs the command, prints its exit code, and counts a failure
  local name=$1; shift
  "$@"
  local rc=$?
  echo "$name exit=$rc"
  [ "$rc" = 0 ] || FAILED=$((FAILED + 1))
  return 0
}

case $BOOK in
  adventure-9.3|adventure-9.1|adventure-8.2|adventure-7.2|quest-6.2|quest-6.1|quest-5) ;;
  *) echo "unknown book $BOOK"; exit 2;;
esac
case $BOOK in
  adventure-*) PREFIX=Adventure;;
  quest-*) PREFIX=Quest;;
esac
NAME=$PREFIX-${BOOK#*-}

export S6_BOOK=$BOOK
export S6_WORK=primary-v2-look/s9f3-$BOOK
export S6_DELIV=primary-v2-look/s9f3-delivery/Primary-Advantage-${NAME}_PDFX-1a.pdf
export S6_GATES=s9f3-$BOOK-gates
export S6_LOOK=$HOME/.cache/s9f3-$BOOK-look
export S6_MANIFEST=s9f3-$BOOK-manifest.txt
OLD_LOOK=$HOME/.cache/s9-$BOOK-look
eval "$(python3 -I -B $P/s6lib.py --shell)"
NEW_BOOK=$B_F/$B_PROJECT.pdf

echo "== $BOOK: the tower rebuild ($(date +%H:%M:%S))"
echo "book $BOOK, work $S6_WORK, delivered $S6_DELIV, gates $S6_GATES, look $S6_LOOK, manifest $S6_MANIFEST"
echo "the old look folder $OLD_LOOK, the new book $NEW_BOOK"

# The records of an earlier run of this book: the logs and exit files of the stages, the check
# results that the assembly reads, and the check record. A stage that did not run leaves no record.
GATES_DIR=$RUNS/$S6_GATES
mkdir -p "$GATES_DIR"
rm -f "$GATES_DIR"/run-P*.txt "$GATES_DIR"/check-P*-s6.txt "$GATES_DIR"/checks-s6.txt "$GATES_DIR"/html.txt "$GATES_DIR"/html.exit \
  "$GATES_DIR"/v*.txt "$GATES_DIR"/v*.exit "$GATES_DIR"/manifest.txt "$GATES_DIR"/assemble.txt "$GATES_DIR"/checks-wrapper-1.txt \
  "$GATES_DIR"/page-report.txt "$GATES_DIR"/scorebox-check.txt "$GATES_DIR"/held-digests-before.txt "$GATES_DIR"/held-digests-after.txt
echo "== $BOOK: the records of an earlier run are deleted from $GATES_DIR"

mkdir -p "$HOME/Desktop/print-ready/primary-v2-look/s9f3-delivery"
WORK_DIR=$HOME/Desktop/print-ready/$S6_WORK
KIT=dashboard/lib/document-wrapper/chibi-quest-styles.ts

# The held printer files before the build, as a read-only record. The record is compared with the
# record after the run, so the log proves that the run changed no other held file.
sha256sum "$HOME"/Desktop/print-ready/*_PDFX-1a.pdf | sed "s#$HOME/Desktop/print-ready/##" | sort -k2 > "$GATES_DIR/held-digests-before.txt"
echo "held printer files before the build: $(wc -l < "$GATES_DIR/held-digests-before.txt")"

# The Thai filter runs first, before any package is read. It prints the count of Thai characters in
# the filtered packages, and the files are the only package copies this role reads.
step filter bash $P/s6-pipeline.sh filter

# The html stage reads the print kit from the working tree, and the Green role of the round ran its
# mutant sweep on that file. The kit guard proves that the build used the committed kit, and the
# build stops there when the kit is not the committed one.
step html bash $P/s6-pipeline.sh html
bash $P/s9-fix2-kit-check.sh "$WORK_DIR" || { echo "STOP: the build did not use the committed kit"; exit 1; }
# The committed kit guard: the book HTML must hold the text of the committed kit, so that a mutant
# of the Green role cannot live in the build.
git -C $REPO show HEAD:$KIT > "$GATES_DIR/kit-head.ts"
KIT_GUARD=0
for html in "$WORK_DIR"/*.html; do
  python3 -I -B "$P/s9f3-kit-html-check.py" "$html" "$GATES_DIR/kit-head.ts" | tee "$GATES_DIR/kit-guard-$(basename "$html").txt"
  [ "${PIPESTATUS[0]}" = 0 ] || KIT_GUARD=1
done
if [ "$KIT_GUARD" != 0 ]; then
  echo "STOP: the build did not use the committed kit"
  exit 1
fi
KIT_BLOB=$(git -C $REPO rev-parse HEAD:$KIT)
echo "kit blob at the html stage $KIT_BLOB"

step pipeline bash $P/s6-pipeline.sh v01 v02 v03 v04 v05 v06 v07

# The manifest names the head of the build. The kit file must not change between the build and the
# manifest, so that the manifest and the book hold one kit state.
NOW_BLOB=$(git -C $REPO rev-parse HEAD:$KIT)
if [ "$NOW_BLOB" != "$KIT_BLOB" ]; then
  echo "STOP: the kit file changed between the build and the manifest ($KIT_BLOB then $NOW_BLOB)"
  exit 1
fi
echo "the kit file is unchanged between the build and the manifest"

step "look inputs" heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B make-s6-look.py"
# The blank table of the new book, for the judge notes (pages over 35 percent blank). It reads the
# page rasters only and prints counts.
step "blank table" heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s9-blank-table.py"

# The page comparison: reported, never a failure of a tower book, because rule B-4 changes the
# pages after the first changed lesson.
echo "== $BOOK: the page comparison ($(date +%H:%M:%S))"
COMPARE_OUT=$GATES_DIR/compare-look.txt
heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s9-compare-look.py $OLD_LOOK $S6_LOOK $GATES_DIR/page-digests.tsv" > "$COMPARE_OUT" 2>&1
CMP_RC=$?
cat "$COMPARE_OUT"
echo "the page comparison exit=$CMP_RC (reported: a tower book moves its pages by rule B-4)"

# The two extra reports of a book whose pages move. The before-region rule is a gate.
echo "== $BOOK: the report of the moved pages ($(date +%H:%M:%S))"
python3 -I -B - "$OLD_LOOK" "$S6_LOOK" "$NEW_BOOK" "$GATES_DIR/page-report.txt" <<'PY'
import hashlib
import json
import os
import re
import subprocess
import sys

from PIL import Image, ImageChops

old_look, new_look, new_pdf, out_path = sys.argv[1:5]
BAND_MAX = 110
GAP_MAX = 40


def load(folder):
    """The page count and the lesson ranges of a look folder."""
    index = json.load(open(os.path.join(folder, 'page-index.json'), encoding='utf-8'))
    ranges = {int(k): (int(v[0]), int(v[1])) for k, v in index['lesson_ranges'].items()}
    return index['pages'], ranges


def page_path(folder, page):
    """The path of the page raster of a look folder."""
    return os.path.join(folder, 'pages', 'page-%03d.png' % page)


def digest(folder, page):
    """The SHA-256 of the page raster."""
    with open(page_path(folder, page), 'rb') as handle:
        return hashlib.sha256(handle.read()).hexdigest()


def band(folder_a, folder_b, page):
    """The single band of the changed pixels of one page, or a failure line."""
    left = Image.open(page_path(folder_a, page)).convert('L')
    right = Image.open(page_path(folder_b, page)).convert('L')
    if left.size != right.size:
        return None, 'page %d: the page images differ in size %s and %s' % (page, left.size, right.size)
    diff = ImageChops.difference(left, right)
    width, height = diff.size
    data = list(diff.getdata())
    rows = [y for y in range(height) if any(data[y * width:(y + 1) * width])]
    if not rows:
        return None, 'page %d: the page images hold the same pixels but different digests' % page
    cols = [x for x in range(width) if any(data[y * width + x] for y in rows)]
    gaps = [b - a for a, b in zip(rows, rows[1:])]
    largest_gap = max(gaps) if gaps else 0
    split = largest_gap > GAP_MAX
    height_px = rows[-1] - rows[0] + 1
    text = 'x %d to %d, y %d to %d (span %d rows, largest gap %d rows)' % (cols[0], cols[-1], rows[0], rows[-1], height_px, largest_gap)
    if split or height_px > BAND_MAX:
        return None, 'page %d: the change is not one band of at most %d rows: %s' % (page, BAND_MAX, text)
    return text, None


old_pages, old_ranges = load(old_look)
new_pages, new_ranges = load(new_look)
lines = ['report (i): the page count of the old book %d, of the new book %d' % (old_pages, new_pages)]

text = subprocess.run(['pdftotext', new_pdf, '-'], capture_output=True, text=True).stdout
flat = [re.sub(r'\s+', ' ', page) for page in text.split('\f')[:new_pages]]
score = [page for page, body in enumerate(flat, 1) if 'MY SCORE' in body]
lines.append('the score box pages of the new book (%d): %s' % (len(score), ', '.join(map(str, score))))

old_counts = {number: end - start + 1 for number, (start, end) in old_ranges.items()}
new_counts = {number: end - start + 1 for number, (start, end) in new_ranges.items()}
moved = [number for number in sorted(old_counts) if old_counts[number] != new_counts.get(number)]
first = moved[0] if moved else None
lines.append('the lessons whose page count moved: %s' % (', '.join(map(str, moved)) if moved else 'none'))
lines.append('')

failures = []
if first:
    front = (1, old_ranges[1][0] - 1)
    old_end = old_ranges[first - 1][1] if first > 1 else 0
    new_end = new_ranges[first - 1][1] if first > 1 else 0
    region = (old_ranges[1][0], old_end)
    if old_end != new_end:
        failures.append('the pages before lesson %d end on page %d in the old book and %d in the new book' % (first, old_end, new_end))
    front_diff = [p for p in range(front[0], front[1] + 1) if digest(old_look, p) != digest(new_look, p)]
    lines.append('the front matter %d to %d: %d pages differ%s (reported: the table of contents names the start page of every lesson, so a moved lesson changes its pages)' % (
        front[0], front[1], len(front_diff), ' (' + ', '.join(map(str, front_diff)) + ')'))
else:
    region = (1, old_pages)

lines.append('report (ii): the before region: pages %d to %d (the old and the new book hold the same numbering there)' % region)
equal = 0
for page in range(region[0], region[1] + 1):
    same = digest(old_look, page) == digest(new_look, page)
    if page in score:
        if same:
            failures.append('the score box page %d is unchanged' % page)
            lines.append('score box page %d: UNCHANGED (a failure)' % page)
            continue
        text_band, problem = band(old_look, new_look, page)
        if problem:
            failures.append(problem)
            lines.append(problem)
        else:
            lines.append('score box page %d: changed in one band, %s' % (page, text_band))
        continue
    if same:
        equal += 1
    else:
        failures.append('page %d is not a score box page and differs' % page)
        lines.append('page %d: DIFFERS and it is not a score box page (a failure)' % page)
lines.append('the pages of the before region that are equal: %d of %d' % (equal, region[1] - region[0] + 1 - len([p for p in score if region[0] <= p <= region[1]])))
lines.append('')

if first:
    lines.append('report: the lessons from lesson %d and everything after, by page count per lesson range' % first)
    lines.append('lesson\told pages\tnew pages\told start\tnew start')
    for number in range(first, max(old_ranges) + 1):
        if number in old_ranges and number in new_ranges:
            lines.append('%d\t%d\t%d\t%d\t%d' % (number, old_counts[number], new_counts[number], old_ranges[number][0], new_ranges[number][0]))
    old_back = old_pages - old_ranges[max(old_ranges)][1]
    new_back = new_pages - new_ranges[max(new_ranges)][1]
    lines.append('back matter\t%d\t%d\t-' % (old_back, new_back))
    lines.append('the moved lessons: %s (reported, not judged)' % ', '.join('lesson %d %d to %d pages' % (n, old_counts[n], new_counts[n]) for n in moved))

lines.append('')
lines.append('RESULT: PASS' if not failures else 'RESULT: FAIL')
open(out_path, 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
sys.exit(1 if failures else 0)
PY
REPORT_RC=$?
# The heredoc wrote the report and the redirection above also captured it: read the record.
cat "$GATES_DIR/page-report.txt"
echo "the page report exit=$REPORT_RC"
[ "$REPORT_RC" = 0 ] || FAILED=$((FAILED + 1))

# The delivery and the checks. They run only when every build stage passed, so a broken build never
# replaces the held file.
if [ "$FAILED" = 0 ]; then
  echo "== $BOOK: the delivery and the gates ($(date +%H:%M:%S))"
  bash $P/s9f3-deliver-tower.sh "$BOOK"
  DEL_RC=$?
  echo "the delivery driver exit=$DEL_RC"
  [ "$DEL_RC" = 0 ] || FAILED=$((FAILED + 1))
else
  echo "STOP: a build stage failed. The delivery driver did not run and the held file keeps its bytes."
  FAILED=$((FAILED + 1))
fi

echo "$(date +%H:%M:%S) REBUILD_TOWER_DONE $BOOK"
echo "failed steps $FAILED"
[ "$FAILED" = 0 ] || exit 1
exit 0
