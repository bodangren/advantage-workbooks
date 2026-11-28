#!/usr/bin/env python3
"""Final acceptance of book_covers_20261007: later-commit coverage with the Track scope rule.

Run with: python3 -I final-acceptance-scope-check.py
Track paths = paths changed by the commits of the track in <track_base>..<audited HEAD> (Track scope rule of
references/contracts.md) plus every path under measure/tracks/<track>/ and measure/runs/<track>/.
Plan and evidence files = measure/tracks/<track>/plan.md, files in measure/tracks/<track>/ with 'evidence' in the name,
and every file under measure/runs/<track>/.
"""
import os
import re
import subprocess
import sys

REPO = "/home/daniebo/Desktop/Workbooks"
TRACK = "book_covers_20261007"
TRACK_BASE = subprocess.run(["git", "-C", REPO, "rev-parse", "6138c2e1"], capture_output=True, text=True).stdout.strip()
AUDITED = "063382bfb5b49e37e8b41b093c61418b37bba076"
PHASE_AUDITED = "c49b74eb395dd9e71d92f7c22322df49a1b58f4f"


def git(*args):
    return subprocess.run(["git", "-C", REPO, *args], capture_output=True, text=True)


def folders():
    out = set()
    for base in ("measure/tracks", "measure/archive"):
        p = os.path.join(REPO, base)
        if os.path.isdir(p):
            out |= {d for d in os.listdir(p) if os.path.isdir(os.path.join(p, d))}
    return out


KNOWN = folders()
ID = r"[A-Za-z0-9][A-Za-z0-9_.-]*"


def ids_of(sha):
    msg = git("log", "-1", "--format=%B", sha).stdout
    subject = msg.splitlines()[0] if msg else ""
    found = re.findall(r"\(track_id: (" + ID + r")\)", subject)
    for line in msg.splitlines()[1:]:
        m = re.fullmatch(r"track_id: (" + ID + r")", line.strip())
        if m:
            found.append(m.group(1))
    return found


own, skipped = [], []
for sha in git("rev-list", "--reverse", f"{TRACK_BASE}..{AUDITED}").stdout.split():
    ids = ids_of(sha)
    other = bool(ids) and TRACK not in ids and all(i in KNOWN for i in ids)
    (skipped if other else own).append(sha)
paths = set()
for sha in own:
    r = git("diff-tree", "-r", "--root", "--cc", "--no-renames", "--name-only", sha)
    if r.returncode != 0:
        print(f"FAIL diff-tree could not list commit {sha}")
        sys.exit(2)
    paths |= {p for p in r.stdout.splitlines() if p and not re.fullmatch(r"[0-9a-f]{40}", p)}
print(f"track_base {TRACK_BASE}; commits in range: {len(own) + len(skipped)}; own (incl. untagged): {len(own)}; other tracks skipped: {len(skipped)}")
print(f"track paths from commits: {len(paths)}")


def is_track_path(p):
    return p in paths or p.startswith(f"measure/tracks/{TRACK}/") or p.startswith(f"measure/runs/{TRACK}/")


def is_plan_or_evidence(p):
    if p == f"measure/tracks/{TRACK}/plan.md":
        return True
    if p.startswith(f"measure/tracks/{TRACK}/") and "evidence" in os.path.basename(p):
        return True
    return p.startswith(f"measure/runs/{TRACK}/")


ok_all = True
head = git("rev-parse", "HEAD").stdout.strip()
print(f"current HEAD {head}")
for label, base in (("final acceptance (audited head)", AUDITED), ("phase acceptance P4 (audited head)", PHASE_AUDITED)):
    anc = git("merge-base", "--is-ancestor", base, "HEAD").returncode == 0
    names = git("diff", "--name-only", base, "HEAD").stdout.split("\n")
    names = [n for n in names if n]
    track_hits = [n for n in names if is_track_path(n)]
    bad = [n for n in track_hits if not is_plan_or_evidence(n)]
    print(f"\n{label}: base {base[:8]} ancestor of HEAD: {anc}; git diff --name-only {base[:8]} HEAD lists {len(names)} path(s)")
    for n in names:
        tag = "track plan/evidence" if is_track_path(n) and is_plan_or_evidence(n) else ("TRACK PATH, NOT plan/evidence" if is_track_path(n) else "other track or file, not a path of this track")
        print(f"   {n}  [{tag}]")
    covered = anc and not bad
    print(f"   covered: {covered}")
    ok_all = ok_all and covered
print("\nRESULT", "PASS" if ok_all else "FAIL")
sys.exit(0 if ok_all else 1)
