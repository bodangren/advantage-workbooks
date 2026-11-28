"""Match the JPEGs embedded in manual PDFs (pdfimages -j output) to the tracked app screenshots.

Usage: python3 -I imgmatch.py <clone-assets-dir> <git-repo> <extract-dir> [<extract-dir> ...]
Prints sha256 prefixes and asset names only.
"""
import hashlib
import os
import subprocess
import sys


def sha(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def main() -> int:
    assets_dir, repo = sys.argv[1], sys.argv[2]
    head = {}
    for name in sorted(os.listdir(assets_dir)):
        if name.endswith(".jpg"):
            head[sha(open(os.path.join(assets_dir, name), "rb").read())] = name + " (HEAD)"
    # Older versions of progress-grid.jpg.
    revs = subprocess.run(["git", "-C", repo, "log", "--format=%h", "--", "dashboard/assets/teacher-manual/app/progress-grid.jpg"], capture_output=True, text=True, check=True).stdout.split()
    old = {}
    for r in revs:
        data = subprocess.run(["git", "-C", repo, "show", f"{r}:dashboard/assets/teacher-manual/app/progress-grid.jpg"], capture_output=True, check=True).stdout
        old[sha(data)] = f"progress-grid.jpg @ {r}"
    print("progress-grid versions:", {k[:12]: v for k, v in old.items()})
    for d in sys.argv[3:]:
        print("==", d)
        unmatched = 0
        for f in sorted(os.listdir(d)):
            h = sha(open(os.path.join(d, f), "rb").read())
            label = head.get(h) or old.get(h) or "NO MATCH"
            if label == "NO MATCH":
                unmatched += 1
            print(f, h[:12], label)
        print("unmatched:", unmatched)
    return 0


sys.exit(main())
