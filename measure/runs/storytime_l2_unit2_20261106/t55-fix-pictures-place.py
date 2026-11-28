#!/usr/bin/env python3
"""Task 5.5 fix batch 2026-11-28: place the audit fix pictures of unit 2 (track storytime_l2_unit2_20261106).

Reads the Forge delivery `~/Desktop/handoff/storytime-l2u2-audit-fix-pictures-2026-11-27/results/`
(`manifest.json`, 28 files) and places the accepted pictures of 6 existing rows into the git-ignored
folder `content/storytime/l2/print/pictures/`. For each row the script adds a version 2 candidate to the
job of `manifest.json` and selects it, the same way the unit 1 rows `l2-w06-check-row-ten` and others got
their version 2. The files keep the name form `<row id>-v2.png` and `<row id>-line-v2.png` that
`resolveStorytimePictureFiles` reads. Each copied file must equal the SHA-256 of the Forge manifest. A job of
another row and a unit 1 file do not change. The script writes a backup of the manifest first.
The output holds no Thai text.

Rows placed (orchestrator defaults of 2026-11-28):
  l2-w12-story-page-dad-said-get-off   color + line  (M-2)
  l2-w11-story-page-pip-sat-on-top     color + line  (M-3)
  l2-w14-check-row-foot                color + line  (M-4, card foot)
  l2-w13-check-row-dot                 color + line  (M-4, card dot)
  l2-w13-check-row-mop                 line only     (M-4; color v2 is a byte copy of color v1)
  l2-w11-check-row-egg                 color + line  (n-3, card egg)

Usage: python3 -I measure/runs/storytime_l2_unit2_20261106/t55-fix-pictures-place.py [--dry-run]
"""
import copy
import hashlib
import json
import os
import shutil
import struct
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
FORGE = os.path.expanduser('~/Desktop/handoff/storytime-l2u2-audit-fix-pictures-2026-11-27/results')
DEST = os.path.join(REPO, 'content', 'storytime', 'l2', 'print', 'pictures')
BACKUP = os.path.expanduser('~/Desktop/print-ready/storytime/l2-print-pictures-manifest-before-u2-fix-2026-11-28.json')
RECORD = os.path.join(HERE, 't55-fix-pictures-place.txt')

# row id -> (color file in the Forge folder or None for the byte copy of color v1, line file in the Forge folder)
ROWS = {
    'l2-w12-story-page-dad-said-get-off': ('l2-w12-story-page-dad-said-get-off-v2.png', 'l2-w12-story-page-dad-said-get-off-line-v2.png'),
    'l2-w11-story-page-pip-sat-on-top': ('l2-w11-story-page-pip-sat-on-top-v2.png', 'l2-w11-story-page-pip-sat-on-top-line-v2.png'),
    'l2-w14-check-row-foot': ('l2-w14-check-row-foot-v2.png', 'l2-w14-check-row-foot-line-v2.png'),
    'l2-w13-check-row-dot': ('l2-w13-check-row-dot-v2.png', 'l2-w13-check-row-dot-line-v2.png'),
    'l2-w13-check-row-mop': (None, 'l2-w13-check-row-mop-line-v2.png'),
    'l2-w11-check-row-egg': ('l2-w11-check-row-egg-v2.png', 'l2-w11-check-row-egg-line-v2.png'),
}


def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for block in iter(lambda: f.read(1 << 20), b''):
            h.update(block)
    return h.hexdigest()


def png_size(path):
    with open(path, 'rb') as f:
        head = f.read(24)
    if head[:8] != b'\x89PNG\r\n\x1a\n':
        raise ValueError(f'{path}: not a PNG')
    return struct.unpack('>II', head[16:24])


def structural(path, digest):
    width, height = png_size(path)
    return {'valid': True, 'width': width, 'height': height, 'sha256': digest, 'errors': []}


