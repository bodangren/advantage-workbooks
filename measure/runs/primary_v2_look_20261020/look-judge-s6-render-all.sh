#!/usr/bin/env bash
# Look judge S6 (track primary_v2_look_20261020, gate S6-V10): render EVERY page of the new book (2 to 227) and
# of the old book (4 to 229) at one dpi into a scratch cache outside the repository. Read only.
# Usage: bash look-judge-s6-render-all.sh <dpi> <outdir>
set -u
DPI="$1"; OUT="$2"
NEW="$HOME/Desktop/print-ready/Primary-Advantage-Quest-5_PDFX-1a.pdf"
OLD="$HOME/.cache/s6-look/old-pre-fix/Primary-Advantage-Quest-5_PDFX-1a.pdf"
mkdir -p "$OUT/new" "$OUT/old"
pdftoppm -r "$DPI" -f 1 -l 227 -png "$NEW" "$OUT/new/p" || echo "FAIL new"
pdftoppm -r "$DPI" -f 1 -l 229 -png "$OLD" "$OUT/old/p" || echo "FAIL old"
echo "rendered new: $(ls "$OUT/new" | wc -l) old: $(ls "$OUT/old" | wc -l) at $DPI dpi"
