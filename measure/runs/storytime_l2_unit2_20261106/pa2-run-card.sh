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
npx tsx -e "$(cat <<'TS'
import fs from 'fs';
import path from 'path';
import { readLevelWeeks, STORYTIME_ROOT } from './lib/storytime/files';
import { storytimeCardKit, storytimeCardPictureMatchLines } from './lib/storytime/print/card-kit';
const weeks = readLevelWeeks(STORYTIME_ROOT, 2).flatMap((w) => (w.week && w.week.meta.week >= 9 ? [w.week] : []));
const rows = JSON.parse(fs.readFileSync(path.join(STORYTIME_ROOT, 'l2', 'print', 'pictures.json'), 'utf8'));
const all = new Set(rows.map((row) => row.id));
const lines = storytimeCardPictureMatchLines(storytimeCardKit(weeks).cards, rows, all, new Map());
const none = lines.filter((line) => (line.split('\t')[2] ?? '').startsWith('none'));
console.log(lines.join('\n'));
console.log(`weeks ${weeks.map((w) => w.meta.week).join(',')}; picture-type cards ${lines.length}; none ${none.length}`);
process.exitCode = none.length ? 1 : 0;
TS
)"
)
