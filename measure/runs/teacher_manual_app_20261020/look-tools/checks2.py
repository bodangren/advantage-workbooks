"""Phase 2 and 3 checks: quoted app labels per 'in app' box, and every quoted label against the app th.json.

Prints counts and page numbers; with --show prints Thai to the terminal only.
"""
import json
import re
import sys
from collections import Counter

SHOW = "--show" in sys.argv
OUT = "/home/daniebo/.cache/tm-look/text/"
TH = "/home/daniebo/Desktop/reading-advantage-monorepo/apps/primary-advantage/messages/th.json"
INAPP = "ในแอป"


def load(key):
    raw = open(OUT + key + ".txt", encoding="utf-8").read()
    parts = re.split(r"\n=====PAGE (\d+)=====\n", raw)
    return {int(parts[i]): parts[i + 1] for i in range(1, len(parts), 2)}


def flat(o, acc):
    if isinstance(o, dict):
        for v in o.values():
            flat(v, acc)
    elif isinstance(o, list):
        for v in o:
            flat(v, acc)
    elif isinstance(o, str):
        acc.append(re.sub(r"\s+", " ", o))
    return acc


live = load("live")
norm = lambda s: re.sub(r"\s+", " ", s).strip()

# boxes: title line "ในแอป" then the next 9 lines
boxes = []
for n, p in live.items():
    ls = [l.strip() for l in p.split("\n")]
    ls = [l for l in ls if l]
    for i, l in enumerate(ls):
        if l.endswith(INAPP) and len(l) <= len(INAPP) + 4:
            boxes.append((n, " ".join(ls[i + 1:i + 8])))
print("in-app boxes:", len(boxes))
quote_rx = re.compile(r"\"([^\"]{2,80})\"")
no_label = []
labels = Counter()
for n, body in boxes:
    q = quote_rx.findall(body)
    if not q:
        no_label.append(n)
    for x in q:
        labels[norm(x)] += 1
print("boxes with no quoted label in the first 7 lines:", no_label)
print("distinct quoted labels in boxes:", len(labels))
if SHOW:
    for k, v in labels.most_common(40):
        print("  %3d  %s" % (v, k))

# every quoted label in the whole text vs th.json
try:
    vals = flat(json.load(open(TH, encoding="utf-8")), [])
    big = "\n".join(vals)
except Exception as e:  # noqa
    print("th.json not readable:", type(e).__name__)
    big = ""
full = "\n".join(live.values())
joined = norm(full)
all_q = Counter(norm(x) for x in re.findall(r"\"([^\"]{2,80})\"", joined))
thai_q = {k: v for k, v in all_q.items() if re.search(r"[฀-๿]", k)}
print("distinct Thai quoted strings in manual:", len(thai_q))
missing = [k for k in thai_q if big and k not in big]
print("Thai quoted strings not found as substring in th.json:", len(missing))
if SHOW:
    for k in missing:
        print("  MISSING:", k)
