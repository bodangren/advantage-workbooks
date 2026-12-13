#!/usr/bin/env bash
# The retry loop of the S9 fix round 2 rebuild (track primary_v2_look_20261020, gate F2-G5).
#
# The Green role of the round runs its mutant sweep on the print kit file, and the rebuild reads
# that file. The loop waits until the working tree file equals HEAD, then runs the rebuild. When
# the rebuild stops with "the build did not use the committed kit" (a mutant was live while the
# book HTML was written), the loop waits for the file again and runs the rebuild once more.
#
# Usage: bash s9-fix2-rebuild-wait.sh <book> [tries]
set -uo pipefail
P=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020/proof-s5
REPO=/home/daniebo/Desktop/Workbooks
KIT=dashboard/lib/document-wrapper/chibi-quest-styles.ts
BOOK=${1:?usage: s9-fix2-rebuild-wait.sh <book> [tries]}
TRIES=${2:-12}

for t in $(seq 1 "$TRIES"); do
  waited=0
  while ! git -C $REPO diff --quiet -- "$KIT"; do
    if [ "$waited" = 0 ]; then echo "wait: a mutant of the Green role is live in $KIT"; fi
    sleep 10
    waited=$((waited + 10))
    if [ "$waited" -ge 1800 ]; then echo "STOP: the kit file did not settle in 30 minutes"; exit 1; fi
  done
  echo "== try $t of $TRIES ($(date +%H:%M:%S))"
  bash $P/s9-fix2-rebuild.sh "$BOOK"
  rc=$?
  if [ "$rc" = 0 ]; then echo "REBUILD_OK $BOOK after $t tries"; exit 0; fi
  echo "the rebuild of $BOOK stopped with exit $rc; the kit guard may have caught a live mutant"
done
echo "STOP: the rebuild of $BOOK did not pass in $TRIES tries"
exit 1
