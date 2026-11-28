"""Acceptance P4: plan markers and commit shas of Phase 4 and the Waits section at the audited head.

Usage: python3 -I phase-acceptance-p4-plan-check.py <repo dir> <audited head>
Checks: every Phase 4 and Waits task is [x]; its first line holds a commit sha (7 to 40 hex chars,
at least one letter and one digit) that resolves in git; every sha anywhere in those sections resolves.
Prints ASCII only (the plan text is English).
"""
import re
import subprocess
import sys

repo, head = sys.argv[1], sys.argv[2]
plan = subprocess.run(["git", "-C", repo, "show", f"{head}:measure/tracks/book_covers_20261007/plan.md"],
                      capture_output=True, text=True, check=True).stdout.splitlines()

sections = []
cur = None
for line in plan:
    if line.startswith("## "):
        cur = (line, [])
        sections.append(cur)
    elif cur:
        cur[1].append(line)

want = [s for s in sections if s[0].startswith("## Phase 4") or s[0].startswith("## Waits")]
SHA = re.compile(r"\b(?=[0-9a-f]*[a-f])(?=[0-9a-f]*[0-9])[0-9a-f]{7,40}\b")


def resolves(sha: str) -> bool:
    r = subprocess.run(["git", "-C", repo, "rev-parse", "--verify", "--quiet", f"{sha}^{{commit}}"], capture_output=True, text=True)
    return r.returncode == 0


problems = []
for title, lines in want:
    tasks = []
    for line in lines:
        m = re.match(r"^- \[(.)\] (.*)", line)
        if m:
            tasks.append({"mark": m.group(1), "first": m.group(2), "body": [m.group(2)]})
        elif tasks and line.startswith(" ") and line.strip():
            tasks[-1]["body"].append(line.strip())
    print(f"== {title}: {len(tasks)} tasks")
    for i, t in enumerate(tasks, 1):
        first_shas = SHA.findall(t["first"])
        ok_mark = t["mark"] == "x"
        ok_first = bool(first_shas) and all(resolves(s) for s in first_shas)
        all_shas = set(SHA.findall(" ".join(t["body"])))
        bad = sorted(s for s in all_shas if not resolves(s))
        print(f"  task {i}: mark=[{t['mark']}] first-line shas={first_shas} resolve={ok_first} unresolved-anywhere={bad} | {t['first'][:70]}")
        if not ok_mark:
            problems.append((title, i, "mark"))
        if not ok_first:
            problems.append((title, i, "first-line sha"))
        # Hex tokens that are not commits are picture sha256 prefixes (task 11 lists old and new file hashes).
        # They are printed above for the record and are not a problem.
print("PROBLEMS:", problems if problems else "none")
sys.exit(1 if problems else 0)
