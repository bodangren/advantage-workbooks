#!/usr/bin/env python3
"""Build the unit 2 app packages of weeks 9 to 16 (create-only).

One parent folder, one sub-folder for each week (the E5 form of the package
track `storytime_week_package_20261022`, Phase 9 and Phase 13): the week file
and every media file that it names, the 2 provenance files, the sentence
manifest, MANIFEST.txt, README.txt. Every payload file comes from
`git show <SRC>:content/storytime/<path>`. The parent folder holds its own
MANIFEST.txt (SHA-256 of every file of the 8 sub-folders) and README.txt.

Usage: t64-package-build.py <output-parent-folder> [--dry-run]
The script never prints the text of a week file (the files hold Thai).
"""
import hashlib
import json
import os
import re
import subprocess
import sys

REPO = "/home/daniebo/Desktop/Workbooks"
SRC = subprocess.run(["git", "-C", REPO, "rev-parse", "46ccf50c"],
                     capture_output=True, text=True, check=True).stdout.strip()
PREV = subprocess.run(["git", "-C", REPO, "rev-parse", "4eb5418c"],
                      capture_output=True, text=True, check=True).stdout.strip()
DATE = "2026-11-29"
SENDER = "Workbooks session, measure-jr-green (Task 6.4 build, storytime_l2_unit2_20261106)"
WEEKS = range(9, 17)
EXTS = ("mp3", "wav", "m4a", "aac", "ogg", "opus", "mp4", "m4v", "webm", "mov",
        "jpg", "jpeg", "png", "webp", "gif", "svg", "pdf")
MEDIA_RE = re.compile(r"\.(" + "|".join(EXTS) + r")$", re.IGNORECASE)
PATH_RE = re.compile(r"^[A-Za-z0-9._/-]+$")
# The app pictures that differ from the media of Task 6.3 (commit 1fed07d8).
CHANGED_WEEKS = {10, 11, 12}


def git_show(commit, path):
    out = subprocess.run(["git", "-C", REPO, "show",
                          f"{commit}:content/storytime/{path}"],
                         capture_output=True)
    return out.stdout if out.returncode == 0 else None


def walk_strings(obj, acc):
    if isinstance(obj, str):
        acc.append(obj)
    elif isinstance(obj, dict):
        for v in obj.values():
            walk_strings(v, acc)
    elif isinstance(obj, list):
        for v in obj:
            walk_strings(v, acc)


def sha(blob):
    return hashlib.sha256(blob).hexdigest()


def plan_week(n):
    tag = f"w{n:02d}"
    week_blob = git_show(SRC, f"l2/{tag}.json")
    if week_blob is None:
        raise SystemExit(f"STOP: no week file at source for {tag}")
    acc = []
    walk_strings(json.loads(week_blob), acc)
    named = sorted({s for s in acc if MEDIA_RE.search(s)})
    payload, missing = [], []
    for p in named:
        if not PATH_RE.match(p):
            raise SystemExit(f"STOP: bad path {p!r} in {tag}")
        (payload if git_show(SRC, p) is not None else missing).append(p)
    for p in (f"l2/media/{tag}/books/pictures.sha256",
              f"l2/media/{tag}/family/pictures.sha256",
              f"l2/media/{tag}/sentences/manifest.json"):
        if git_show(SRC, p) is not None:
            payload.append(p)
    payload.append(f"l2/{tag}.json")
    return tag, sorted(set(payload)), missing, week_blob


