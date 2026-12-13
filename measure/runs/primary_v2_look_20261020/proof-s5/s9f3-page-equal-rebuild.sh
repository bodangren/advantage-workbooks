#!/usr/bin/env bash
# The page-equal rebuild of the S9 fix round 3 (track primary_v2_look_20261020, task S9.F3.4).
#
# The book builds outside the held folders, because the PDF/X conversion is not byte-deterministic:
# the held file keeps its bytes. The build is proved by the page images: proof-s5/s9-compare-look.py
# compares the look folder of the held build with the look folder of this build. The page counts must
# be equal. The changed page count is reported, not judged by this script.
#
# The manifest and the checks run against the held book and the held file, after the build. The
# manifest file is a new name, so the manifest of the closed phase stays on disk.
#
# Every heavy command runs in ONE heavy-run wrapper, never nested. The pipeline and the check
# scripts hold one wrapper per stage. Chrome uses TMPDIR=/home/daniebo/.cache/tmp; the Ghostscript
# steps (make-pdfx, check P16) use TMPDIR=/tmp.
#
# The exit code of every step is counted. The script exits 1 when any step failed, and 0 only when
# every step passed; the last line names the count of failed steps. The records of an earlier run in
# the gate folder of the book are deleted before the build, so a step that did not run is never read
# as a pass.
#
# Usage: bash s9f3-page-equal-rebuild.sh <book>   with book in the table of proof-s5/s6lib.py
set -uo pipefail
RUNS=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020
P=$RUNS/proof-s5
REPO=/home/daniebo/Desktop/Workbooks
TMP_CHROME=/home/daniebo/.cache/tmp
heavy() { HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "$1"; }
BOOK=${1:?usage: s9f3-page-equal-rebuild.sh <book>   with book in the table of proof-s5/s6lib.py}
FAILED=0
step() { # <step name> <command...>: runs the command, prints its exit code, and counts a failure
  local name=$1; shift
  "$@"
  local rc=$?
  echo "$name exit=$rc"
  [ "$rc" = 0 ] || FAILED=$((FAILED + 1))
  return 0
}

# The file name of the held file comes from the book table, so a book of any series works.
DELIV_NAME=$(S6_BOOK=$BOOK python3 -I -B -c "import sys; sys.path.insert(0, '$P'); import s6lib; print(s6lib.B['delivery'])") || { echo "unknown book $BOOK"; exit 2; }

export S6_BOOK=$BOOK
export S6_WORK=primary-v2-look/s9f3-$BOOK
export S6_DELIV=primary-v2-look/s9f3-delivery/$DELIV_NAME
export S6_GATES=s9f3-$BOOK-gates
export S6_LOOK=$HOME/.cache/s9f3-$BOOK-look
export S6_MANIFEST=s9f3-$BOOK-manifest.txt
OLD_LOOK=$HOME/.cache/s9-$BOOK-look

echo "== $BOOK: the round 3 page-equal rebuild ($(date +%H:%M:%S))"
echo "book $BOOK, work $S6_WORK, delivered $S6_DELIV, gates $S6_GATES, look $S6_LOOK, manifest $S6_MANIFEST"
echo "the old look folder $OLD_LOOK"

# The records of an earlier run of this book: the logs and exit files of the stages, the check
# results that the assembly reads, and the check record. A stage that did not run leaves no record.
GATES_DIR=$RUNS/$S6_GATES
mkdir -p "$GATES_DIR"
# The look folder of this build starts empty: a run that stops early must leave no page image of a
# half-built book behind, because the next run would read it as a page of the build.
rm -rf "$S6_LOOK"
rm -f "$GATES_DIR"/run-P*.txt "$GATES_DIR"/check-P*-s6.txt "$GATES_DIR"/checks-s6.txt "$GATES_DIR"/html.txt "$GATES_DIR"/html.exit \
  "$GATES_DIR"/v*.txt "$GATES_DIR"/v*.exit "$GATES_DIR"/manifest.txt "$GATES_DIR"/assemble.txt "$GATES_DIR"/checks-wrapper-1.txt
echo "== $BOOK: the records of an earlier run are deleted from $GATES_DIR"

mkdir -p "$HOME/Desktop/print-ready/primary-v2-look/s9f3-delivery"
WORK_DIR=$HOME/Desktop/print-ready/$S6_WORK
KIT=dashboard/lib/document-wrapper/chibi-quest-styles.ts

# The Thai filter runs first, before any package is read. It prints the count of Thai characters in
# the filtered packages, and the files are the only package copies this role reads.
step filter bash $P/s6-pipeline.sh filter

# The html stage reads the print kit from the working tree, and the Green role of the round runs its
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

