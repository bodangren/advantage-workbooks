"""Acceptance P4: mutation check of the two code changes of Phase 4 in a scratch worktree of the audited head.

Usage: python3 -I phase-acceptance-p4-mutants.py <scratch worktree dir>
Each mutant edits dashboard/lib/covers/check.ts or template.ts, runs the targeted tests, and restores the file.
A mutant is CAUGHT when the tests exit non-zero. The two Thai phrases are built from code points (hex numbers),
so this file holds no Thai character. The output is ASCII. Run the whole script in one heavy-run.
The worktree is a scratch copy, never the repo.
"""
import os
import subprocess
import sys
from pathlib import Path

wt = Path(sys.argv[1])
dash = wt / "dashboard"
CHECK = dash / "lib" / "covers" / "check.ts"
TEMPLATE = dash / "lib" / "covers" / "template.ts"


def cp(*codes: int) -> str:
    return "".join(chr(c) for c in codes)


# The Thai "first step" and "is the first book" phrases of FIRST_BOOK_PHRASES, as code points.
THAI_FIRST_STEP = cp(0x0E01, 0x0E49, 0x0E32, 0x0E27, 0x0E41, 0x0E23, 0x0E01)
THAI_IS_FIRST_BOOK = cp(0x0E40, 0x0E1B, 0x0E47, 0x0E19, 0x0E40, 0x0E25, 0x0E48, 0x0E21, 0x0E41, 0x0E23, 0x0E01)

CHECK_TESTS = ["__tests__/cover-check-first-book.test.ts", "__tests__/covers-contract.test.ts", "__tests__/covers-back.test.ts"]
TITLE_TESTS = ["__tests__/covers-title-fit.test.ts"]

MUTANTS = [
    ("check A: only Origins 1 opens a series", CHECK, "return index === 0 || coverBook(COVER_BOOKS[index - 1]).series !== book.series;", "return index === 0;", CHECK_TESTS),
    ("check B: series comparison inverted", CHECK, ".series !== book.series;", ".series === book.series;", CHECK_TESTS),
    ("check C: phrase 'first book' removed", CHECK, "'first step', 'first book', ", "'first step', ", CHECK_TESTS),
    ("check D: phrase 'first step' removed", CHECK, "'first step', 'first book', ", "'first book', ", CHECK_TESTS),
    ("check E: Thai 'is the first book' removed", CHECK, ", '" + THAI_IS_FIRST_BOOK + "'", "", CHECK_TESTS),
    ("check F: Thai 'first step' removed", CHECK, "'" + THAI_FIRST_STEP + "', ", "", CHECK_TESTS),
    ("check G: rule never flags", CHECK, "!isFirstOfSeries(book) && FIRST_BOOK_PHRASES.some(", "false && FIRST_BOOK_PHRASES.some(", CHECK_TESTS),
    ("check H: rule name dropped from the message", CHECK, "first-book-wording: ${book.id}", "fbw: ${book.id}", CHECK_TESTS),
    ("check I: book id dropped from the message", CHECK, "first-book-wording: ${book.id} is not", "first-book-wording: this book is not", CHECK_TESTS),
    ("check J: match is case sensitive", CHECK, "text.toLowerCase().includes(phrase)", "text.includes(phrase)", CHECK_TESTS),
    ("template K: banner cap removed (360 to 430)", TEMPLATE, "bannerWidth: 360", "bannerWidth: 430", TITLE_TESTS),
    ("template L: cap ignored in the page script", TEMPLATE, "Math.min(Number(t.dataset.maxWidth), Number(t.dataset.bannerWidth))", "Number(t.dataset.maxWidth)", TITLE_TESTS),
    ("template M: banner cap 360 to 400 (informational)", TEMPLATE, "bannerWidth: 360", "bannerWidth: 400", TITLE_TESTS),
]

results = []
for name, path, old, new, tests in MUTANTS:
    src = path.read_text(encoding="utf-8")
    if src.count(old) != 1:
        results.append((name, "SKIP", f"pattern count {src.count(old)}"))
        print(f"SKIP   {name}: pattern count {src.count(old)}")
        continue
    try:
        path.write_text(src.replace(old, new), encoding="utf-8")
        run = subprocess.run(["npx", "vitest", "run", "--reporter=dot", *tests], cwd=dash, capture_output=True, text=True,
                             env={**os.environ, "CI": "true"})
        out = run.stdout + run.stderr
        summary = [l.strip() for l in out.splitlines() if l.strip().startswith(("Tests ", "Test Files"))]
        verdict = "CAUGHT" if run.returncode != 0 else "SURVIVED"
        results.append((name, verdict, "; ".join(summary)))
        print(f"{verdict:8} {name}: exit {run.returncode}; {' | '.join(summary)}")
    finally:
        path.write_text(src, encoding="utf-8")

# Sanity: the unmutated files pass.
base = subprocess.run(["npx", "vitest", "run", "--reporter=dot", *CHECK_TESTS, *TITLE_TESTS], cwd=dash, capture_output=True, text=True,
                      env={**os.environ, "CI": "true"})
print("unmutated control: exit", base.returncode)
survived = [r for r in results if r[1] in ("SURVIVED", "SKIP") and "informational" not in r[0]]
print("SURVIVED or SKIPPED (not informational):", [r[0] for r in survived] if survived else "none")
sys.exit(0 if base.returncode == 0 and not survived else 1)
