#!/usr/bin/env bash
# Final acceptance of book_covers_20261007: rebuild the five older books into a cache folder,
# and run make-pdfx.ts --check on the 11 handoff PDFs, the 2 live October PDFs, and the 5 rebuilt PDFs.
# Run in ONE heavy-run: HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash heavy-run.sh -c 'bash <this file>'
# Writes only under /home/daniebo/.cache/covers-final/. No Thai in the output (the scripts print file names only).
set -u
OUT=/home/daniebo/.cache/covers-final/older
HANDOFF=/home/daniebo/Desktop/handoff/levels-5-9-covers-2026-11-28/print
LIVE=/home/daniebo/Desktop/print-ready
cd /home/daniebo/Desktop/Workbooks/dashboard || exit 90
mkdir -p "$OUT"
fail=0
for b in origins-1 origins-2 origins-3.1 origins-3.2 quest-4; do
  npx tsx scripts/covers/make-cover.ts "$b" --front --back --out-dir "$OUT"
  rc=$?
  echo "REBUILD png $b exit $rc"
  [ $rc -ne 0 ] && fail=$((fail+1))
  npx tsx scripts/covers/make-cover.ts "$b" --print --out-dir "$OUT"
  rc=$?
  echo "REBUILD print $b exit $rc"
  [ $rc -ne 0 ] && fail=$((fail+1))
done
for f in "$HANDOFF"/*.pdf "$LIVE/Primary-Advantage-Origins-3.2-Cover_PDFX-1a.pdf" "$LIVE/Primary-Advantage-Quest-4-Cover_PDFX-1a.pdf" "$OUT"/Primary-Advantage-*-Cover_PDFX-1a.pdf; do
  npx tsx scripts/print/make-pdfx.ts "$f" --check
  rc=$?
  echo "CHECK $(basename "$f") exit $rc"
  [ $rc -ne 0 ] && fail=$((fail+1))
done
echo "TOTAL failures: $fail"
exit $fail
