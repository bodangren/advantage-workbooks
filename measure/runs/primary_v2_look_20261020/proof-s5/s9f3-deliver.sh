#!/usr/bin/env bash
# The delivery of the S9 fix round 3 for one book of this session
# (track primary_v2_look_20261020, task S9.F3.4).
#
# The rebuild of proof-s5/s9f3-page-equal-rebuild.sh writes the new PDF/X-1a file into the delivery
# folder of the round, so that the held file keeps its bytes until a person replaces it. This script
# replaces the held file with the file of the round, keeps the bytes of the old held file in the
# folder primary-v2-look/s9f3-superseded, and then runs the manifest and the 21 checks against the
# new held file and the new build, so that the record of the book names the file that ships.
#
# The held file keeps its name without a date. No print order, no spend, no deploy, no database
# write runs here.
#
# Usage: bash s9f3-deliver.sh <book>   with book in adventure-8.1 adventure-8.3 adventure-9.2
set -uo pipefail
RUNS=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020
P=$RUNS/proof-s5
REPO=/home/daniebo/Desktop/Workbooks
PRINT_READY=$HOME/Desktop/print-ready
TMP_CHROME=/home/daniebo/.cache/tmp
heavy() { HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "$1"; }
BOOK=${1:?usage: s9f3-deliver.sh <book>   with book in the table of proof-s5/s6lib.py}
FAILED=0
step() { local name=$1; shift; "$@"; local rc=$?; echo "$name exit=$rc"; [ "$rc" = 0 ] || FAILED=$((FAILED + 1)); return 0; }

# The file name of the held file comes from the book table, so a book of any series works.
DELIV_NAME=$(S6_BOOK=$BOOK python3 -I -B -c "import sys; sys.path.insert(0, '$P'); import s6lib; print(s6lib.B['delivery'])") || { echo "unknown book $BOOK"; exit 2; }

HELD=$PRINT_READY/$DELIV_NAME
NEW=$PRINT_READY/primary-v2-look/s9f3-delivery/$DELIV_NAME
SUPER=$PRINT_READY/primary-v2-look/s9f3-superseded

echo "== $BOOK: the delivery of the round 3 build ($(date +%H:%M:%S))"
echo "the new file $NEW"
echo "the held file $HELD"
if [ ! -f "$NEW" ]; then echo "STOP: the build of the round is not on disk"; exit 1; fi
if [ ! -f "$HELD" ]; then echo "STOP: the held file is not on disk"; exit 1; fi
# The file of the round must be a readable PDF. A broken file of a failed PDF/X conversion never
# replaces the held file.
if ! pdfinfo "$NEW" > /dev/null 2>&1; then
  echo "STOP: the file of the round is a broken PDF"
  pdfinfo "$NEW" 2>&1 | head -5
  exit 1
fi
echo "the file of the round holds $(pdfinfo "$NEW" | awk '/^Pages:/{print $2}') pages"

OLD_DIGEST=$(sha256sum "$HELD" | cut -d' ' -f1)
NEW_DIGEST=$(sha256sum "$NEW" | cut -d' ' -f1)
echo "the digest of the held file $OLD_DIGEST"
echo "the digest of the file of the round $NEW_DIGEST"
if [ "$OLD_DIGEST" = "$NEW_DIGEST" ]; then
  echo "the two files hold the same bytes: the held file is already the file of the round"
else
  mkdir -p "$SUPER"
  cp -p "$HELD" "$SUPER/${DELIV_NAME%.pdf}.round2.pdf"
  cp -p "$NEW" "$HELD"
  NOW_DIGEST=$(sha256sum "$HELD" | cut -d' ' -f1)
  echo "the held file is replaced: the digest is now $NOW_DIGEST"
  if [ "$NOW_DIGEST" != "$NEW_DIGEST" ]; then
    echo "STOP: the copy of the held file does not match the file of the round"
    exit 1
  fi
fi

export S6_BOOK=$BOOK
export S6_WORK=primary-v2-look/s9f3-$BOOK
export S6_LOOK=$HOME/.cache/s9f3-$BOOK-look
export S6_GATES=s9f3-$BOOK-gates
export S6_MANIFEST=s9f3-$BOOK-manifest.txt
unset S6_DELIV

echo "== $BOOK: the manifest and the checks against the new held file ($(date +%H:%M:%S))"
CHECKS_OK=0
for attempt in 1 2 3; do
  bash $P/s6-checks-run.sh manifest checks v09 qr
  rc=$?
  echo "manifest and checks exit=$rc (attempt $attempt)"
  if [ "$rc" = 0 ]; then CHECKS_OK=1; break; fi
  echo "the manifest and the checks failed: the script waits 60 s and runs them again"
  sleep 60
done
[ "$CHECKS_OK" = 1 ] || FAILED=$((FAILED + 1))
step v15 heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B checks-s6.py --v15"
step census heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s9-census.py"
step "v06 and v13" heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s6-v06-v13-recheck.py"
step v12 bash $P/s6-v12-live.sh
echo "$(date +%H:%M:%S) DELIVER_DONE $BOOK"
echo "failed steps $FAILED"
[ "$FAILED" = 0 ] || exit 1
exit 0
