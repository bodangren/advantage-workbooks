#!/usr/bin/env bash
# The tower delivery of the S9 fix round 3 (track primary_v2_look_20261020, task S9.F3).
#
# This is a copy of proof-s5/s9f3-deliver.sh for the tower books: it accepts adventure-9.3,
# adventure-9.1, adventure-8.2, adventure-7.2, quest-6.2, quest-6.1 and (later) quest-5, and it
# writes the final gate records and the score box control into the gate folder. The delivery rule is
# the old one: the held file keeps its name with no date, the bytes of the old held file go to
# primary-v2-look/s9f3-superseded, and the manifest and the checks run against the new held file
# and the new build folder.
#
# The checks read the new build folder through S6_WORK, because the tower book moves its pages:
# the held build folder of the earlier build (s9-<book>) holds the old book, and its P17, P20 and
# V15 fail. The manifest names the new build folder and the new held file. The old held build
# folder stays on disk as the record of the old book; this script does not touch it.
#
# No print order, no spend, no deploy, no database write runs here.
#
# Every heavy command runs in ONE heavy-run wrapper, never nested. Chrome uses
# TMPDIR=/home/daniebo/.cache/tmp; the Ghostscript step (P16) uses /tmp inside the check script.
#
# Usage: bash s9f3-deliver-tower.sh <book>
set -uo pipefail
RUNS=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020
P=$RUNS/proof-s5
REPO=/home/daniebo/Desktop/Workbooks
PRINT_READY=$HOME/Desktop/print-ready
TMP_CHROME=/home/daniebo/.cache/tmp
heavy() { HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "$1"; }
BOOK=${1:?usage: s9f3-deliver-tower.sh adventure-9.3|adventure-9.1|adventure-8.2|adventure-7.2|quest-6.2|quest-6.1|quest-5}
FAILED=0
step() { local name=$1; shift; "$@"; local rc=$?; echo "$name exit=$rc"; [ "$rc" = 0 ] || FAILED=$((FAILED + 1)); return 0; }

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
export S6_GATES=s9f3-$BOOK-gates
export S6_MANIFEST=s9f3-$BOOK-manifest.txt
export S6_LOOK=$HOME/.cache/s9f3-$BOOK-look
G=$RUNS/$S6_GATES
mkdir -p "$G"

HELD=$PRINT_READY/Primary-Advantage-${NAME}_PDFX-1a.pdf
NEW=$PRINT_READY/primary-v2-look/s9f3-delivery/Primary-Advantage-${NAME}_PDFX-1a.pdf
SUPER=$PRINT_READY/primary-v2-look/s9f3-superseded

echo "== $BOOK: the delivery of the tower build ($(date +%H:%M:%S))"
echo "the new file $NEW"
echo "the held file $HELD"
if [ ! -f "$NEW" ]; then echo "STOP: the build of the round is not on disk"; exit 1; fi
if [ ! -f "$HELD" ]; then echo "STOP: the held file is not on disk"; exit 1; fi

OLD_DIGEST=$(sha256sum "$HELD" | cut -d' ' -f1)
NEW_DIGEST=$(sha256sum "$NEW" | cut -d' ' -f1)
echo "the digest of the held file $OLD_DIGEST"
echo "the digest of the file of the round $NEW_DIGEST"
if [ "$OLD_DIGEST" = "$NEW_DIGEST" ]; then
  echo "the two files hold the same bytes: the held file is already the file of the round"
else
  mkdir -p "$SUPER"
  KEEP=$SUPER/Primary-Advantage-${NAME}_PDFX-1a.round2.pdf
  n=2
  while [ -f "$KEEP" ]; do
    if [ "$(sha256sum "$KEEP" | cut -d' ' -f1)" = "$OLD_DIGEST" ]; then break; fi
    n=$((n + 1)); KEEP=$SUPER/Primary-Advantage-${NAME}_PDFX-1a.round2-${n}.pdf
  done
  [ -f "$KEEP" ] || cp -p "$HELD" "$KEEP"
  echo "the old held file is kept at $KEEP"
  cp -p "$NEW" "$HELD"
  NOW_DIGEST=$(sha256sum "$HELD" | cut -d' ' -f1)
  echo "the held file is replaced: the digest is now $NOW_DIGEST"
  if [ "$NOW_DIGEST" != "$NEW_DIGEST" ]; then
    echo "STOP: the copy of the held file does not match the file of the round"
    exit 1
  fi
fi

# The env of the checks: the new build folder through S6_WORK, the held file through the table
# default (S6_DELIV is unset). The look folder and the manifest are the names of the round.
unset S6_DELIV
eval "$(python3 -I -B $P/s6lib.py --shell)"
NEW_BOOK=$B_F/$B_PROJECT.pdf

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

echo "== $BOOK: the final gate records ($(date +%H:%M:%S))"
heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B checks-s6.py --v15" > "$G/v15-run.txt" 2>&1
rc=$?; echo "v15 exit=$rc"; [ "$rc" = 0 ] || FAILED=$((FAILED + 1))
heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s9-census.py" > "$G/v05-census.txt" 2>&1
rc=$?; echo "census exit=$rc"; [ "$rc" = 0 ] || FAILED=$((FAILED + 1))
heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s6-v06-v13-recheck.py" > "$G/v06-v13-recheck.txt" 2>&1
rc=$?; echo "v06 and v13 exit=$rc"; [ "$rc" = 0 ] || FAILED=$((FAILED + 1))
bash $P/s6-v12-live.sh > "$G/v12-live.txt" 2>&1
rc=$?; echo "v12 exit=$rc"; [ "$rc" = 0 ] || FAILED=$((FAILED + 1))

# The score box control of the changed score box pages of the delivered file. The N11 change of the
# round makes the total of the score box follow the number of questions of the lesson.
echo "== $BOOK: the score box control ($(date +%H:%M:%S))"
SCORE_PAGES=$(python3 -I -B - "$NEW_BOOK" <<'PY'
import re
import subprocess
import sys

out = subprocess.run(['pdftotext', sys.argv[1], '-'], capture_output=True, text=True).stdout
pages = [str(number) for number, body in enumerate(out.split('\f'), 1) if 'MY SCORE' in re.sub(r'\s+', ' ', body)]
print(' '.join(pages))
PY
)
echo "the score box pages of the delivered book: $(echo "$SCORE_PAGES" | wc -w)"
{
  echo "the score box of the changed pages of the delivered file of ${NAME}"
  echo "the file $HELD"
  echo "the score box pages: $SCORE_PAGES"
  python3 -I -B $P/s9f3-scorebox-check.py --book $BOOK "$HELD" $SCORE_PAGES
} > "$G/scorebox-check.txt" 2>&1
rc=$?
cat "$G/scorebox-check.txt"
echo "score box control exit=$rc"
[ "$rc" = 0 ] || FAILED=$((FAILED + 1))

sha256sum "$PRINT_READY"/*_PDFX-1a.pdf | sed "s#$PRINT_READY/##" | sort -k2 > "$G/held-digests-after.txt"
echo "held printer files after the build: $(wc -l < "$G/held-digests-after.txt")"

echo "$(date +%H:%M:%S) DELIVER_TOWER_DONE $BOOK"
echo "failed steps $FAILED"
[ "$FAILED" = 0 ] || exit 1
exit 0
