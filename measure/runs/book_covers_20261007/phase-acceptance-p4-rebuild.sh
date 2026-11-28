#!/usr/bin/env bash
# Acceptance P4: rebuild the 11 covers from the audited head code into a scratch folder (not assets/, not print-ready).
# Usage: heavy-run.sh bash phase-acceptance-p4-rebuild.sh <clone dir> <out dir>
# No shell redirection: the output of each call goes to the tool result.
set -u
CLONE="$1"
OUT="$2"
mkdir -p "$OUT/png" "$OUT/print"
cd "$CLONE/dashboard" || exit 9
fail=0
for book in quest-5 quest-6.1 quest-6.2 adventure-7.1 adventure-7.2 adventure-8.1 adventure-8.2 adventure-8.3 adventure-9.1 adventure-9.2 adventure-9.3; do
  npx tsx scripts/covers/make-cover.ts "$book" --front --back --out-dir "$OUT/png"
  a=$?
  npx tsx scripts/covers/make-cover.ts "$book" --print --out-dir "$OUT/print"
  b=$?
  echo "RESULT $book png_exit=$a print_exit=$b"
  if [ "$a" -ne 0 ] || [ "$b" -ne 0 ]; then fail=1; fi
done
echo "rebuild fail=$fail"
exit "$fail"
