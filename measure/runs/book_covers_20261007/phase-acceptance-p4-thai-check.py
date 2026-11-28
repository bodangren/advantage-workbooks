"""Acceptance P4: the Thai in content/covers/<11 books>.json equals the approved THAI-LINES.md (37 lines).

Usage: python3 -I phase-acceptance-p4-thai-check.py <THAI-LINES.md> <clone dir>
The cover files hold the markers {book}, {series}, and {lessons}; THAI-LINES.md shows the filled text
("Quest 5", "14"). The program fills the markers as dashboard/lib/covers/check.ts does (book name, series name,
14 lessons; the first version missed {series}, so Quest 6.2 and Adventure 7.1 showed a false mismatch),
removes the `**` bold marks, and compares. It prints ASCII only: counts, line numbers, and positions. No Thai.
This file holds no Thai character (the Thai block is tested by code point).
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

lines_md = Path(sys.argv[1]).read_text(encoding="utf-8")
clone = Path(sys.argv[2])
LESSONS = 14


def name_of(book_id: str) -> str:
    m = re.match(r"^(quest|adventure)-(\d+(?:\.\d+)?)$", book_id)
    return f"{m.group(1).capitalize()} {m.group(2)}"


# Parse the approved table: "## <Book>" then rows "| n | field | English | Thai |".
approved: dict[str, list[tuple[int, str, str]]] = {}
current = None
for raw in lines_md.splitlines():
    h = re.match(r"^## (Quest|Adventure) ([\d.]+)\s*$", raw)
    if h:
        current = f"{h.group(1).lower()}-{h.group(2)}"
        approved[current] = []
        continue
    row = re.match(r"^\| (\d+) \| ([^|]+?) \| (.*) \| ([^|]*?) \|\s*$", raw)
    if row and current:
        approved[current].append((int(row.group(1)), row.group(2).strip(), row.group(4).strip()))

total_lines = sum(len(v) for v in approved.values())
print(f"approved books: {len(approved)}; approved Thai lines: {total_lines}")


def thai_count(s: str) -> int:
    return sum(1 for ch in s if 0x0E00 <= ord(ch) <= 0x0E7F)


mismatch = []
compared = 0
for book_id, rows in approved.items():
    data = json.loads((clone / "content" / "covers" / f"{book_id}.json").read_text(encoding="utf-8"))
    bk = name_of(book_id)
    cover_lines = [data["back"]["book"]] + list(data["back"]["canDo"])
    if len(cover_lines) != len(rows):
        mismatch.append((book_id, "count", len(cover_lines), len(rows)))
        continue
    for (no, field, thai), cover in zip(rows, cover_lines):
        series = bk.split(" ")[0]
        filled = (cover.replace("**{book}**", bk).replace("{book}", bk).replace("{series}", series)
                  .replace("{lessons}", str(LESSONS)).replace("**", ""))
        a = unicodedata.normalize("NFC", thai)
        b = unicodedata.normalize("NFC", filled)
        compared += 1
        if a != b:
            pos = next((i for i, (x, y) in enumerate(zip(a, b)) if x != y), min(len(a), len(b)))
            mismatch.append((book_id, no, field, f"first difference at index {pos}", f"len {len(a)} vs {len(b)}"))

print(f"compared lines: {compared}; mismatches: {len(mismatch)}")
for m in mismatch:
    print("MISMATCH", m)
# Thai present in each cover file (sanity: the lines hold Thai, so the program did not compare empty strings).
thai_chars = 0
for book_id in approved:
    data = json.loads((clone / "content" / "covers" / f"{book_id}.json").read_text(encoding="utf-8"))
    thai_chars += thai_count(json.dumps(data, ensure_ascii=False))
print(f"Thai characters in the 11 cover files (sanity, must be > 0): {thai_chars}")
sys.exit(1 if mismatch or compared != 37 else 0)
