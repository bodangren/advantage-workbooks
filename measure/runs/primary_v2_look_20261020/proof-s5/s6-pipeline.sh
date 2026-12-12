#!/usr/bin/env bash
# S6 build pipeline (track primary_v2_look_20261020, Phase S6, Green B).
# Usage: bash s6-pipeline.sh <stage>...   stages: filter html v01 v02 v03 v04 v05 v06 v07
# Each heavy command runs in ONE heavy-run wrapper. Chrome and Vitest commands use
# TMPDIR=/home/daniebo/.cache/tmp; the Ghostscript step (make-pdfx) uses TMPDIR=/tmp.
# Every stage writes <GATES>/<stage>.txt and <GATES>/<stage>.exit (the real exit code).
set -uo pipefail
REPO=/home/daniebo/Desktop/Workbooks
RUNS=$REPO/measure/runs/primary_v2_look_20261020
P=$RUNS/proof-s5
GATES=$RUNS/${S6_GATES:-s6-gates}
F=/home/daniebo/Desktop/print-ready/primary-v2-look/s6-quest5
DELIV=/home/daniebo/Desktop/print-ready/Primary-Advantage-Quest-5_PDFX-1a.pdf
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
      PKGS=$(for n in 01 02 03 04 05 06 07 08 09 10 11 12 13 14; do echo -n "$REPO/content/primary/quest-5/l$n.json "; done)
      rm -rf /home/daniebo/.cache/tmp/s6-thai-filtered
      THAI_FILTER_OUT=/home/daniebo/.cache/tmp/s6-thai-filtered python3 -I -B "$P/thai-filter.py" $PKGS > "$GATES/filter.txt" 2>&1
      echo $? > "$GATES/filter.exit"; echo "filter exit=$(cat $GATES/filter.exit)";;
    html)
      stage html "set -o pipefail; export TMPDIR=$TMP_CHROME; cd $DASH && npx tsx ../measure/runs/primary_v2_look_20261020/proof-s5/make-book-artifacts.ts quest-5-a1 --folder $F" || exit 1;;
    v01)
      stage v01 "set -o pipefail; export TMPDIR=$TMP_CHROME; cd $DASH && npx tsx scripts/print/make-book-pdf.ts quest-5-a1 --out $F/quest-5-a1.pdf" || exit 1;;
    v02)
      cat > /home/daniebo/.cache/tmp/s6-v02.sh <<'EOS'
set -uo pipefail
T=/home/daniebo/.cache/tmp/s6-v02; rm -rf $T; mkdir -p $T
REPO=/home/daniebo/Desktop/Workbooks; cd $REPO/dashboard
rc=0
for n in 01 02 03 04 05 06 07 08 09 10 11 12 13 14; do
  npx tsx scripts/build-workbook-json.ts ../content/primary/quest-5/l$n.json --media-base '/api/files?root=content&path=' --out $T/l$n.json > $T/l$n.log 2>&1 || { echo "build l$n FAIL"; rc=1; }
  committed=$(ls $REPO/primary/quest-5-a1/$n-*_workbook.json | head -1)
  if cmp -s "$T/l$n.json" "$committed"; then echo "l$n byte-equal $(sha256sum < $T/l$n.json | cut -c1-16)"; else echo "l$n DIFFERS"; rc=1; fi
done
echo "temp folder $T (outside the repository)"
exit $rc
EOS
      stage v02 "export TMPDIR=$TMP_CHROME; bash /home/daniebo/.cache/tmp/s6-v02.sh" || exit 1;;
    v03)
      stage v03 "set -o pipefail; export TMPDIR=/tmp; cd $DASH && npx tsx scripts/print/make-pdfx.ts $F/quest-5-a1.pdf --out $DELIV --keep-fonts" || exit 1;;
    v04)
      stage v04 "set -o pipefail; export TMPDIR=/tmp; cd $DASH && npx tsx scripts/print/make-pdfx.ts $DELIV --check" || exit 1;;
    v05)
      stage v05 "pdffonts $DELIV" || exit 1;;
    v06)
      stage v06 "set -o pipefail; export TMPDIR=$TMP_CHROME; cd $DASH && npx tsx scripts/print/make-lesson-pdfs.ts quest-5 --out $F/lessons" || exit 1;;
    v07)
      cat > /home/daniebo/.cache/tmp/s6-v07.sh <<'EOS'
set -uo pipefail
export TMPDIR=/tmp
cd /home/daniebo/Desktop/Workbooks/dashboard
D=/home/daniebo/Desktop/print-ready/primary-v2-look/s6-quest5/lessons
rc=0; ok=0; cmds=0
for f in $(ls $D/*/*.pdf | grep -v -- '-pdfx1a.pdf$'); do
  out="${f%.pdf}-pdfx1a.pdf"
  npx tsx scripts/print/make-pdfx.ts "$f" --out "$out" --keep-fonts > /tmp/s6-v07-c.txt 2>&1; c1=$?; cmds=$((cmds+1))
  npx tsx scripts/print/make-pdfx.ts "$out" --check > /tmp/s6-v07-k.txt 2>&1; c2=$?; cmds=$((cmds+1))
  pass=$(grep -c 'All checks pass.' /tmp/s6-v07-k.txt)
  echo "$(basename "$f") convert_exit=$c1 check_exit=$c2 all_checks_pass_lines=$pass"
  if [ $c1 -ne 0 ] || [ $c2 -ne 0 ] || [ "$pass" != 1 ]; then rc=1; grep FAIL /tmp/s6-v07-c.txt /tmp/s6-v07-k.txt; else ok=$((ok+2)); fi
done
echo "commands $cmds, passed $ok"
rm -f /tmp/s6-v07-c.txt /tmp/s6-v07-k.txt
exit $rc
EOS
      stage v07 "bash /home/daniebo/.cache/tmp/s6-v07.sh" || exit 1;;
  esac
done
echo "$(date +%H:%M:%S) PIPELINE_DONE"
