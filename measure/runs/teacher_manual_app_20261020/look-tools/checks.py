"""Phase 2 to 4 text checks on the per-page text of the two PDFs.

Reads /home/daniebo/.cache/tm-look/text/{live,after}.txt (made by facts.py).
Prints page numbers and counts. With --show it prints Thai line text to the terminal only (never to an artifact).
"""
import re
import sys

SHOW = "--show" in sys.argv
OUT = "/home/daniebo/.cache/tm-look/text/"


def load(key):
    raw = open(OUT + key + ".txt", encoding="utf-8").read()
    parts = re.split(r"\n=====PAGE (\d+)=====\n", raw)
    pages = {}
    for i in range(1, len(parts), 2):
        pages[int(parts[i])] = parts[i + 1]
    return pages


def lines(p):
    return [ln.strip() for ln in p.split("\n") if ln.strip()]


live = load("live")
after = load("after")

# footer check: last line = "หน้า N" with the same N
foot_th = "หน้า"  # หน้า
foot_bad, foot_ok = [], 0
last_content = {}
for n, p in live.items():
    ls = lines(p)
    if n == 1:
        continue
    m = re.fullmatch(foot_th + r"\s*(\d+)", ls[-1]) if ls else None
    if m and int(m.group(1)) == n:
        foot_ok += 1
    else:
        foot_bad.append(n)
    last_content[n] = ls[-2] if len(ls) >= 2 else ""
print("footers_ok_pages_2_to_182:", foot_ok, "bad:", foot_bad)
print("page1_has_footer_text:", bool(re.search(foot_th + r"\s*1\s*$", live[1].strip())))
foot_bad_a = []
for n, p in after.items():
    if n == 1:
        continue
    ls = lines(p)
    m = re.fullmatch(foot_th + r"\s*(\d+)", ls[-1]) if ls else None
    if not (m and int(m.group(1)) == n):
        foot_bad_a.append(n)
print("after_footers_bad:", foot_bad_a)

# last content line per page: short lines may be a title alone at the foot
period_rx = re.compile(r"^คาบที่\s*\d")  # คาบที่ N
print("pages whose last content line starts with 'period N' (heading at foot):",
      [n for n, l in last_content.items() if period_rx.match(l)])
spell = "การสะกดคำ"  # การสะกดคำ
print("pages whose last content line contains the spelling title:",
      [n for n, l in last_content.items() if spell in l])
# generic: the last content line is short (<= 45 chars) -> list for eye check
short = {n: l for n, l in last_content.items() if len(l) <= 45}
print("pages with short last content line (<=45 chars):", len(short))
if SHOW:
    for n, l in sorted(short.items()):
        print("  p%d: %s" % (n, l))

# markup leakage
for key, pg in (("live", live), ("after", after)):
    full = "\n".join(pg.values())
    print(key, "markup:", {k: len(re.findall(k, full)) for k in ("<span", "</", "&nbsp;", "&amp;", "&lt;", "class=", "undefined", "null", "NaN", "\\{\\{", "\\[object")})

# Phase 2 text counts
full = "\n".join(live.values())
print("Reading Advantage (any):", len(re.findall("Reading Advantage", full)))
if SHOW:
    for n, p in live.items():
        for ln in lines(p):
            if "Reading Advantage" in ln:
                print("  RA p%d: %s" % (n, ln))
print("chatbot|แชท|AI:", {k: len(re.findall(k, full, re.I)) for k in ("chatbot", "แชท", "\\bAI\\b", "แชต")})
if SHOW:
    for n, p in live.items():
        for ln in lines(p):
            if re.search(r"\bAI\b|chatbot|แชท", ln, re.I):
                print("  AI p%d: %s" % (n, ln))

inapp = "ในแอป"  # ในแอป
box_pages = [n for n, p in live.items() if any(l == inapp or l.startswith(inapp + " ") or l == "□ " + inapp for l in lines(p))]
print("'in app' title lines per page (count pages):", len(box_pages))
cnt = sum(1 for n, p in live.items() for l in lines(p) if l.endswith(inapp) and len(l) <= len(inapp) + 4)
print("'in app' title line total:", cnt)

# 13 printed steps per lesson: English step names
names = ["Before You Read", "Key Vocabulary", "Read the Article", "Collect Vocabulary", "Deep Reading Notes",
         "Collect Sentences", "Comprehension Check", "Guided Response", "Vocabulary Practice", "Sentence Practice",
         "Guided Writing", "Language Questions", "Lesson Reflection"]
for nm in names:
    print("step name %-22s occurrences: %d" % (nm, len(re.findall(r"(?m)^\s*ขั้นตอนที่\s*\d+\s+" + re.escape(nm), full))))
lesson_rx = re.compile(r"บทเรียนที่\s*(\d+):")  # บทเรียนที่ N:
print("lesson headings:", sorted(set(int(x) for x in lesson_rx.findall(full))))

# help box: contact items per line (page 13 live, after)
for key, pg in (("live", live), ("after", after)):
    p13 = pg[13]
    ls = lines(p13)
    idx = [i for i, l in enumerate(ls) if "support@" in l or "099" in l or "LINE" in l]
    print(key, "p13 contact lines:", [ls[i] if SHOW else len(ls[i]) for i in idx])
    ph = re.findall(r"0\d{2}-\d{3}-\d{4}", p13)
    print(key, "p13 phone whole on one line:", ph)
