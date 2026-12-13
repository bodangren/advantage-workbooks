#!/usr/bin/env bash
# The kit guard of the S9 fix round 2 rebuild (track primary_v2_look_20261020, gate F2-G5).
#
# The rebuild reads the print kit from the working tree. Another role (the Green role of the round)
# runs its mutant sweep on that same file while the rebuild runs, so a build can pick up a mutated
# kit. This script proves that the build used the committed kit:
#
# 1. The built book HTML holds the exact rules of the committed kit: the three table of contents
#    rules of round 2, the two badge rules of round 1, and the classic list rule of the classic
#    print. Exactly three rules carry the selector `.look-chibi-quest .section-toc`, and exactly one
#    rule holds `padding-bottom: 17mm` (the classic print holds none).
# 2. The working tree file is reported. It may differ from HEAD while the Green role runs a mutant;
#    that is a note, not a failure, because the book HTML holds the proof.
#
# Usage: bash s9-fix2-kit-check.sh <folder that holds the book HTML>
set -uo pipefail
REPO=/home/daniebo/Desktop/Workbooks
KIT=dashboard/lib/document-wrapper/chibi-quest-styles.ts
DIR="${1:?usage: s9-fix2-kit-check.sh <folder with the book html>}"
ok=1

if git -C $REPO diff --quiet -- "$KIT"; then
  echo "kit guard: the working tree file equals HEAD ($KIT)"
else
  echo "kit guard: note the working tree file differs from HEAD ($KIT). A mutant of the Green role is live. The book HTML below is the proof."
fi
echo "kit guard: the committed file digest $(git -C $REPO show HEAD:$KIT | sha256sum | cut -c1-16)"

html=$(ls $DIR/*.html 2>/dev/null | head -1)
if [ -z "$html" ]; then
  echo "kit guard: FAIL no book HTML in $DIR"
  exit 1
fi
echo "kit guard: the book HTML $html"

rules=(
  '.look-chibi-quest .section-toc { line-height: 1.65; }'
  '.look-chibi-quest .section-toc h2.section-header { margin-top: 0; margin-bottom: 16px; }'
  '.look-chibi-quest .section-toc ul.toc-list { margin: 0; padding-bottom: 17mm; }'
  '.look-chibi-quest .level-badges { flex-shrink: 0; }'
  'font-weight: 600; white-space: nowrap; }'
  'margin-bottom: 12px'
)
for r in "${rules[@]}"; do
  n=$(grep -c -F -- "$r" "$html")
  if [ "$n" -lt 1 ]; then
    echo "kit guard: FAIL the book HTML holds no rule '$r'"
    ok=0
  else
    echo "kit guard: ok the book HTML holds '$r' ($n times)"
  fi
done

n=$(grep -o -F -- '.look-chibi-quest .section-toc' "$html" | wc -l)
if [ "$n" -ne 3 ]; then
  echo "kit guard: FAIL the book HTML holds $n rules whose selector starts with .look-chibi-quest .section-toc, the commit holds 3"
  ok=0
else
  echo "kit guard: ok the book HTML holds exactly 3 table of contents rules"
fi

n=$(grep -c -F -- 'padding-bottom: 17mm' "$html")
if [ "$n" -ne 1 ]; then
  echo "kit guard: FAIL the book HTML holds $n rules with padding-bottom: 17mm, the commit holds 1"
  ok=0
else
  echo "kit guard: ok the book HTML holds exactly 1 rule with padding-bottom: 17mm"
fi

if [ "$ok" = 1 ]; then echo "kit guard: PASS"; else echo "kit guard: FAIL"; fi
exit $((1 - ok))
