#!/usr/bin/env bash
# The page-equal rebuild of the S9 fix round 3 for the three books of this session
# (track primary_v2_look_20261020, task S9.F3.4): Adventure 8.1, Adventure 8.3 and Adventure 9.2.
#
# The script waits until the kit commit of the round lands, and until the working tree kit file
# equals HEAD (no mutant of the Green role is live). Then it runs the rebuild driver for each book,
# one book at a time. When a build stops with "the build did not use the committed kit", the script
# waits and runs that book again. Every other failure stops the run, so that a failure is read by a
# person and not by a loop.
#
# The log of the run is /tmp/opencode/s9f3-page-equal.log. Every heavy command of the driver runs in
# ONE heavy-run wrapper, never nested.
#
# Usage: bash s9f3-rebuild-wait.sh [tries]
set -uo pipefail
RUNS=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020
P=$RUNS/proof-s5
REPO=/home/daniebo/Desktop/Workbooks
KIT=dashboard/lib/document-wrapper/chibi-quest-styles.ts
FIX3_BASE=5b34a77222c84aec8b553869f7095ab28d6a91b3
TRIES=${1:-180}
BOOKS="adventure-8.1 adventure-8.3 adventure-9.2"

BASE_BLOB=$(git -C $REPO rev-parse $FIX3_BASE:$KIT)
PARTIAL=dashboard/templates/partials/primary/comprehension-check.html
BASE_PARTIAL=$(git -C $REPO rev-parse $FIX3_BASE:$PARTIAL)
echo "the kit blob at fix3_base_sha $BASE_BLOB"
echo "the score box partial blob at fix3_base_sha $BASE_PARTIAL"

echo "== the wait for the kit commit ($(date +%H:%M:%S))"
landed=0
ready=0
landed_at=0
for i in $(seq 1 "$TRIES"); do
  NOW=$(git -C $REPO rev-parse HEAD:$KIT 2>/dev/null || echo none)
  if [ "$NOW" != "$BASE_BLOB" ]; then
    if [ "$landed" = 0 ]; then landed_at=$(date +%s); fi
    landed=1
    # The tree must be quiet: no uncommitted change under dashboard (a mutant of the Green role
    # lives there), and the last commit at least 3 minutes old (the Green role commits the kit
    # and the score box partial, and it can commit again after a test fix).
    # Only a tracked file counts as edited. An untracked scratch file under dashboard does not
    # change the build, and the check P8 counts the tracked files only.
    DIRTY=$(git -C $REPO status --porcelain -- dashboard | grep -v '^??' | grep -c . || true)
    LAST=$(git -C $REPO log -1 --format=%ct)
    AGE=$(( $(date +%s) - LAST ))
    NOW_PARTIAL=$(git -C $REPO rev-parse HEAD:$PARTIAL 2>/dev/null || echo none)
    if [ "$DIRTY" = 0 ] && [ "$AGE" -ge 180 ]; then
      if [ "$NOW_PARTIAL" != "$BASE_PARTIAL" ]; then
        echo "the kit commit and the score box change landed, the tree is quiet: the rebuild starts"
        ready=1
        break
      fi
      WAITED=$(( $(date +%s) - landed_at ))
      if [ "$WAITED" -ge 1200 ]; then
        echo "the kit commit landed and the tree is quiet. The score box partial holds no change after $WAITED s."
        ready=1
        break
      fi
      if [ $((i % 5)) -eq 1 ]; then echo "waiting for the score box change: $WAITED s"; fi
    else
      if [ $((i % 5)) -eq 1 ]; then echo "waiting for the tree to settle: edited files under dashboard $DIRTY, the last commit $AGE s old"; fi
    fi
  else
    if [ $((i % 5)) -eq 1 ]; then echo "waiting for the kit commit: try $i of $TRIES ($(date +%H:%M:%S))"; fi
  fi
  sleep 60
done
if [ "$landed" != 1 ]; then
  echo "STOP: the kit commit did not land in $TRIES tries"
  exit 1
fi
if [ "$ready" != 1 ]; then
  echo "STOP: the tree did not settle in $TRIES tries. A mutant of the Green role may be live."
  exit 1
fi

for BOOK in $BOOKS; do
  echo "== $BOOK: the rebuild ($(date +%H:%M:%S))"
  done_ok=0
  for attempt in 1 2 3; do
    # The Green role of the round runs its mutant sweep on the kit file. The build reads the kit
    # from the working tree, so the script waits until the working tree file equals HEAD.
    for j in $(seq 1 "$TRIES"); do
      if git -C $REPO diff --quiet -- "$KIT"; then break; fi
      if [ $((j % 5)) -eq 1 ]; then echo "$BOOK: the kit file in the working tree differs from HEAD (a mutant is live): try $j of $TRIES"; fi
      sleep 30
    done
    LOG=$RUNS/s9f3-$BOOK-rebuild.log
    bash $P/s9f3-page-equal-rebuild.sh "$BOOK" 2>&1 | tee "$LOG"
    rc=${PIPESTATUS[0]}
    echo "$BOOK: the rebuild exit $rc (attempt $attempt)"
    if [ $rc -eq 0 ]; then done_ok=1; break; fi
    if grep -q "STOP: the build did not use the committed kit" "$LOG"; then
      echo "$BOOK: the build did not use the committed kit: the script waits and runs the book again"
      sleep 60
      continue
    fi
    echo "$BOOK: the rebuild failed with exit $rc. The run stops here."
    echo "$(date +%H:%M:%S) REBUILD_WAIT_DONE with a failure in $BOOK"
    exit 1
  done
  if [ "$done_ok" != 1 ]; then
    echo "$BOOK: the rebuild failed 3 times. The run stops here."
    echo "$(date +%H:%M:%S) REBUILD_WAIT_DONE with a failure in $BOOK"
    exit 1
  fi
  echo "$BOOK: the rebuild passed ($(date +%H:%M:%S))"
done

echo "$(date +%H:%M:%S) REBUILD_WAIT_DONE all three books"
exit 0
