#!/usr/bin/env python3
"""Task 5.7 2026-11-29: write print-files.md for the final print set of unit 2 (track storytime_l2_unit2_20261106).

Reads the final folder, the PRINT_GATE capture, and the page-compare report; writes a Markdown table of every
final file with its path, pages, size, SHA-256, PRINT_GATE result, and the proof it matches. No Thai text.

Usage: python3 -I t57-print-files-gen.py <final folder> <print-gate.txt> <page-compare.txt> <qr report> <out.md>
"""
import glob
import hashlib
import os
import re
import subprocess
import sys

HOME = os.path.expanduser('~')


def sha256(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def pages(path):
    info = subprocess.run(['pdfinfo', path], capture_output=True, text=True, check=True).stdout
    return int(re.search(r'^Pages:\s+(\d+)', info, re.M).group(1))


def fonts_bad(path):
    rows = subprocess.run(['pdffonts', path], capture_output=True, text=True, check=True).stdout.splitlines()[2:]
    bad = 0
    for row in rows:
        cols = row.split()
        if len(cols) >= 5 and (cols[-5] != 'yes' or (cols[1] == 'Type' and cols[2] == '3')):
            bad += 1
    return len(rows), bad


def main():
    final, gate_file, compare_file, qr_file, out = sys.argv[1:6]
    gate = {}
    current = None
    for line in open(gate_file, encoding='utf-8'):
        line = line.rstrip('\n')
        if line.startswith('== '):
            current = line[3:]
            gate[current] = {}
        elif current and line.startswith('exit '):
            gate[current]['exit'] = line[5:]
        elif current and line.startswith('pdffonts'):
            gate[current]['fonts'] = line.split(':')[1].strip()
    compare = {}
    for line in open(compare_file, encoding='utf-8'):
        if line.startswith('#') or '|' not in line:
            continue
        name, pp, pf, anyd, big, textd, proof = [c.strip() for c in line.rstrip('\n').split('|')]
        compare[name] = (pp, pf, anyd, big, textd, proof)

    def match(name):
        pp, pf, anyd, big, textd, proof = compare[name]
        eq = 'pixels equal on every page (any level), text layer equal' if (anyd == 'none' and textd == 'none' and pp == pf) else f'DIFFERENCES: pixels {anyd}; text {textd}'
        return f'`{proof}` ({pp} pages): {eq}'

    rows = []

    def pdfx(rel, compare_name):
        path = os.path.join(final, rel)
        base = os.path.basename(path)
        g = gate[base]
        rows.append((rel, pages(path), os.path.getsize(path), sha256(path), f'PRINT_GATE exit {g["exit"]}; fonts not embedded or Type 3: {g["fonts"]}', match(compare_name)))

    pdfx(glob.glob(f'{final}/student-book/*_PDFX-1a.pdf')[0].replace(final + '/', ''), 'student book')
    pdfx(glob.glob(f'{final}/teacher-book/*_PDFX-1a.pdf')[0].replace(final + '/', ''), 'teacher book')
    pdfx(glob.glob(f'{final}/fold-test/*_PDFX-1a.pdf')[0].replace(final + '/', ''), 'fold test')
    for kind in ('A6', 'A5', 'Stickers'):
        pdfx(glob.glob(f'{final}/card-kit/*Card-Kit-{kind}-v*_PDFX-1a.pdf')[0].replace(final + '/', ''), f'card kit {kind}')
    pdfx(glob.glob(f'{final}/student-cover/*_PDFX-1a.pdf')[0].replace(final + '/', ''), 'student cover')
    pdfx(glob.glob(f'{final}/teacher-cover/*_PDFX-1a.pdf')[0].replace(final + '/', ''), 'teacher cover')
    for path in sorted(glob.glob(f'{final}/readers-a3/*-A3-v*.pdf')):
        base = os.path.basename(path)
        key = 'A3 reader ' + base.split('-A3-')[0].replace('Storytime-Advantage-L2-', '')
        total, bad = fonts_bad(path)
        rows.append((os.path.relpath(path, final), pages(path), os.path.getsize(path), sha256(path),
                     f'not PDF/X (sRGB, office printer, not on the print order); the build checked the 14 cover pages; fonts not embedded or Type 3: {bad} of {total}', match(key)))

    lines = [
        '# Print files of Storytime Advantage Level 2 Unit 2 (final set, Task 5.7)',
        '',
        f'Date: 2026-11-29. Folder: `~/Desktop/print-ready/storytime/{os.path.basename(final)}/`. Track: storytime_l2_unit2_20261106.',
        'Build: each maker in its own heavy-run (TMPDIR /tmp), file version 7 for the whole set. The student book, the fold test, and the 14 A3 readers use `--final`; the card kit and the covers have no `--final` and build the same way as the proofs (covers with `--print`).',
        'Code and content: master at commit `b869652e` (the `approval.print` record of the 8 week files); the print makers do not read `approval.print`.',
        '',
        '| File | Pages | Size (bytes) | SHA-256 | Gate | Matches the proof |',
        '|---|---|---|---|---|---|',
    ]
    for rel, pg, size, digest, gate_text, m in rows:
        lines.append(f'| `{rel}` | {pg} | {size} | `{digest}` | {gate_text} | {m} |')
    lines += ['', 'Other files of the build folder (not print files): `card-kit/card-picture-match.txt`, `teacher-book/text-gate-v7.txt`, `teacher-book/text-gate-v7-h1.md`, `teacher-book/*-chrome.pdf`, and the cover work files (`front.png`, `back.png`, `cover.pdf`, `build-report.json`).', '']
    lines += ['## QR check', '', '```', open(qr_file, encoding='utf-8').read().strip().splitlines()[-1], '```', '']
    open(out, 'w', encoding='utf-8').write('\n'.join(lines))
    print(f'{len(rows)} rows written to {out}')


if __name__ == '__main__':
    main()
