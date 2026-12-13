#!/usr/bin/env bash
# Book build pipeline (track primary_v2_look_20261020, Phase S6 and Phase S9, Green B).
# Usage: S6_BOOK=<package folder> bash s6-pipeline.sh <stage>...   stages: filter html v01 v02 v03 v04 v05 v06 v07
# S6_BOOK names the book (a key of the BOOKS table in s6lib.py; the default is the first row).
# The folders, the delivery path, the package path, and the keys come from that table.
# Each heavy command runs in ONE heavy-run wrapper. Chrome and Vitest commands use
# TMPDIR=/home/daniebo/.cache/tmp; the Ghostscript step (make-pdfx) uses TMPDIR=/tmp.
# Every stage writes <GATES>/<stage>.txt and <GATES>/<stage>.exit (the real exit code).
set -uo pipefail
REPO=/home/daniebo/Desktop/Workbooks
RUNS=$REPO/measure/runs/primary_v2_look_20261020
P=$RUNS/proof-s5
eval "$(python3 -I -B $P/s6lib.py --shell)"
GATES=$RUNS/${S6_GATES:-$B_GATES_NAME}
F=$B_F
DELIV=$B_DELIV
export S6_BOOK=$B_KEY
DASH=$REPO/dashboard
TMP_CHROME=/home/daniebo/.cache/tmp
mkdir -p "$GATES" "$F"

heavy() {
  HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 \
    bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "$1"
}
stage() { # <name> <command string>
  local name=$1; shift
  echo "$(date +%H:%M:%S) STAGE $name start"
  heavy "$1" > "$GATES/$name.txt" 2>&1
  local rc=$?
  echo "$rc" > "$GATES/$name.exit"
  echo "$(date +%H:%M:%S) STAGE $name exit=$rc"
  return $rc
}

for s in "$@"; do
  case $s in
    filter)
      PKGS=$(for n in 01 02 03 04 05 06 07 08 09 10 11 12 13 14; do echo -n "$REPO/$B_PKG_REL/l$n.json "; done)
      rm -rf "$B_FILTERED"
      THAI_FILTER_OUT=$B_FILTERED python3 -I -B "$P/thai-filter.py" $PKGS > "$GATES/filter.txt" 2>&1
      echo $? > "$GATES/filter.exit"; echo "filter exit=$(cat $GATES/filter.exit)";;
    html)
      stage html "set -o pipefail; export TMPDIR=$TMP_CHROME; cd $DASH && npx tsx ../measure/runs/primary_v2_look_20261020/proof-s5/make-book-artifacts.ts $B_PROJECT --folder $F" || exit 1;;
    v01)
      stage v01 "set -o pipefail; export TMPDIR=$TMP_CHROME; cd $DASH && npx tsx scripts/print/make-book-pdf.ts $B_PROJECT --out $F/$B_PROJECT.pdf" || exit 1;;
    v02)
      cat > /home/daniebo/.cache/tmp/$B_TAG-v02.sh <<'EOS'
set -uo pipefail
T=/home/daniebo/.cache/tmp/$B_TAG-v02; rm -rf $T; mkdir -p $T
REPO=/home/daniebo/Desktop/Workbooks; cd $REPO/dashboard
rc=0
for n in 01 02 03 04 05 06 07 08 09 10 11 12 13 14; do
  npx tsx scripts/build-workbook-json.ts ../$B_PKG_REL/l$n.json --media-base '/api/files?root=content&path=' --out $T/l$n.json > $T/l$n.log 2>&1 || { echo "build l$n FAIL"; rc=1; }
  committed=$(ls $REPO/primary/$B_PROJECT/$n-*_workbook.json | head -1)
  if cmp -s "$T/l$n.json" "$committed"; then echo "l$n byte-equal $(sha256sum < $T/l$n.json | cut -c1-16)"; else echo "l$n DIFFERS"; rc=1; fi
done
echo "temp folder $T (outside the repository)"
exit $rc
EOS
      stage v02 "export TMPDIR=$TMP_CHROME B_TAG=$B_TAG B_PKG_REL=$B_PKG_REL B_PROJECT=$B_PROJECT; bash /home/daniebo/.cache/tmp/$B_TAG-v02.sh" || exit 1;;
    v03)
      stage v03 "set -o pipefail; export TMPDIR=/tmp; cd $DASH && npx tsx scripts/print/make-pdfx.ts $F/$B_PROJECT.pdf --out $DELIV --keep-fonts" || exit 1;;
    v04)
      stage v04 "set -o pipefail; export TMPDIR=/tmp; cd $DASH && npx tsx scripts/print/make-pdfx.ts $DELIV --check" || exit 1;;
    v05)
      stage v05 "pdffonts $DELIV" || exit 1;;
    v06)
      stage v06 "set -o pipefail; export TMPDIR=$TMP_CHROME; cd $DASH && npx tsx scripts/print/make-lesson-pdfs.ts $B_KEY --out $F/lessons" || exit 1;;
    v07)
      cat > /home/daniebo/.cache/tmp/$B_TAG-v07.sh <<'EOS'
set -uo pipefail
export TMPDIR=/tmp
cd /home/daniebo/Desktop/Workbooks/dashboard
D=$B_F/lessons
rc=0; ok=0; cmds=0
# The gate needs exactly the lesson files of the book: B_LESSONS source files, 2 commands each.
files=$(ls $D/*/*.pdf 2>/dev/null | grep -v -- '-pdfx1a.pdf$')
nfiles=$(printf '%s' "$files" | grep -c .)
echo "source lesson files $nfiles (required $B_LESSONS)"
if [ "$nfiles" != "$B_LESSONS" ]; then echo "FAIL the source lesson file count is $nfiles, not $B_LESSONS"; rc=1; fi
for f in $files; do
  out="${f%.pdf}-pdfx1a.pdf"
  npx tsx scripts/print/make-pdfx.ts "$f" --out "$out" --keep-fonts > /tmp/$B_TAG-v07-c.txt 2>&1; c1=$?; cmds=$((cmds+1))
  npx tsx scripts/print/make-pdfx.ts "$out" --check > /tmp/$B_TAG-v07-k.txt 2>&1; c2=$?; cmds=$((cmds+1))
  pass=$(grep -c 'All checks pass.' /tmp/$B_TAG-v07-k.txt)
  echo "$(basename "$f") convert_exit=$c1 check_exit=$c2 all_checks_pass_lines=$pass"
  if [ $c1 -ne 0 ] || [ $c2 -ne 0 ] || [ "$pass" != 1 ]; then rc=1; grep FAIL /tmp/$B_TAG-v07-c.txt /tmp/$B_TAG-v07-k.txt; else ok=$((ok+2)); fi
done
echo "commands $cmds, passed $ok (required $((2 * B_LESSONS)) and $((2 * B_LESSONS)))"
if [ "$cmds" != "$((2 * B_LESSONS))" ] || [ "$ok" != "$((2 * B_LESSONS))" ]; then echo "FAIL the commands ($cmds) or the passes ($ok) are not $((2 * B_LESSONS))"; rc=1; fi
rm -f /tmp/$B_TAG-v07-c.txt /tmp/$B_TAG-v07-k.txt
exit $rc
EOS
      stage v07 "export B_TAG=$B_TAG B_F=$B_F B_LESSONS=$B_LESSONS; bash /home/daniebo/.cache/tmp/$B_TAG-v07.sh" || exit 1;;
  esac
done
echo "$(date +%H:%M:%S) PIPELINE_DONE"
