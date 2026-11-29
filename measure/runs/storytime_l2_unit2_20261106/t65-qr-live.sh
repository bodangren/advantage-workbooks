#!/bin/bash
# Task 6.5 machine check (PM decision 2026-11-29 14:40): render the QR pages of the final student book,
# decode every code, request every address. Run under heavy-run.sh. Thai never reaches the outputs.
set -u
R=/home/daniebo/Desktop/Workbooks
PDF=/home/daniebo/Desktop/print-ready/storytime/final-l2u2-2026-11-29/student-book/Storytime-Advantage-L2-U2-Student-Book-v7_PDFX-1a.pdf
W=/home/daniebo/.cache/u2-t65
OUT=$R/measure/runs/storytime_l2_unit2_20261106
rm -rf $W/png; mkdir -p $W/png
# QR pages from t57-qr-report.txt (28 codes on 21 pages)
PAGES=$(awk -F'\t' 'NR>1 && $1 ~ /^[0-9]+$/ {print $1}' $OUT/t57-qr-report.txt | sort -nu)
for p in $PAGES; do pdftoppm -r 300 -f $p -l $p -gray -png "$PDF" $W/png/pg || exit 1; done
ls $W/png | wc -l
cd $R/dashboard && npx tsx $OUT/t65-qr-decode.ts $W/png $W/decoded.tsv > $W/decode-stdout.txt || exit 1
echo "pages: $(echo $PAGES | tr '\n' ' ')"
echo "decoded codes: $(($(wc -l < $W/decoded.tsv)-1))"
# step 2 (no heavy job): python3 -I $OUT/t65-qr-live.py $W/decoded.tsv $OUT/t65-qr-live.txt $OUT/t65-qr-live.md
