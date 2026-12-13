#!/usr/bin/env bash
# The second rebuild of the S9 fix round 2 (track primary_v2_look_20261020, task S9.F2.3).
#
# Quest 6.2 rebuilds in its own folders: its table of contents moves to two pages, so the book
# changes and the held file becomes the fixed book. Quest 6.1 and Quest 5 build outside the held
# folders, because the PDF/X conversion is not byte-deterministic; their held files keep their
# bytes, and their manifests and checks read the held book and the held file.
#
# Every heavy command runs in ONE heavy-run wrapper, never nested. The pipeline and the check
# scripts hold their own wrapper per stage. Chrome uses TMPDIR=/home/daniebo/.cache/tmp; the
# Ghostscript steps (make-pdfx, check P16) use TMPDIR=/tmp.
#
# The exit code of every step is counted. The script exits 1 when any step failed, and 0 only when
# every step passed; the last line names the count of failed steps. The records of an earlier run in
# the gate folder of the book are deleted before the build, so a step that did not run is never read
# as a pass.
#
# Usage: bash s9-fix2-rebuild.sh <book>   with book in quest-6.2, quest-6.1, quest-5
set -uo pipefail
RUNS=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020
P=$RUNS/proof-s5
TMP_CHROME=/home/daniebo/.cache/tmp
heavy() { HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "$1"; }
BOOK=${1:?usage: s9-fix2-rebuild.sh quest-6.2|quest-6.1|quest-5}
FAILED=0
step() { # <step name> <command...>: runs the command, prints its exit code, and counts a failure
  local name=$1; shift
  "$@"
  local rc=$?
  echo "$name exit=$rc"
  [ "$rc" = 0 ] || FAILED=$((FAILED + 1))
  return 0
}

case $BOOK in
  quest-6.2)
    # The held file is the fixed book. The work folder and the delivered path are the table
    # values of the book. The gates folder and the look folder are new, so the round 1 files stay
    # on disk.
    export S6_BOOK=quest-6.2
    export S6_GATES=s9-fix2-quest-6.2-gates
    export S6_LOOK=$HOME/.cache/s9-fix2-quest-6.2-look
    unset S6_WORK S6_DELIV S6_MANIFEST
    ;;
  quest-6.1)
    export S6_BOOK=quest-6.1
    export S6_WORK=primary-v2-look/s9-fix2-quest-6.1
    export S6_DELIV=primary-v2-look/s9-fix2-delivery/Primary-Advantage-Quest-6.1_PDFX-1a.pdf
    export S6_GATES=s9-fix2-quest-6.1-gates
    export S6_LOOK=$HOME/.cache/s9-fix2-quest-6.1-look
    ;;
  quest-5)
    export S6_BOOK=quest-5
    export S6_WORK=primary-v2-look/s9-fix2-quest-5
    export S6_DELIV=primary-v2-look/s9-fix2-delivery/Primary-Advantage-Quest-5_PDFX-1a.pdf
    export S6_GATES=s9-fix2-quest-5-gates
    export S6_LOOK=$HOME/.cache/s9-fix2-quest-5-look
    ;;
  *) echo "unknown book $BOOK"; exit 2;;
esac

# The records of an earlier run of this book: the logs and exit files of the stages, the check
# results that the assembly reads, and the check record. A stage that did not run leaves no record.
GATES_DIR=$RUNS/$S6_GATES
mkdir -p "$GATES_DIR"
rm -f "$GATES_DIR"/run-P*.txt "$GATES_DIR"/check-P*-s6.txt "$GATES_DIR"/checks-s6.txt "$GATES_DIR"/html.txt "$GATES_DIR"/html.exit \
  "$GATES_DIR"/v*.txt "$GATES_DIR"/v*.exit "$GATES_DIR"/manifest.txt "$GATES_DIR"/assemble.txt "$GATES_DIR"/checks-wrapper-1.txt
echo "== $BOOK: the records of an earlier run are deleted from $GATES_DIR"

echo "== $BOOK: the build ($(date +%H:%M:%S))"
mkdir -p ~/Desktop/print-ready/primary-v2-look/s9-fix2-delivery
WORK_DIR=~/Desktop/print-ready/${S6_WORK:-primary-v2-look/s9-$BOOK}
KIT=dashboard/lib/document-wrapper/chibi-quest-styles.ts

# The html stage reads the print kit from the working tree, and the Green role of the round runs its
# mutant sweep on that file. The kit guard proves that the build used the committed kit, and the
# build stops there when the kit is not the committed one.
step html bash $P/s6-pipeline.sh html
bash $P/s9-fix2-kit-check.sh "$WORK_DIR" || { echo "STOP: the build did not use the committed kit"; exit 1; }
KIT_BLOB=$(git -C /home/daniebo/Desktop/Workbooks rev-parse HEAD:$KIT)
echo "kit blob at the html stage $KIT_BLOB"

step pipeline bash $P/s6-pipeline.sh v01 v02 v03 v04 v05 v06 v07

# The manifest names the head of the build. The kit file must not change between the build and the
# manifest, so that the manifest and the book hold one kit state.
NOW_BLOB=$(git -C /home/daniebo/Desktop/Workbooks rev-parse HEAD:$KIT)
if [ "$NOW_BLOB" != "$KIT_BLOB" ]; then
  echo "STOP: the kit file changed between the build and the manifest ($KIT_BLOB then $NOW_BLOB)"
  exit 1
fi
echo "the kit file is unchanged between the build and the manifest"

step "look inputs" heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B make-s6-look.py"

if [ "$BOOK" != quest-6.2 ]; then
  # The held book and the held file stay the record of the held file. The manifest and the checks
  # read them. The build above is proved by the page images (gate F2-G6).
  unset S6_WORK S6_DELIV
  export S6_LOOK=$HOME/.cache/s9-fix2-$BOOK-look
fi

echo "== $BOOK: the manifest and the checks ($(date +%H:%M:%S))"
step "manifest and checks" bash $P/s6-checks-run.sh manifest checks v09 qr
step v15 heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B checks-s6.py --v15"
step census heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s9-census.py"
step "v06 and v13" heavy "export TMPDIR=$TMP_CHROME; cd $P && python3 -I -B s6-v06-v13-recheck.py"
step v12 bash $P/s6-v12-live.sh
echo "$(date +%H:%M:%S) REBUILD_DONE $BOOK"
echo "failed steps $FAILED"
[ "$FAILED" = 0 ] || exit 1
exit 0