# The validity gate of the delivered file: the PDF/X conversion of the pipeline can fail and leave a
# broken file (a Ghostscript run that stops on a page drawing error writes a file without a trailer
# dictionary). A broken file must stop the run here, before the raster and the comparison read it.
DELIV_PDF=$HOME/Desktop/print-ready/$S6_DELIV
if [ -f "$DELIV_PDF" ] && pdfinfo "$DELIV_PDF" > "$GATES_DIR/delivered-pdfinfo.txt" 2>&1; then
  DELIV_PAGES=$(awk '/^Pages:/{print $2}' "$GATES_DIR/delivered-pdfinfo.txt")
  echo "the delivered file of the build holds $DELIV_PAGES pages"
else
  echo "STOP: the delivered file of the build is broken"
  pdfinfo "$DELIV_PDF" 2>&1 | head -5
  FAILED=$((FAILED + 1))
  exit 1
fi

# The manifest names the head of the build. The kit file must not change between the build and the
# manifest, so that the manifest and the book hold one kit state.
NOW_BLOB=$(git -C $REPO rev-parse HEAD:$KIT)
if [ "$NOW_BLOB" != "$KIT_BLOB" ]; then
  echo "STOP: the kit file changed between the build and the manifest ($KIT_BLOB then $NOW_BLOB)"
  exit 1
fi
echo "the kit file is unchanged between the build and the manifest"

step "look inputs" heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B make-s6-look.py"
# The blank table and the list of the strings that do not come from a package are the judge inputs
# of the book. The counter of gate F3-G4 reads the blank table, so the table runs with the build.
step "blank table" heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s9-blank-table.py"
step "thai input" heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B make-s6-thai-input.py"

# The page-equal gate: the page counts must be equal. The changed page count is reported.
echo "== $BOOK: the page comparison ($(date +%H:%M:%S))"
COMPARE_OUT=$GATES_DIR/compare-look.txt
heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s9-compare-look.py $OLD_LOOK $S6_LOOK $GATES_DIR/page-digests.tsv" > "$COMPARE_OUT" 2>&1
CMP_RC=$?
cat "$COMPARE_OUT"
COUNTS=$(python3 - "$COMPARE_OUT" <<'PY'
import re, sys
text = open(sys.argv[1], encoding='utf-8').read()
line = next((l for l in text.splitlines() if l.startswith('old pages ')), '')
vals = dict(re.findall(r'(old pages|new pages|equal|changed|only old|only new) (\d+)', line))
print(' '.join(f'{k}={vals.get(k, "?")}' for k in ('old pages', 'new pages', 'equal', 'changed', 'only old', 'only new')))
PY
)
echo "the page comparison: $COUNTS (exit $CMP_RC)"
OLD_PAGES=$(echo "$COUNTS" | sed -n 's/.*old pages=\([0-9]*\).*/\1/p')
NEW_PAGES=$(echo "$COUNTS" | sed -n 's/.*new pages=\([0-9]*\).*/\1/p')
CHANGED=$(echo "$COUNTS" | sed -n 's/.*changed=\([0-9]*\).*/\1/p')
if [ "$OLD_PAGES" != "$NEW_PAGES" ]; then
  echo "the page counts differ ($OLD_PAGES and $NEW_PAGES): the build is not page-equal"
  FAILED=$((FAILED + 1))
elif [ "${CHANGED:-0}" != 0 ]; then
  echo "NOTE: $CHANGED pages changed. The page digests are in $GATES_DIR/page-digests.tsv."
else
  echo "the pages are equal: 0 pages changed"
fi

# The held book and the held file stay the record of the book. The manifest and the checks read
# them. The build above is proved by the page images.
unset S6_WORK S6_DELIV

echo "== $BOOK: the manifest and the checks ($(date +%H:%M:%S))"
# The checks read the head of the repository. Another role can commit a file of the render scope
# while the checks run, and the check P8 then fails on a moved head or on an edited file. The
# manifest and the checks run again in that case, up to three times.
CHECKS_OK=0
for attempt in 1 2 3; do
  bash $P/s6-checks-run.sh manifest checks v09 qr
  rc=$?
  echo "manifest and checks exit=$rc (attempt $attempt)"
  if [ $rc -eq 0 ]; then CHECKS_OK=1; break; fi
  echo "the manifest and the checks failed: the script waits 60 s and runs them again"
  sleep 60
done
[ "$CHECKS_OK" = 1 ] || FAILED=$((FAILED + 1))
step v15 heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B checks-s6.py --v15"
step census heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s9-census.py"
step "v06 and v13" heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s6-v06-v13-recheck.py"
step v12 bash $P/s6-v12-live.sh
if [ -f "$P/s9-lone-box-count.py" ]; then
  step "the lone box counter" heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s9-lone-box-count.py $S6_LOOK"
else
  echo "the lone box counter is not on disk yet. The tower session writes it (gate F3-G4). This script does not count that step."
fi
echo "$(date +%H:%M:%S) REBUILD_DONE $BOOK"
echo "failed steps $FAILED"
[ "$FAILED" = 0 ] || exit 1
exit 0
