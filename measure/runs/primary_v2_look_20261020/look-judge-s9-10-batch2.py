"""Look judge S9-10 (Adventure 9.3, fix round 3): second batch of machine checks (QR, chips, pictures, edge words, pdfimages).

Usage: python3 -I -B look-judge-s9-10-batch2.py
Runs the S9 helper scripts on the delivered Adventure 9.3 book and writes each output to ~/.cache/s9-adventure-9.3-judge-r3/out/<name>.txt.
Prints one status line per check. It prints no Thai text.
"""
import os
import subprocess

H = '/home/daniebo/Desktop/Workbooks/measure/runs/primary_v2_look_20261020'
J = '/home/daniebo/.cache/s9-adventure-9.3-judge-r3'
PDF = '/home/daniebo/Desktop/print-ready/Primary-Advantage-Adventure-9.3_PDFX-1a.pdf'
PROJ = '/home/daniebo/Desktop/Workbooks/primary/adventure-9.3-a2'
STARTS = '5,21,38,55,72,89,105,120,136,152,168,185,201,217'
os.makedirs(J + '/out', exist_ok=True)
os.makedirs(J + '/qr', exist_ok=True)

JOBS = [
    ('qr', ['python3', '-I', '-B', H + '/look-judge-s9-qr.py', PDF, PROJ, J + '/qr', 'a9-3', '300']),
    ('chips', ['python3', '-I', '-B', H + '/look-judge-s9-chips.py', J + '/r120', '120'] + STARTS.split(',')),
    ('picframes', ['python3', '-I', '-B', H + '/look-judge-s9-8-picframes.py', PDF, J + '/r120']),
    ('images', ['python3', '-I', '-B', H + '/look-judge-s6-images.py', PDF, J + '/r120']),
    ('edgewords', ['python3', '-I', '-B', H + '/look-judge-s9-edgewords.py', PDF, '122,130']),
    ('classify', ['python3', '-I', '-B', H + '/look-judge-s9-classify.py', J + '/out/blank-new.tsv', '/home/daniebo/.cache/s9f3-adventure-9.3-look/page-index.tsv',
                  '7,24,41,58,75,92,107,122,139,155,171,187,204,220', '24,41,58,75,92,139,155,171,204,220']),
    ('pdfimages', ['pdfimages', '-list', PDF]),
]
for name, cmd in JOBS:
    r = subprocess.run(cmd, capture_output=True, text=True, cwd=H)
    with open(J + '/out/' + name + '.txt', 'w', encoding='utf-8') as fh:
        fh.write(r.stdout)
        if r.stderr:
            fh.write('\n--stderr--\n' + r.stderr)
    print(name, 'exit', r.returncode, 'bytes', len(r.stdout))
