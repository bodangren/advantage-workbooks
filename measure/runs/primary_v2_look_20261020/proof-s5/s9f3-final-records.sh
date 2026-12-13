#!/usr/bin/env bash
# The final gate records of one book of the S9 fix round 3
# (track primary_v2_look_20261020, task S9.F3.4).
#
# The steps of the delivery write their output to the terminal. This script runs the same steps
# again and writes each record into the gate folder of the book, so that the committed evidence
# holds them.
#
# Usage: bash s9f3-final-records.sh <book>
set -uo pipefail
RUNS=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020
P=$RUNS/proof-s5
TMP_CHROME=/home/daniebo/.cache/tmp
heavy() { HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "$1"; }
BOOK=${1:?usage: s9f3-final-records.sh <book>   with book in the table of proof-s5/s6lib.py}
FAILED=0
# The book must be in the table of proof-s5/s6lib.py, because the gate folders and the manifest
# follow the name of the book.
S6_BOOK=$BOOK python3 -I -B -c "import sys; sys.path.insert(0, '$P'); import s6lib" || { echo "unknown book $BOOK"; exit 2; }

export S6_BOOK=$BOOK
export S6_WORK=primary-v2-look/s9f3-$BOOK
export S6_LOOK=$HOME/.cache/s9f3-$BOOK-look
export S6_GATES=s9f3-$BOOK-gates
export S6_MANIFEST=s9f3-$BOOK-manifest.txt
unset S6_DELIV
G=$RUNS/$S6_GATES
mkdir -p "$G"

echo "== $BOOK: the final gate records ($(date +%H:%M:%S))"
heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B checks-s6.py --v15" > "$G/v15-run.txt" 2>&1
rc=$?; echo "v15 exit=$rc"; [ "$rc" = 0 ] || FAILED=$((FAILED + 1))
heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s9-census.py" > "$G/v05-census.txt" 2>&1
rc=$?; echo "census exit=$rc"; [ "$rc" = 0 ] || FAILED=$((FAILED + 1))
heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s6-v06-v13-recheck.py" > "$G/v06-v13-recheck.txt" 2>&1
rc=$?; echo "v06 and v13 exit=$rc"; [ "$rc" = 0 ] || FAILED=$((FAILED + 1))
bash $P/s6-v12-live.sh > "$G/v12-live.txt" 2>&1
rc=$?; echo "v12 exit=$rc"; [ "$rc" = 0 ] || FAILED=$((FAILED + 1))
if [ -f "$P/s9-lone-box-count.py" ]; then
  heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s9-lone-box-count.py $HOME/.cache/s9f3-$BOOK-look" > "$G/lone-box-count.txt" 2>&1
  rc=$?; echo "the lone box counter exit=$rc"; [ "$rc" = 0 ] || FAILED=$((FAILED + 1))
else
  echo "the lone box counter is not on disk yet. The tower session writes it (gate F3-G4)."
fi
echo "$(date +%H:%M:%S) RECORDS_DONE $BOOK"
echo "failed steps $FAILED"
[ "$FAILED" = 0 ] || exit 1
exit 0
