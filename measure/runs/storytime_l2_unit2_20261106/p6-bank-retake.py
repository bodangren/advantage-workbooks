"""Removes the bank rows of the named words so that make-word-bank.ts makes new takes (Task 6.2).

Usage: python -I p6-bank-retake.py <repo> <word> [<word> ...]

The script removes the row block of each word from content/storytime/words/manifest.json by a text
edit and deletes the wav and mp3 of the word. It never writes a week file. After the maker adds the
new rows, run it with --renumber to set `n` to the row order again.
"""
import re
import sys
from pathlib import Path


def main() -> int:
    repo = Path(sys.argv[1])
    bank = repo / "content" / "storytime" / "words"
    manifest = bank / "manifest.json"
    if sys.argv[2] == "--renumber":
        lines = manifest.read_text().split("\n")
        count = 0
        for i, line in enumerate(lines):
            if re.fullmatch(r'   "n": \d+,', line):
                count += 1
                lines[i] = f'   "n": {count},'
        manifest.write_text("\n".join(lines))
        print(f"renumbered {count} rows")
        return 0
    text = manifest.read_text()
    removed = []
    for word in sys.argv[2:]:
        pattern = re.compile(r'  \{\n(?:   [^\n]*\n)*?   "id": "wa-' + re.escape(word) + r'",\n(?:   [^\n]*\n)*?  \},?\n')
        match = pattern.search(text)
        if not match:
            print(f"no row for {word}")
            return 1
        last = not match.group(0).rstrip("\n").endswith(",")
        text = text[: match.start()] + text[match.end():]
        if last:
            # the removed row was the last one: the row before it must lose its comma
            head = text[: match.start()]
            if not head.endswith("  },\n"):
                raise SystemExit(f"{word}: cannot fix the comma")
            text = head[: -len("  },\n")] + "  }\n" + text[match.start():]
        removed.append(word)
    manifest.write_text(text)
    for word in removed:
        for ext in ("wav", "mp3"):
            (bank / f"wa-{word}.{ext}").unlink(missing_ok=True)
        print(f"removed {word}")
    return 0


sys.exit(main())
