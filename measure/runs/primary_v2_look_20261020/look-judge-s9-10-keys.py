"""Look judge S9-10 helper: print the key structure (keys, types, lengths; no values) of one package file.

Usage: python3 -I -B look-judge-s9-10-keys.py <package.json> [<top key>]
"""
import json
import sys


def walk(o, pre, depth):
    """Print keys and types down to three levels."""
    if depth > 3:
        return
    if isinstance(o, dict):
        for k, v in o.items():
            print(pre + str(k), type(v).__name__, len(v) if hasattr(v, '__len__') else '')
            walk(v, pre + '  ', depth + 1)
    elif isinstance(o, list) and o:
        print(pre + '[0]', type(o[0]).__name__, len(o[0]) if hasattr(o[0], '__len__') else '')
        walk(o[0], pre + '  ', depth + 1)


d = json.load(open(sys.argv[1], encoding='utf-8'))
walk(d[sys.argv[2]] if len(sys.argv) > 2 else d, '', 0)
