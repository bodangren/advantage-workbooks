#!/bin/bash
export HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400
C=/home/daniebo/.cache/u2-t57
F=/home/daniebo/Desktop/print-ready/storytime/final-l2u2-2026-11-29
rm -f $C/print-gate.txt
for f in $F/student-book/*_PDFX-1a.pdf $F/teacher-book/*_PDFX-1a.pdf $F/fold-test/*_PDFX-1a.pdf $F/card-kit/*_PDFX-1a.pdf $F/student-cover/*_PDFX-1a.pdf $F/teacher-cover/*_PDFX-1a.pdf; do
  echo "== $(basename $f)" >> $C/print-gate.txt
  bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "cd /home/daniebo/Desktop/Workbooks/dashboard && TMPDIR=/tmp npx tsx scripts/print/make-pdfx.ts $f --check" >> $C/print-gate.txt 2>&1
  echo "exit $?" >> $C/print-gate.txt
  echo "pdffonts non-embedded/Type3: $(pdffonts $f | tail -n +3 | awk '$(NF-4)!="yes" || $1 ~ /Type3/ || $2=="Type" && $3=="3"' | wc -l)" >> $C/print-gate.txt
done
echo done >> $C/print-gate.txt
