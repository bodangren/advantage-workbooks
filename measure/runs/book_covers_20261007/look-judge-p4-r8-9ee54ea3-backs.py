"""Look judge p4 r8 delta (run 10648): backs, levels 1-4 fronts, frontLogoScale, at 9ee54ea3.

Run with: python3 -I look-judge-p4-r8-9ee54ea3-backs.py
Prints only. Compares the 11 back PNGs in assets/, in the r8 handoff folder, and in git (9 restored backs against 2258b475^;
Adventure 7.2 and 9.3 against 4f81ded2); the 5 level 1-4 fronts and their backs between 4f81ded2 and 9ee54ea3; and the
frontLogoScale key of every content/covers/*.json at 9ee54ea3.
"""
import glob
import hashlib
import json
import os
import subprocess

ROOT = "/home/daniebo/Desktop/Workbooks"
H = os.path.expanduser("~/Desktop/handoff/levels-5-9-covers-r8-2026-12-12")
BOOKS = ["Quest-5", "Quest-6.1", "Quest-6.2", "Adventure-7.1", "Adventure-7.2", "Adventure-8.1", "Adventure-8.2",
         "Adventure-8.3", "Adventure-9.1", "Adventure-9.2", "Adventure-9.3"]


def sha(p):
    return hashlib.sha256(open(p, "rb").read()).hexdigest()


def gsha(rev, path):
    r = subprocess.run(["git", "show", f"{rev}:{path}"], cwd=ROOT, capture_output=True)
    return hashlib.sha256(r.stdout).hexdigest() if r.returncode == 0 else None


print("handoff back dir:", sorted(os.listdir(f"{H}/back"))[:3])
ok_restored = 0
for b in BOOKS:
    rel = f"assets/PA-{b}-Back Cover.png"
    a = sha(f"{ROOT}/{rel}")
    hp = f"{H}/back/PA-{b}-Back Cover.png"  # the handoff folder holds 9 backs (7.2 and 9.3 are unchanged and not in it)
    h = sha(hp) if os.path.exists(hp) else None
    g9 = gsha("9ee54ea3", rel)
    old = gsha("2258b475^", rel)
    base = gsha("4f81ded2", rel)
    same_old = a == old
    same_base = a == base
    print(f"{b:14s} assets==handoff {a == h}  assets==git9ee {a == g9}  ==2258b475^ {same_old}  ==4f81ded2 {same_base}")
    if b in ("Adventure-7.2", "Adventure-9.3"):
        ok_restored += same_base
    else:
        ok_restored += same_old
print("backs equal their approved version:", ok_restored, "of 11 (9 against 2258b475^, 2 against 4f81ded2)")

diff = subprocess.run(["git", "diff", "--name-only", "4f81ded2", "9ee54ea3", "--", "assets", "content/covers"], cwd=ROOT,
                      capture_output=True, text=True).stdout.split()
lv14 = [p for p in diff if any(k in p for k in ("Origins-1", "Origins-2", "Origins-3", "Quest-4", "origins-1", "origins-2",
                                                "origins-3", "quest-4"))]
print("level 1-4 paths in git diff --name-only 4f81ded2 9ee54ea3 (assets, content/covers):", lv14 or "none")
for f in sorted(glob.glob(f"{ROOT}/content/covers/*.json")):
    d = json.load(open(f))
    print(os.path.basename(f), "frontLogoScale:", d.get("frontLogoScale", "absent"))
