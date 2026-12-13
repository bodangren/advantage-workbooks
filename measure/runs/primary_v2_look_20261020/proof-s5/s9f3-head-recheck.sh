#!/usr/bin/env bash
# The head recheck of the round 3 build of one book (track primary_v2_look_20261020, task S9.F3.4).
#
# Another role can commit a product file after a build. The check P8 then fails, because the render
# scope changed between the head of the manifest and the head of the check. This script proves that
# the change does not move the printed page of the book: it renders the book HTML again at the
# current head into a scratch folder, and compares the three HTML files with the files of the
# delivered build. Byte-equal HTML means the delivered book holds the content of the current head.
#
# The script writes the comparison into the gate folder of the book.
#
# Usage: bash s9f3-head-recheck.sh <book>
set -uo pipefail
RUNS=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020
P=$RUNS/proof-s5
BOOK=${1:?usage: s9f3-head-recheck.sh <book>   with book in the table of proof-s5/s6lib.py}
# The book must be in the table of proof-s5/s6lib.py, because the gate folder follows its name.
S6_BOOK=$BOOK python3 -I -B -c "import sys; sys.path.insert(0, '$P'); import s6lib" || { echo "unknown book $BOOK"; exit 2; }
DELIV_WORK=$HOME/Desktop/print-ready/primary-v2-look/s9f3-$BOOK
VERIFY_WORK=$HOME/Desktop/print-ready/primary-v2-look/s9f3-verify-$BOOK
G=$RUNS/s9f3-$BOOK-gates
mkdir -p "$G"
OUT=$G/head-recheck.txt

export S6_BOOK=$BOOK
export S6_WORK=primary-v2-look/s9f3-verify-$BOOK
export S6_GATES=s9f3-verify-$BOOK-gates
export S6_MANIFEST=s9f3-verify-$BOOK-manifest.txt
unset S6_DELIV

(
  echo "== $BOOK: the head recheck ($(date +%H:%M:%S))"
  echo "the head at the recheck $(git -C /home/daniebo/Desktop/Workbooks rev-parse HEAD)"
  echo "the delivered build $DELIV_WORK"
  echo "the scratch build $VERIFY_WORK"

  echo "== the Thai filter (first, before any read)"
  bash $P/s6-pipeline.sh filter
  echo "filter exit=$?"

  echo "== the html stage at the current head"
  bash $P/s6-pipeline.sh html
  rc=$?
  echo "html exit=$rc"
  if [ "$rc" != 0 ]; then echo "RESULT: FAIL (the html stage failed)"; exit 1; fi

  echo "== the digest of the three HTML files of each build"
  SAME=0
  DIFF=0
  for html in $(ls "$DELIV_WORK"/*.html | xargs -n1 basename); do
    a=$(sha256sum "$DELIV_WORK/$html" | cut -d' ' -f1)
    b=$(sha256sum "$VERIFY_WORK/$html" 2>/dev/null | cut -d' ' -f1)
    if [ -n "$b" ] && [ "$a" = "$b" ]; then
      echo "$html: byte-equal $a"
      SAME=$((SAME + 1))
    else
      echo "$html: DIFFERS (delivered $a, current head ${b:-missing})"
      DIFF=$((DIFF + 1))
    fi
  done
  echo "the HTML files byte-equal $SAME, different $DIFF"
  if [ "$DIFF" = 0 ] && [ "$SAME" = 3 ]; then
    echo "RESULT: PASS (the delivered book holds the content of the current head)"
    exit 0
  fi
  echo "RESULT: FAIL (the delivered book does not hold the content of the current head)"
  exit 1
) > "$OUT" 2>&1
rc=$?
cat "$OUT"
echo "$(date +%H:%M:%S) HEAD_RECHECK_DONE $BOOK exit=$rc"
exit $rc
