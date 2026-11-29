"""Set approval.print of content/storytime/l2/w09..w16.json (text-level edit of that one key)."""
import json, sys
root = sys.argv[1]
PM1127 = '"the audit role passes the print proof (0 blockers, 0 majors)"'
PM1129 = ("\"proof v6 re-check of A6 pages 7 and 9: PASS. Elbow (p9): the sleeve and upper arm cut at the left and top edges "
          "is accepted as a natural close-up crop; the bent elbow is the clear focus. Tag (p7): clean, pure white, PASS. "
          "Grey square (n-9) stays as decided. Continue now: close Task 5.5e/5.5i with this decision (PM 2026-11-29 11:35), "
          "put the final A6, A5 and sticker kits in Drive with the proof v4 book as the unit-2 print set, give Monorepo the "
          "updated card pictures for the app (handoff folder + PM note), and close the track or name the last open task.\"")
words = (
    f"PM decision 2026-11-27: {PM1127}. "
    f"PM decision 2026-11-29 11:35: {PM1129} "
    "Audit results: ~/Desktop/handoff/storytime-l2u2-proof-v4-2026-11-28/print-audit-proof-v4.md (PASS WITH FIXES, 0 blockers); "
    "~/Desktop/handoff/storytime-l2u2-proof-v5-2026-11-29/print-audit-kit-v5.md (kit re-audit, FAIL on n-7 elbow, fixed by Forge r4); "
    "proof v6 kit re-check of A6 pages 7 and 9 (PM 2026-11-29 11:35, PASS, words above; proof v6 MANIFEST e79ed114d3cfb1dda84125848c76785f95534aa76a9e9e249cadac88327b312c)."
)
block = json.dumps({"status": "approved", "date": "2026-11-29", "words": words}, indent=2, ensure_ascii=False)
block = block.replace("\n", "\n    ")
old = '    "print": {\n      "status": "draft"\n    },'
new = '    "print": ' + block + ','
for n in range(9, 17):
    p = f"{root}/content/storytime/l2/w{n:02d}.json"
    s = open(p, encoding="utf-8").read()
    assert s.count(old) == 1, (p, s.count(old))
    open(p, "w", encoding="utf-8").write(s.replace(old, new))
    print("ok", n)
