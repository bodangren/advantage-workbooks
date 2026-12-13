#!/usr/bin/env bash
# The score box recheck of the fix round 4 (track primary_v2_look_20261020, task S9.F4, findings R-A5 and R2-A3).
#
# Runs proof-s5/s9f3-scorebox-check.py on the held printer file and on the superseded round 2 file of
# each of the 11 chibi-quest books, with the lesson count read from the lesson packages. A held file
# must exit 0 with exactly 14 matches and 0 mismatches. A round 2 file must exit 1 with exactly 14
# mismatches and 0 matches (its box prints "/ 5"). Any other exit code or count is an unexpected
# result, and the driver exits 1. The driver also needs exactly 14 score box pages in each file.
#
# Usage: bash s9f4-scorebox-recheck.sh <out-folder>
# Optional environment (the control cases use it; the defaults are the real files):
#   S9F4_BOOKS            the books to check, separated by spaces
#   S9F4_HELD_DIR         the folder of the held printer files
#   S9F4_SUPERSEDED_DIR   the folder of the round 2 files
set -uo pipefail
P=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020/proof-s5
OUT=${1:?usage: s9f4-scorebox-recheck.sh <out-folder>}
PR=$HOME/Desktop/print-ready
BOOKS=${S9F4_BOOKS:-"quest-5 quest-6.1 quest-6.2 adventure-7.1 adventure-7.2 adventure-8.1 adventure-8.2 adventure-8.3 adventure-9.1 adventure-9.2 adventure-9.3"}
HELD_DIR=${S9F4_HELD_DIR:-$PR}
SUPERSEDED_DIR=${S9F4_SUPERSEDED_DIR:-$PR/primary-v2-look/s9f3-superseded}
mkdir -p "$OUT"
pages_of() {
  python3 -I -B - "$1" <<'PY'
import re
import subprocess
import sys

out = subprocess.run(['pdftotext', sys.argv[1], '-'], capture_output=True, text=True).stdout
print(' '.join(str(n) for n, body in enumerate(out.split('\f'), 1) if 'MY SCORE' in re.sub(r'\s+', ' ', body)))
PY
}
bad=0
runs=0
for book in $BOOKS; do
  name=Primary-Advantage-${book^}
  for kind in held superseded; do
    if [ "$kind" = held ]; then
      file=$HELD_DIR/${name}_PDFX-1a.pdf; want_rc=0; want_matches=14; want_bad=0
    else
      file=$SUPERSEDED_DIR/${name}_PDFX-1a.round2.pdf; want_rc=1; want_matches=0; want_bad=14
    fi
    runs=$((runs + 1))
    {
      echo "the $kind file $(basename "$file")"
      pages=$(pages_of "$file")
      echo "the score box pages: $pages (count $(echo "$pages" | wc -w))"
      python3 -I -B $P/s9f3-scorebox-check.py --book "$book" "$file" $pages
      rc=$?
      echo "exit=$rc expected=$want_rc"
    } > "$OUT/$book-$kind.txt" 2>&1
    # Read the result line and the exit line back from the record: exact counts, not "some".
    line=$(grep -E '^lessons [0-9]+, pages [0-9]+, matches [0-9]+, mismatches [0-9]+$' "$OUT/$book-$kind.txt" | tail -1)
    rc=$(sed -n 's/^exit=\([0-9]*\) expected=.*/\1/p' "$OUT/$book-$kind.txt" | tail -1)
    want_line="lessons 14, pages 14, matches $want_matches, mismatches $want_bad"
    if [ "$rc" = "$want_rc" ] && [ "$line" = "$want_line" ]; then
      echo "RESULT AS EXPECTED: exit $rc, $want_line" >> "$OUT/$book-$kind.txt"
    else
      echo "UNEXPECTED RESULT: exit '$rc' (want $want_rc), result line '$line' (want '$want_line')" >> "$OUT/$book-$kind.txt"
      bad=$((bad + 1))
    fi
    echo "$book $kind: $(sed -n '2p' "$OUT/$book-$kind.txt" | sed 's/the score box pages: //')"
    tail -3 "$OUT/$book-$kind.txt" | tr '\n' ' '; echo
  done
done
echo "runs: $runs, unexpected results: $bad"
[ "$runs" -gt 0 ] && [ "$bad" = 0 ]
