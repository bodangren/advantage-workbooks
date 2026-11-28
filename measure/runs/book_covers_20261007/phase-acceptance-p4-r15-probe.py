"""Acceptance P4: probe of the rescoped R15 guard in a scratch worktree of the audited head.

Usage: python3 -I phase-acceptance-p4-r15-probe.py <scratch worktree dir>
Probe 1: a commit tagged track_id book_covers_20261007 edits check.ts      -> R15 must pass.
Probe 2: a commit with the scope feat(storytime-covers) edits check.ts       -> R15 must fail.
Probe 3: a commit tagged track_id storytime_l2_unit2_20261106 edits check.ts -> reports what R15 does (residual risk).
The worktree is a scratch copy under ~/.cache; its commits never reach the repo. Run in one heavy-run.
"""
import os
import subprocess
import sys
from pathlib import Path

wt = Path(sys.argv[1])
dash = wt / "dashboard"
check = dash / "lib" / "covers" / "check.ts"
GIT = ["git", "-C", str(wt), "-c", "user.name=acceptance", "-c", "user.email=acceptance@example.invalid"]


def commit(message: str, n: int) -> None:
    with check.open("a", encoding="utf-8") as f:
        f.write(f"\n// r15 probe {n}\n")
    subprocess.run([*GIT, "add", str(check)], check=True)
    subprocess.run([*GIT, "commit", "-q", "--no-verify", "-m", message], check=True)


def r15() -> int:
    run = subprocess.run(["npx", "vitest", "run", "--reporter=dot", "__tests__/storytime-print-covers-16books.test.ts", "-t", "R15"],
                         cwd=dash, capture_output=True, text=True, env={**os.environ, "CI": "true"})
    summary = [l.strip() for l in (run.stdout + run.stderr).splitlines() if l.strip().startswith(("Tests ", "Test Files"))]
    print(f"   R15 exit {run.returncode}; {' | '.join(summary)}")
    return run.returncode


print("control (audited head, no probe commit):")
c0 = r15()
print("probe 1: Primary track commit on check.ts")
commit("test(covers): probe one (track_id: book_covers_20261007)", 1)
p1 = r15()
print("probe 3: other Storytime track id on check.ts")
commit("test(covers): probe three (track_id: storytime_l2_unit2_20261106)", 3)
p3 = r15()
print("probe 2: scope feat(storytime-covers) on check.ts")
commit("feat(storytime-covers): probe two", 2)
p2 = r15()
print(f"RESULT control={c0} (want 0), primary-tag={p1} (want 0), storytime_l2_unit2-tag={p3} (informational), storytime-covers scope={p2} (want non-zero)")
sys.exit(0 if (c0 == 0 and p1 == 0 and p2 != 0) else 1)
