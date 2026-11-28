#!/usr/bin/env python3
"""Final acceptance of book_covers_20261007: hash checks of the cover assets and the handoff.

Run with: python3 -I final-acceptance-assets-check.py
Reads only. Prints no Thai text (checks the output by code point before it prints).
"""
import hashlib
import json
import os
import re
import subprocess
import sys

REPO = "/home/daniebo/Desktop/Workbooks"
HANDOFF = os.path.expanduser("~/Desktop/handoff/levels-5-9-covers-2026-11-28")
PRINT = os.path.expanduser("~/Desktop/print-ready")
JUDGE = os.path.join(REPO, "measure/runs/book_covers_20261007/look-judge-p2-p3-d6032e47.json")
OLD = ["Origins-1", "Origins-2", "Origins-3.1", "Origins-3.2", "Quest-4"]
NEW = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1",
       "Adventure-8.2", "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]
fails = []
lines = []


def out(text):
    if any(0x0E00 <= ord(c) <= 0x0E7F for c in text):
        raise SystemExit("Thai character in output; stop")
    lines.append(text)
    print(text)


def sha(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def git_blob_sha(rev_path):
    r = subprocess.run(["git", "-C", REPO, "show", rev_path], capture_output=True)
    if r.returncode != 0:
        return None
    return hashlib.sha256(r.stdout).hexdigest()


def check(name, ok, detail=""):
    out(("PASS " if ok else "FAIL ") + name + (": " + detail if detail else ""))
    if not ok:
        fails.append(name)


# 1. Handoff MANIFEST hash and sha256sum -c.
manifest = os.path.join(HANDOFF, "MANIFEST.txt")
want = "901ba75f437cfeb4e3b66069948c601ee8e5539ad31bf2e0d740b288d8310698"
check("handoff MANIFEST.txt sha256", sha(manifest) == want, sha(manifest))
r = subprocess.run(["sha256sum", "-c", "MANIFEST.txt"], cwd=HANDOFF, capture_output=True, text=True)
ok_lines = [l for l in r.stdout.splitlines() if l.endswith(": OK")]
bad_lines = [l for l in r.stdout.splitlines() if not l.endswith(": OK")]
check("sha256sum -c MANIFEST.txt", r.returncode == 0 and not bad_lines, f"{len(ok_lines)} OK, {len(bad_lines)} not OK")
n_listed = len([l for l in open(manifest, encoding="utf-8").read().splitlines() if l.strip()])
on_disk = []
for root, _d, files in os.walk(HANDOFF):
    for fn in files:
        if fn != "MANIFEST.txt":
            on_disk.append(os.path.relpath(os.path.join(root, fn), HANDOFF))
listed = {l.split("  ", 1)[1].lstrip("./") for l in open(manifest, encoding="utf-8").read().splitlines() if "  " in l}
check("handoff files all listed in MANIFEST", set(on_disk) <= listed, f"{len(on_disk)} files on disk, {n_listed} listed")

# 2. The 11 new books: handoff PNG == assets PNG, handoff PDF == print-ready PDF, handoff PNG == HEAD blob.
for b in NEW:
    for side in ("Front", "Back"):
        folder = "front" if side == "Front" else "back"
        hp = os.path.join(HANDOFF, folder, f"PA-{b}-{side} Cover.png")
        ap = os.path.join(REPO, "assets", f"PA-{b}-{side} Cover.png")
        blob = git_blob_sha(f"HEAD:assets/PA-{b}-{side} Cover.png")
        ok = os.path.exists(hp) and os.path.exists(ap) and sha(hp) == sha(ap) == blob
        check(f"{b} {side} PNG handoff == assets == HEAD blob", ok)
    hp = os.path.join(HANDOFF, "print", f"Primary-Advantage-{b}-Cover_PDFX-1a.pdf")
    pp = os.path.join(PRINT, f"Primary-Advantage-{b}-Cover_PDFX-1a.pdf")
    check(f"{b} PDF handoff == print-ready", os.path.exists(hp) and os.path.exists(pp) and sha(hp) == sha(pp))
    wp = os.path.join(REPO, "assets", f"PA-{b}-wide.png")
    check(f"{b} wide picture exists in assets", os.path.exists(wp))

# 3. The five older books: working tree == HEAD blob; last-change commit is in October; judge hashes.
status = subprocess.run(["git", "-C", REPO, "status", "--porcelain", "--", "assets", "content/covers", "dashboard/lib/covers",
                         "dashboard/scripts/covers", "dashboard/assets/print-fonts"], capture_output=True, text=True).stdout
check("git status clean for cover assets, data, lib, scripts, fonts", status.strip() == "", status.strip()[:200])
for b in OLD:
    for side in ("Front", "Back"):
        p = os.path.join(REPO, "assets", f"PA-{b}-{side} Cover.png")
        if not os.path.exists(p):
            out(f"INFO {b} {side} PNG not in assets/ (a Canva original that the repo never held)")
            continue
        blob = git_blob_sha(f"HEAD:assets/PA-{b}-{side} Cover.png")
        log = subprocess.run(["git", "-C", REPO, "log", "-1", "--format=%h %ad", "--date=short", "--", f"assets/PA-{b}-{side} Cover.png"],
                             capture_output=True, text=True).stdout.strip()
        check(f"{b} {side} PNG == HEAD blob", sha(p) == blob, "last change " + log)
j = json.load(open(JUDGE, encoding="utf-8"))
for ph in j["phase_results"]:
    for it in ph["items"]:
        f = it["file"].replace(" (context)", "")
        p = os.path.expanduser(f if f.startswith("/") else os.path.join(REPO, f))
        if os.path.exists(p) and f.startswith(("assets/", "/home/daniebo/Desktop/print-ready")):
            check(f"look-judge d6032e47 hash == now: {os.path.basename(f)}", sha(p) == it["sha256"])
# print-ready == the 2026-10-25 printer copies
for b in ("Origins-3.2", "Quest-4"):
    a = os.path.join(PRINT, f"Primary-Advantage-{b}-Cover_PDFX-1a.pdf")
    c = os.path.join(PRINT, "cover-line-qr-2026-10-25", f"Primary-Advantage-{b}-Cover_PDFX-1a.pdf")
    check(f"{b} print-ready PDF == cover-line-qr-2026-10-25 copy (PM log A-05 printer files)", sha(a) == sha(c))

# 4. Product paths unchanged between the phase acceptance head and the audited head.
r = subprocess.run(["git", "-C", REPO, "diff", "--name-only", "c49b74eb", "063382bfb5b49e37e8b41b093c61418b37bba076", "--",
                    "dashboard/lib/covers", "dashboard/scripts/covers", "dashboard/scripts/print", "dashboard/assets/print-fonts",
                    "assets", "content/covers", "dashboard/__tests__", "docs/content-plans/primary-cover-art-plan.md"],
                   capture_output=True, text=True)
check("no cover product, test, asset, or data path changed c49b74eb..063382bf", r.returncode == 0 and r.stdout.strip() == "", r.stdout.strip()[:200])

# 5. Thai approvals recorded in plan.md (ids only; no Thai printed).
plan = open(os.path.join(REPO, "measure/tracks/book_covers_20261007/plan.md"), encoding="utf-8").read()
for label, needle in [("Adventure series text approval Task", "VlU5RDhUcnp2QnI2YXpNVA"),
                      ("11 cover texts approval Task", "Mm1qVHlOMXJXTGtONkFrXw"),
                      ("11 cover texts reply id", "UE1ULXAwUkVLdkxySUJYaw"),
                      ("Origins and Quest 4 backs Thai approved 2026-10-07", "Daniel approved the Thai (2026-10-07)"),
                      ("Quest 4 front approved 2026-10-07", "Daniel approved it (2026-10-07)"),
                      ("Forge GO task id", "TEpCMklwY2YxSXZvV3gtSA")]:
    check(f"plan.md records: {label}", needle in plan)
# the plan has no open marker; a [b] line must carry deferred:<owner> and a commit sha (closeout standard)
open_marks = re.findall(r"^- \[([ ~])\]", plan, flags=re.M)
check("plan.md has no [ ] or [~] task", open_marks == [], str(open_marks))
blocked = re.findall(r"^- \[b\].*$", plan, flags=re.M)
bad_blocked = [b[:70] for b in blocked if "deferred:" not in b or not re.search(r"\(commit [0-9a-f]{7,40}\)", b)]
check("each [b] task has deferred:<owner> and a commit sha", not bad_blocked, f"{len(blocked)} [b] task(s); malformed: {bad_blocked}")
plan_at_audit = subprocess.run(["git", "-C", REPO, "show", "063382bfb5b49e37e8b41b093c61418b37bba076:measure/tracks/book_covers_20261007/plan.md"],
                               capture_output=True, text=True).stdout
check("plan.md at the audited head 063382bf has no [ ], [~], or [b] task", re.findall(r"^- \[([ ~b])\]", plan_at_audit, flags=re.M) == [])
# every task has a sha on its first line
tasks = re.findall(r"^- \[x\] Task:.*$", plan, flags=re.M)
shaless = [t[:90] for t in tasks if not re.search(r"\b[0-9a-f]{7,40}\b", t)]
check("every [x] task has a hex sha on its first line", not shaless and len(tasks) > 0, f"{len(tasks)} tasks; without sha: {shaless}")
bad = []
for t in tasks:
    for s in re.findall(r"\b[0-9a-f]{7,40}\b", t):
        if not re.search(r"[a-f]", s) or not re.search(r"[0-9]", s):
            continue
        rr = subprocess.run(["git", "-C", REPO, "rev-parse", "--verify", "--quiet", s + "^{commit}"], capture_output=True)
        if rr.returncode != 0:
            bad.append((s, t[:60]))
check("each hex token with letters and digits on a task first line resolves to a commit", not bad, str(bad)[:300])

out("")
out(f"RESULT {'PASS' if not fails else 'FAIL'}: {len(lines) - lines.count('') } lines, {len(fails)} fail(s)")
for f in fails:
    out("  FAIL: " + f)
sys.exit(1 if fails else 0)
