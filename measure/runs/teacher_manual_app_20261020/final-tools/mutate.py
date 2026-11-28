"""Break one guarded behaviour in a scratch clone, to prove that the track's tests fail when the code breaks.

Usage: python3 -I mutate.py <clone-dashboard-dir> cjk|ra|margin|restore
`restore` writes back every file that an earlier run changed (backups live in <clone-dashboard-dir>/../.mutate-backup).
Prints the kind and the number of replacements only (the Thai text is never printed).
"""
import os
import sys

CJK_WORD = "思考"  # the two ideographs that the draft Thai text held
THAI_TEACHER = "ครู"  # the Thai word for "teacher", an anchor in th.ts


def backup_path(root: str, path: str) -> str:
    return os.path.join(root, "..", ".mutate-backup", os.path.relpath(path, root).replace(os.sep, "__"))


def replace_first(root: str, path: str, old: str, new: str) -> int:
    text = open(path, encoding="utf-8").read()
    if old not in text:
        return 0
    bp = backup_path(root, path)
    os.makedirs(os.path.dirname(bp), exist_ok=True)
    if not os.path.exists(bp):
        open(bp, "w", encoding="utf-8").write(text)
    open(path, "w", encoding="utf-8").write(text.replace(old, new, 1))
    return 1


def restore(root: str) -> int:
    bdir = os.path.join(root, "..", ".mutate-backup")
    n = 0
    if os.path.isdir(bdir):
        for name in os.listdir(bdir):
            rel = name.replace("__", os.sep)
            open(os.path.join(root, rel), "w", encoding="utf-8").write(open(os.path.join(bdir, name), encoding="utf-8").read())
            os.remove(os.path.join(bdir, name))
            n += 1
    print("restore files", n)
    return 0


def main() -> int:
    root, kind = sys.argv[1], sys.argv[2]
    base = f"{root}/lib/teacher-manual"
    if kind == "restore":
        return restore(root)
    if kind == "cjk":
        n = replace_first(root, f"{base}/i18n/th.ts", THAI_TEACHER, THAI_TEACHER + CJK_WORD)
    elif kind == "ra":
        n = replace_first(root, f"{base}/i18n/en.ts", " app", " Reading Advantage app")
    elif kind == "margin":
        n = replace_first(root, f"{base}/document-wrapper.ts", "a4: { size: 'A4', margin: '18mm'", "a4: { size: 'A4', margin: '10mm'")
    else:
        print("unknown kind")
        return 2
    print(kind, "replacements", n)
    return 0 if n == 1 else 1


sys.exit(main())
