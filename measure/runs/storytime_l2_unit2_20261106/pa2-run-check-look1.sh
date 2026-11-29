#!/bin/bash
set -e
cd /home/daniebo/Desktop/Workbooks
export FORGE_FOLDER=/home/daniebo/Desktop/handoff/storytime-l2u2-book-pictures-look1
(
set -e
cd dashboard
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
mkdir -p "$T/content"
cp -rs "$(cd .. && pwd)/content/storytime" "$T/content/"
P="$T/content/storytime/l2/print"
rm -f "$P/card-pictures.json"
cp ../content/storytime/drafts/l2/w*.json "$T/content/storytime/l2/"
python3 -I - ../content/storytime/l2/print/card-pictures.json ../content/storytime/drafts/l2/print/card-pictures-u2.json "$P/card-pictures.json" <<'PY'
import json, os, sys
unit1, unit2, out = sys.argv[1:4]
entries = json.load(open(unit1)) + (json.load(open(unit2)) if os.path.exists(unit2) else [])
open(out, "w").write(json.dumps(entries, indent=2, ensure_ascii=False) + "\n")
PY
export WORKBOOKS_ROOT="$T" MASTERY_PHONICS_GRAPH="$(cd ../.. && pwd)/mastery-advantage/english/phonics/phonics-knowledge-space.json"
npx tsx scripts/storytime/check-storytime-pictures.ts --batch "$FORGE_FOLDER" --level 2 --weeks 9,10,11,12,13,14,15,16
)
