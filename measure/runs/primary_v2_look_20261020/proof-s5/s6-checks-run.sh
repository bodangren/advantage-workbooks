#!/usr/bin/env bash
# Runs the manifest, the 20 checks, the page maps, and the QR scans (V08, V09, V11) of the book that S6_BOOK names.
# The gate folder is the table value, or S6_GATES. The stages: manifest checks v09 qr.
# Each group of commands runs in ONE heavy-run wrapper. P16 runs Ghostscript, so its wrapper uses
# TMPDIR=/tmp; the other commands use TMPDIR=/home/daniebo/.cache/tmp.
set -uo pipefail
P=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020/proof-s5
eval "$(python3 -I -B $P/s6lib.py --shell)"
G=/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020/${S6_GATES:-$B_GATES_NAME}
export S6_BOOK=$B_KEY
mkdir -p "$G"
heavy() { HEAVY_MIN_AVAIL_MB=1500 HEAVY_PREFLIGHT_WAIT_S=5400 bash /home/daniebo/Desktop/advantage-pr/scripts/jobs/heavy-run.sh -c "$1"; }
for s in "$@"; do
  case $s in
    manifest) heavy "set -o pipefail; export TMPDIR=/home/daniebo/.cache/tmp; cd $P && python3 -I -B s6-manifest.py" > $G/manifest.txt 2>&1; echo "manifest exit=$?";;
    checks)
      heavy "export TMPDIR=/home/daniebo/.cache/tmp; cd $P && rc=0; for p in \$(seq 1 20); do [ \$p = 16 ] && continue; python3 -I -B checks-s6.py --check P\$p > $G/run-P\$p.txt 2>&1 || rc=1; echo \"P\$p done \$(tail -1 $G/run-P\$p.txt)\"; done; exit \$rc" > $G/checks-wrapper-1.txt 2>&1; echo "checks (not P16) exit=$?"
      heavy "set -o pipefail; export TMPDIR=/tmp; cd $P && python3 -I -B checks-s6.py --check P16" > $G/run-P16.txt 2>&1; echo "P16 exit=$?"
      heavy "set -o pipefail; export TMPDIR=/home/daniebo/.cache/tmp; cd $P && python3 -I -B checks-s6.py --assemble" > $G/assemble.txt 2>&1; echo "assemble exit=$?";;
    v09) heavy "set -o pipefail; export TMPDIR=/home/daniebo/.cache/tmp; cd $P && python3 -I -B checks-s6.py --v09" > $G/v09-run.txt 2>&1; echo "v09 exit=$?";;
    qr) heavy "set -o pipefail; export TMPDIR=/home/daniebo/.cache/tmp; cd $P && python3 -I -B checks-s6.py --qr" > $G/v11-run.txt 2>&1; echo "qr exit=$?";;
  esac
done
echo "$(date +%H:%M:%S) CHECKS_DONE"
