#!/bin/bash
export HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400
C=/home/daniebo/.cache/u2-t57
F=/home/daniebo/Desktop/print-ready/storytime/final-l2u2-2026-11-29
W=/home/daniebo/Desktop/Workbooks/dashboard
H=/home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh
V=7
WK=9,10,11,12,13,14,15,16
RK=9,10,11,12,13,14,15
mkdir -p "$F" "$C/drafts"
rm -f $C/build-status.txt
run() { name="$1"; shift; bash $H -c "cd $W && export TMPDIR=/tmp && $*" > $C/build-$name.txt 2>&1; echo "$name exit $?" >> $C/build-status.txt; }
run book "npx tsx scripts/storytime/make-student-book-pdf.ts --level 2 --weeks $WK --final --version $V --out $F/student-book/Storytime-Advantage-L2-U2-Student-Book-v${V}_PDFX-1a.pdf"
run drafts "for n in 09 10 11 12 13 14 15 16; do npx tsx scripts/storytime/make-manual-pdf.ts --file ../content/storytime/l2/w\$n.json --lang th --book-pages --loops --out $C/drafts/Storytime-L2-W\$n-Teachers-Book-TH-draft.pdf || exit 1; done"
run teacher "npx tsx scripts/storytime/make-teacher-book-print.ts --level 2 --weeks $WK --lang th --loops --version $V --drafts $C/drafts --out $F/teacher-book"
run fold "npx tsx scripts/storytime/make-readers-pdf.ts --level 2 --weeks $RK --final --workbook --version $V --out $F/fold-test"
run a3 "npx tsx scripts/storytime/make-readers-pdf.ts --level 2 --weeks $RK --final --a3-color --version $V --out $F/readers-a3"
run cards "npx tsx scripts/storytime/make-card-kit-pdf.ts --level 2 --weeks $WK --version $V --out $F/card-kit"
run scover "npx tsx scripts/storytime/make-storytime-book-cover.ts --level 2 --unit 2 --print --version $V --out $F/student-cover"
run tcover "npx tsx scripts/storytime/make-storytime-teacher-cover.ts --level 2 --unit 2 --print --version $V --out $F/teacher-cover"
echo done >> $C/build-status.txt
