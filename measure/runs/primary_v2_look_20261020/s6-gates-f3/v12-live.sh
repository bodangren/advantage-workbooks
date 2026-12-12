#!/usr/bin/env bash
# S6-V12: one read-only public GET of each scanned address. No cookie, no auth header, no body.
# The first GET does not follow a redirect; the second GET reads the Location target.
set -uo pipefail
rc=0
for n in 1 8 14; do
  url="https://primary.reading-advantage.com/b/q5/$n"
  first=$(curl -sS -o /dev/null --max-redirs 0 -w '%{http_code} %{redirect_url}' -H 'Cookie:' "$url")
  code1=${first%% *}; loc=${first#* }
  want="https://primary.reading-advantage.com/th/b/q5/$n"
  body=$(mktemp)
  second=$(curl -sS -o "$body" -w '%{http_code} %{url_effective}' -H 'Cookie:' "$loc")
  code2=${second%% *}
  title=$(grep -o '<title[^>]*>[^<]*</title>' "$body" | head -1 | sed 's/<[^>]*>//g')
  rm -f "$body"
  ok=no; [ "$code1" = 307 ] && [ "$loc" = "$want" ] && [ "$code2" = 200 ] && [ "$title" = "Primary Advantage" ] && ok=yes
  echo "lesson $n: GET $url -> $code1 location $loc; GET location -> $code2 title '$title'; matches expectation: $ok"
  [ $ok = yes ] || rc=1
done
exit $rc