def main():
    out_parent = sys.argv[1]
    dry = "--dry-run" in sys.argv
    plans = {n: plan_week(n) for n in WEEKS}
    summary = []
    for n, (tag, payload, missing, _) in plans.items():
        line = f"{tag}: payload {len(payload)}, named but absent at source: {len(missing)}"
        print(line)
        for m in missing:
            print(f"   MISSING {m}")
        summary.append((tag, len(payload), missing))
    if dry:
        return 0
    if os.path.exists(out_parent):
        raise SystemExit(f"STOP: {out_parent} already exists (create-only)")
    os.makedirs(out_parent)
    all_rows = []  # (sha, relpath from the parent)
    week_info = {}
    for n, (tag, payload, missing, week_blob) in plans.items():
        folder = f"{tag}-storytime-app-package"
        target = os.path.join(out_parent, folder)
        cur = {}
        for p in payload:
            blob = git_show(SRC, p)
            dest = os.path.join(target, p)
            os.makedirs(os.path.dirname(dest), exist_ok=True)
            with open(dest, "wb") as fh:
                fh.write(blob)
            cur[p] = sha(blob)
        if cur[f"l2/{tag}.json"] != sha(week_blob):
            raise SystemExit(f"STOP: week file of {tag} is not byte-equal")
        # The files that differ from the media before this commit (Task 6.3).
        changed = []
        if n in CHANGED_WEEKS:
            for p in payload:
                old = git_show(PREV, p)
                if old is None or sha(old) != cur[p]:
                    changed.append((p, sha(old) if old else "", cur[p]))
        lines = ["source-repo: Workbooks",
                 "source-path: content/storytime/",
                 f"source-commit: {SRC}",
                 f"workbooks-commit: {SRC}",
                 ""]
        lines += [f"{cur[p]}  {p}" for p in payload]
        lines.append("")
        lines.append("# Changed since the earlier media of Task 6.3 (commit 1fed07d8; "
                     "no earlier package of this week was sent):")
        if changed:
            for p, old, new in changed:
                lines += [f"# {p}", f"#   old-sha256: {old}", f"#   new-sha256: {new}"]
        else:
            lines.append("# none")
        if missing:
            lines.append("")
            lines.append("# Named by the week file but not at the source commit (not in this package):")
            lines += [f"# {m}" for m in missing]
        lines += ["", f"date: {DATE}", f"sender: {SENDER}"]
        manifest = ("\n".join(lines) + "\n").encode("utf-8")
        with open(os.path.join(target, "MANIFEST.txt"), "wb") as fh:
            fh.write(manifest)
        if changed:
            ch_text = "\n".join(f"- {p}" for p, _, _ in changed)
            ch_text = ("The app pictures that changed since the media of Task 6.3 "
                       "(they now match the print book):\n" + ch_text)
        else:
            ch_text = "No file changed since the media of Task 6.3."
        miss_text = ("Missing: none." if not missing else
                     "Missing (named by the week file, not at the source commit):\n"
                     + "\n".join(f"- {m}" for m in missing))
        readme = (f"Storytime app package {tag} ({DATE})\n"
                  f"Source: Workbooks commit {SRC[:8]}, base path content/storytime/\n\n"
                  f"This is the first package of week {n} of unit 2 (Level 2). It holds the week file "
                  f"l2/{tag}.json, every media file that the week file names, the provenance file of the "
                  "book pictures, the provenance file of the family pictures, and the sentence clip manifest, "
                  "when the week has them.\n\n"
                  f"{ch_text}\n\n{miss_text}\n\n"
                  "Receiving check: run `sha256sum -c MANIFEST.txt` in this folder. Each line must show OK. "
                  f"The week file l2/{tag}.json must equal `git show {SRC[:8]}:content/storytime/l2/{tag}.json`. "
                  "Each path is relative to content/storytime/.\n")
        with open(os.path.join(target, "README.txt"), "w", encoding="utf-8") as fh:
            fh.write(readme)
        for rel in sorted(cur):
            all_rows.append((cur[rel], f"{folder}/{rel}"))
        all_rows.append((sha(manifest), f"{folder}/MANIFEST.txt"))
        all_rows.append((sha(readme.encode("utf-8")), f"{folder}/README.txt"))
        week_info[n] = dict(folder=folder, payload=len(payload), missing=missing,
                            changed=changed, manifest=sha(manifest))
    # The top README (the weeks, what changed, the receiving check).
    rows = []
    for n, info in week_info.items():
        miss = ("none" if not info["missing"] else
                f"{len(info['missing'])} file(s), listed in its MANIFEST.txt")
        rows.append(f"- {info['folder']}: {info['payload']} files; missing: {miss}")
    changed_lines = []
    for n, info in week_info.items():
        for p, old, new in info["changed"]:
            changed_lines.append(f"- {p}\n  old-sha256: {old}\n  new-sha256: {new}")
    top_readme = (
        f"Storytime Level 2 unit 2, app packages of weeks 9 to 16 ({DATE})\n"
        f"Source: Workbooks commit {SRC[:8]}, base path content/storytime/\n"
        "Sender: Workbooks session (Task 6.4 of the track storytime_l2_unit2_20261106)\n\n"
        "Folders (one package for each week, in the form of the earlier w<nn>-storytime-app-package folders):\n"
        + "\n".join(rows) + "\n\n"
        "What changed since the media of Task 6.3: the app pictures of 4 book pages now match the print "
        "book. The 4 JPEG files and the 3 provenance files differ from the earlier media in git "
        "(commit 1fed07d8). No earlier unit 2 package was sent, so each folder is a first package.\n"
        + "\n".join(changed_lines) + "\n\n"
        "Receiving check for Monorepo: run `sha256sum -c MANIFEST.txt` in this folder (every line OK), "
        "and `sha256sum -c MANIFEST.txt` in each week folder. Each week file must equal "
        f"`git show {SRC[:8]}:content/storytime/l2/w<nn>.json`. Each path is relative to content/storytime/ "
        "and matches [A-Za-z0-9._/-]. Then load each week with the field contract of Hand-off 1.\n")
    with open(os.path.join(out_parent, "README.txt"), "w", encoding="utf-8") as fh:
        fh.write(top_readme)
    all_rows.append((sha(top_readme.encode("utf-8")), "README.txt"))
    all_rows.sort(key=lambda r: r[1])
    top = ["source-repo: Workbooks", "source-path: content/storytime/",
           f"source-commit: {SRC}", f"workbooks-commit: {SRC}", ""]
    top += [f"{h}  {p}" for h, p in all_rows]
    top += ["", f"date: {DATE}", f"sender: {SENDER}"]
    top_blob = ("\n".join(top) + "\n").encode("utf-8")
    with open(os.path.join(out_parent, "MANIFEST.txt"), "wb") as fh:
        fh.write(top_blob)
    print(f"top MANIFEST sha256: {sha(top_blob)}")
    for n, info in week_info.items():
        print(f"{info['folder']}: payload {info['payload']}, missing {len(info['missing'])}, "
              f"changed {len(info['changed'])}, manifest {info['manifest']}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
