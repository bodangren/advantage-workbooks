#!/usr/bin/env bash
# Look judge S9 (track primary_v2_look_20261020, gate S9-V10): render pages of a delivered book at one dpi into a
# scratch cache outside the repository. Read only; it writes no repository file.
# Usage: bash look-judge-s9-render.sh <pdf> <dpi> <outdir> [first] [last]
set -u
PDF="$1"; DPI="$2"; OUT="$3"; FIRST="${4:-1}"; LAST="${5:-}"
mkdir -p "$OUT"
if [ -n "$LAST" ]; then
  pdftoppm -r "$DPI" -f "$FIRST" -l "$LAST" -png "$PDF" "$OUT/p" || echo "FAIL render"
else
  pdftoppm -r "$DPI" -f "$FIRST" -png "$PDF" "$OUT/p" || echo "FAIL render"
fi
echo "rendered: $(ls "$OUT" | wc -l) files at $DPI dpi in $OUT"