def main():
    dry = '--dry-run' in sys.argv
    forge = json.load(open(os.path.join(FORGE, 'manifest.json'), encoding='utf-8'))
    forge_sha = {e['file']: e['sha256'].lower() for e in forge['entries']}
    dest_path = os.path.join(DEST, 'manifest.json')
    dest = json.load(open(dest_path, encoding='utf-8'))
    jobs = {j['id']: j for j in dest['jobs']}
    problems, plan = [], []
    for rid, (color_forge, line_forge) in ROWS.items():
        job = jobs.get(rid)
        if not job or len([j for j in dest['jobs'] if j['id'] == rid]) != 1:
            problems.append(f'{rid}: the print folder holds no single job')
            continue
        if job['selectedVersion'] != 1 or len(job['candidates']) != 1:
            problems.append(f'{rid}: the job is not a version 1 job with one candidate (selected {job["selectedVersion"]})')
            continue
        old = job['candidates'][0]
        color_name, line_name = f'{rid}-v2.png', f'{rid}-line-v2.png'
        if color_forge is None:
            color_src = os.path.join(DEST, old['file'])
            color_sha = old['fileSha256'].lower()
        else:
            color_src = os.path.join(FORGE, color_forge)
            color_sha = forge_sha.get(color_forge)
        line_src = os.path.join(FORGE, line_forge)
        line_sha = forge_sha.get(line_forge)
        for src, want in ((color_src, color_sha), (line_src, line_sha)):
            if not want or not os.path.isfile(src) or sha(src) != want:
                problems.append(f'{rid}: {os.path.basename(src)} is missing or its SHA-256 differs from the manifest')
        for name in (color_name, line_name):
            if os.path.exists(os.path.join(DEST, name)):
                problems.append(f'{rid}: {name} exists in the print folder')
        plan.append((rid, job, old, color_src, color_sha, color_name, line_src, line_sha, line_name))
    print(f'rows {len(ROWS)}; planned {len(plan)}; problems {len(problems)}')
    for p in problems:
        print('  PROBLEM', p)
    if problems or dry:
        return 1 if problems else 0
    os.makedirs(os.path.dirname(BACKUP), exist_ok=True)
    if os.path.exists(BACKUP):
        print('  PROBLEM the backup exists already:', BACKUP)
        return 1
    shutil.copyfile(dest_path, BACKUP)
    lines = []
    for rid, job, old, color_src, color_sha, color_name, line_src, line_sha, line_name in plan:
        shutil.copyfile(color_src, os.path.join(DEST, color_name))
        shutil.copyfile(line_src, os.path.join(DEST, line_name))
        for name, want in ((color_name, color_sha), (line_name, line_sha)):
            if sha(os.path.join(DEST, name)) != want:
                print(f'  FAIL {rid}: {name} SHA-256 after the copy differs')
                return 1
        cand = copy.deepcopy(old)
        cand['version'] = 2
        cand['file'] = color_name
        cand['fileSha256'] = color_sha
        cand['structural'] = structural(os.path.join(DEST, color_name), color_sha)
        cand['lineArt']['file'] = line_name
        cand['lineArt']['fileSha256'] = line_sha
        cand['lineArt']['colorFile'] = color_name
        cand['lineArt']['structural'] = structural(os.path.join(DEST, line_name), line_sha)
        job['candidates'].append(cand)
        job['selectedVersion'] = 2
        job['selectedFile'] = color_name
        job['selectedSha256'] = color_sha
        lines.append(f'{rid}\tcolor\t{color_name}\t{color_sha}\t{"byte copy of " + old["file"] if color_src.startswith(DEST) else "forge"}')
        lines.append(f'{rid}\tline\t{line_name}\t{line_sha}\tforge')
    with open(dest_path, 'w', encoding='utf-8') as out:
        json.dump(dest, out, indent=2, ensure_ascii=False)
        out.write('\n')
    with open(RECORD, 'w', encoding='utf-8') as out:
        out.write('# row id, kind, file, sha256, source\n')
        out.write('\n'.join(lines) + '\n')
        out.write(f'manifest before {sha(BACKUP)}\nmanifest after {sha(dest_path)}\n')
    print(f'placed {len(plan)} rows; jobs {len(dest["jobs"])}; manifest backup {BACKUP}')
    print(f'manifest SHA-256 before {sha(BACKUP)} after {sha(dest_path)}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
