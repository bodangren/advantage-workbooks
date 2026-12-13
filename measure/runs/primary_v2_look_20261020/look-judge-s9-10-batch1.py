"""Look judge S9-10 (Adventure 9.3, fix round 3; track primary_v2_look_20261020, gates S9-V10 and F3-G9): run the machine checks.

Usage: python3 -I -B look-judge-s9-10-batch1.py
Runs the S9 helper scripts on the delivered Adventure 9.3 book and the 120 dpi rasters in the scratch cache, and writes each
output to ~/.cache/s9-adventure-9.3-judge-r3/out/<name>.txt. Prints one status line per check. It reads no Thai text aloud.
"""
import os
import subprocess

H = '/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020'
J = '/home/daniebo/.cache/s9-adventure-9.3-judge-r3'
PDF = '/home/daniebo/Desktop/print-ready/Primary-Advantage-Adventure-9.3_PDFX-1a.pdf'
os.makedirs(J + '/out', exist_ok=True)

JOBS = [
    ('pdfinfo', ['pdfinfo', PDF]),
    ('pdffonts', ['pdffonts', PDF]),
    ('analyze', ['python3', '-I', '-B', H + '/look-judge-s9-analyze.py', J + '/r120', J + '/out/blank-new.tsv', '120']),
    ('textchecks', ['python3', '-I', '-B', H + '/look-judge-s9-10-textchecks.py', PDF, 'Adventure 9.3', 'A2+', '9']),
    ('steps', ['python3', '-I', '-B', H + '/look-judge-s9-steps.py', PDF, 'Adventure 9.3', 'A2+']),
    ('margins', ['python3', '-I', '-B', H + '/look-judge-s9-margins.py', J + '/r120', '120']),
    ('census', ['python3', '-I', '-B', H + '/look-judge-s9-census.py', PDF]),
    ('toc', ['python3', '-I', '-B', H + '/look-judge-s9-toc.py', PDF]),
    ('orphans', ['python3', '-I', '-B', H + '/look-judge-s6-orphans.py', PDF]),
]
for name, cmd in JOBS:
    r = subprocess.run(cmd, capture_output=True, text=True, cwd=H)
    with open(J + '/out/' + name + '.txt', 'w', encoding='utf-8') as fh:
        fh.write(r.stdout)
        if r.stderr:
            fh.write('\n--stderr--\n' + r.stderr)
    print(name, 'exit', r.returncode, 'bytes', len(r.stdout))
