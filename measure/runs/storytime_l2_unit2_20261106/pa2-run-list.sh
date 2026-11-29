#!/bin/bash
set -e
cd /home/daniebo/Desktop/Workbooks
(
set -e
cd dashboard
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/content"
cp -rs "$(cd .. && pwd)/content/storytime" "$T/content/"
P="$T/content/storytime/l2/print"
rm -f "$P/pictures.json" "$P/pictures.md" "$P/card-pictures.json"
cp ../content/storytime/drafts/l2/w*.json "$T/content/storytime/l2/"
python3 -I - ../content/storytime/l2/print/card-pictures.json ../content/storytime/drafts/l2/print/card-pictures-u2.json "$P/card-pictures.json" <<'PY'
import json, os, sys
unit1, unit2, out = sys.argv[1:4]
entries = json.load(open(unit1)) + (json.load(open(unit2)) if os.path.exists(unit2) else [])
open(out, "w").write(json.dumps(entries, indent=2, ensure_ascii=False) + "\n")
PY
export WORKBOOKS_ROOT="$T" MASTERY_PHONICS_GRAPH="$(cd ../.. && pwd)/mastery-advantage/english/phonics/phonics-knowledge-space.json"
npx tsx scripts/storytime/print-pictures.ts --level 2 > /dev/null
mkdir -p ../content/storytime/drafts/l2/print
python3 -I - "$P/pictures.json" "$P/pictures.md" ../content/storytime/drafts/l2/print/pictures-u2.json ../content/storytime/drafts/l2/print/pictures-u2.md <<'PY'
import json, re, sys
src_json, src_md, out_json, out_md = sys.argv[1:5]
rows = [r for r in json.load(open(src_json)) if r["week"] >= 9]
open(out_json, "w").write(json.dumps(rows, indent=2, ensure_ascii=False) + "\n")
parts = re.split(r"(?m)^(?=## Week )", open(src_md).read())
keep = [p for p in parts[1:] if int(re.match(r"## Week (\d+)", p).group(1)) >= 9]
head = "# Storytime Advantage -- print picture list (Level 2, Unit 2)\n\nThe rows of weeks 9 to 16, with the card rows of unit 2, cut from the stage output of `print-pictures.ts --level 2`. `pictures-u2.json` is the machine list; this page is the readable copy.\n\n"
open(out_md, "w").write(head + "".join(keep))
cards = sum(1 for r in rows if r["use"] == "card")
print(len(rows), "rows,", cards, "card rows;", ", ".join(f"week {w}: {sum(1 for r in rows if r['week'] == w)}" for w in sorted({r['week'] for r in rows})))
PY
)
