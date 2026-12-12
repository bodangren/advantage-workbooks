"""The book manifest (track primary_v2_look_20261020, Phase S6 and Phase S9, gate V13).

It records the git HEAD, the SHA-256 of the delivered file, the Chrome book PDF, the three book
HTML files, the 14 packages, the project files, the 14 lesson PDFs, and the contact sheets.
It prints names, digests, and counts only.

Usage: python3 -I -B s6-manifest.py
"""

import importlib.util
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
spec = importlib.util.spec_from_file_location('s6checks', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'checks-s6.py'))
C = importlib.util.module_from_spec(spec)
sys.modules['s6checks'] = C
spec.loader.exec_module(C)
L = C.L


def main():
    """Writes s6-manifest.txt."""
    head = subprocess.run(['git', '-C', L.REPO, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()
    lines = [f'{L.B["manifest_prefix"]} manifest, {L.NAME} printer file (held, no date)', f'delivered_path {L.DELIV}', f'git_head {head}', 'look chibi-quest', f'series {L.NAME} {L.CEFR}']
    if L.B['superseded']:
        lines.append(L.B['superseded'])
    else:
        # A short line, so the manifest parser skips it as it skips the superseded line.
        lines.append(f'pages {C.S5.page_count(L.DELIV)}')
    lines.append('registry_line ' + L.registry_line(open(L.REGISTRY_FILE, encoding='utf-8').read()))
    header = len(lines)
    for kind, name, path in C.manifest_targets():
        lines.append(f'{kind} {name} {C.sha(path)}')
    path = L.MANIFEST
    with open(path, 'w', encoding='utf-8') as handle:
        handle.write('\n'.join(lines) + '\n')
    print(f'manifest {path}: {len(lines) - header} digests, git_head {head}')
    return 0


if __name__ == '__main__':
    sys.exit(main())
