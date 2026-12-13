#!/usr/bin/env bash
# The score box recheck of the fix round 4 (track primary_v2_look_20261020, task S9.F4, finding R-A5).
#
# Runs proof-s5/s9f3-scorebox-check.py on the held printer file and on the superseded round 2 file of
# each of the 11 chibi-quest books, with the lesson count read from the lesson packages. A held file
# must exit 0 (14 matches); a round 2 file must exit 1 (14 mismatches: its box prints "/ 5").
#
# Usage: bash s9f4-scorebox-recheck.sh <out-folder>
set -uo pipefail
P=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020/proof-s5
OUT=${1:?usage: s9f4-scorebox-recheck.sh <out-folder>}
PR=$HOME/Desktop/print-ready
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
for book in quest-5 quest-6.1 quest-6.2 adventure-7.1 adventure-7.2 adventure-8.1 adventure-8.2 adventure-8.3 adventure-9.1 adventure-9.2 adventure-9.3; do
  name=Primary-Advantage-${book^}
  for kind in held superseded; do
    if [ "$kind" = held ]; then file=$PR/${name}_PDFX-1a.pdf; want=0; else file=$PR/primary-v2-look/s9f3-superseded/${name}_PDFX-1a.round2.pdf; want=1; fi
    {
      echo "the $kind file $(basename "$file")"
      pages=$(pages_of "$file")
      echo "the score box pages: $pages"
      python3 -I -B $P/s9f3-scorebox-check.py --book "$book" "$file" $pages
      rc=$?
      echo "exit=$rc expected=$want"
      [ "$rc" = "$want" ] || echo "UNEXPECTED EXIT"
    } > "$OUT/$book-$kind.txt" 2>&1
    tail -3 "$OUT/$book-$kind.txt" | tr '\n' ' '; echo
    grep -q "UNEXPECTED EXIT" "$OUT/$book-$kind.txt" && bad=$((bad + 1))
  done
done
echo "unexpected results: $bad"
[ "$bad" = 0 ]
