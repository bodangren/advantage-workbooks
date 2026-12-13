#!/usr/bin/env bash
# Runs the manifest, the 21 checks, the page maps, and the QR scans (V08, V09, V11) of the book that S6_BOOK names.
# The gate folder is the table value, or S6_GATES. The stages: manifest checks v09 qr.
# Each group of commands runs in ONE heavy-run wrapper. P16 runs Ghostscript, so its wrapper uses
# TMPDIR=/tmp; the other commands use TMPDIR=/home/daniebo/.cache/tmp.
# The exit code of every stage is counted. The script exits 1 when any stage failed, and 0 only when
# every stage passed. The `checks` stage first deletes the records of an earlier run, so a check that
# did not run is a failure (the assembly counts a missing record as a failure). The records are the
# run-P<n>.txt logs, the check-P<n>-s6.txt results that the assembly reads, and checks-s6.txt.
set -uo pipefail
P=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020/proof-s5
eval "$(python3 -I -B $P/s6lib.py --shell)"
G=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020/${S6_GATES:-$B_GATES_NAME}
export S6_BOOK=$B_KEY
mkdir -p "$G"
heavy() { HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "$1"; }
FAILED=0
note() { # <stage name> <exit code>
  echo "$1 exit=$2"
  [ "$2" = 0 ] || FAILED=$((FAILED + 1))
}
for s in "$@"; do
  case $s in
    manifest) heavy "set -o pipefail; export TMPDIR=/home/daniebo/.cache/tmp; cd $P && python3 -I -B s6-manifest.py" > $G/manifest.txt 2>&1; note manifest $?;;
    checks)
      # The assembly reads check-P<n>-s6.txt (written by each --check run); run-P<n>.txt is the log of the run.
      rm -f "$G"/run-P*.txt "$G"/check-P*-s6.txt "$G"/checks-s6.txt
      heavy "export TMPDIR=/home/daniebo/.cache/tmp; cd $P && rc=0; for p in \$(seq 1 21); do [ \$p = 16 ] && continue; python3 -I -B checks-s6.py --check P\$p > $G/run-P\$p.txt 2>&1 || rc=1; echo \"P\$p done \$(tail -1 $G/run-P\$p.txt)\"; done; exit \$rc" > $G/checks-wrapper-1.txt 2>&1; note "checks (not P16)" $?
      heavy "set -o pipefail; export TMPDIR=/tmp; cd $P && python3 -I -B checks-s6.py --check P16" > $G/run-P16.txt 2>&1; note P16 $?
      heavy "set -o pipefail; export TMPDIR=/home/daniebo/.cache/tmp; cd $P && python3 -I -B checks-s6.py --assemble" > $G/assemble.txt 2>&1; note assemble $?;;
    v09) heavy "set -o pipefail; export TMPDIR=/home/daniebo/.cache/tmp; cd $P && python3 -I -B checks-s6.py --v09" > $G/v09-run.txt 2>&1; note v09 $?;;
    qr) heavy "set -o pipefail; export TMPDIR=/home/daniebo/.cache/tmp; cd $P && python3 -I -B checks-s6.py --qr" > $G/v11-run.txt 2>&1; note qr $?;;
  esac
done
echo "$(date +%H:%M:%S) CHECKS_DONE"
echo "failed stages $FAILED"
[ "$FAILED" = 0 ] || exit 1
exit 0
