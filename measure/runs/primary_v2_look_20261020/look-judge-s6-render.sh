#!/usr/bin/env bash
# Look judge S6 (track primary_v2_look_20261020, gate S6-V10): render selected pages of the new and the old
# Quest 5 book at one dpi into a scratch cache outside the repository. Read only; it writes no repo file.
# Usage: look-judge-s6-render.sh <dpi> <outdir> <new-pages-csv> <old-pages-csv>
set -u
DPI="$1"; OUT="$2"; NEWP="$3"; OLDP="$4"
NEW="$HOME/Desktop/print-ready/Primary-Advantage-Quest-5_PDFX-1a.pdf"
OLD="$HOME/.cache/s6-look/old-pre-fix/Primary-Advantage-Quest-5_PDFX-1a.pdf"
mkdir -p "$OUT/new" "$OUT/old"
for p in ${NEWP//,/ }; do
  pdftoppm -r "$DPI" -f "$p" -l "$p" -png "$NEW" "$OUT/new/p" || echo "FAIL new $p"
done
for p in ${OLDP//,/ }; do
  pdftoppm -r "$DPI" -f "$p" -l "$p" -png "$OLD" "$OUT/old/p" || echo "FAIL old $p"
done
echo "rendered new: $(ls "$OUT/new" | wc -l) old: $(ls "$OUT/old" | wc -l) at $DPI dpi"
