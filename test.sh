#!/bin/bash
# übernommen aus lernapps@d87fb1d
# DaZ: zusätzlich Wortliste, Grammatik, Schreibcheck, Kursbaukasten-Bibliothek; Themenkisten (Manifest mit logik) mit gemeinsamer Kisten-Logik; A36: Standard-App k2_schulsachen (Demo-App z0 entfernt)
# Baut eine App und führt alle Tests aus:  ./test.sh [app] [--shots] [--webkit]     (Standard: k2_schulsachen)
# Umgebung: PW_PATH = Pfad zum playwright-Modul, CHROME_PATH = Chromium (optional).
cd "$(dirname "$0")" || exit 1
app=k2_schulsachen; flags=()
for a in "$@"; do case "$a" in --*) flags+=("$a");; *) app="$a";; esac; done
[ -f tests/env.local.sh ] && . tests/env.local.sh
export PW_PATH=${PW_PATH:-playwright}
set -eo pipefail      # DaZ: sonst verdeckt „| tail -1“ einen roten Unit-Test
python3 build.py "$app" --scorm
node tests/core.test.js | tail -1
node tests/learningview.test.js | tail -1
node tests/woerter.test.js | tail -1
node tests/grammatik.test.js | tail -1
node tests/schreibcheck.test.js | tail -1
node tests/baukasten.test.js | tail -1
logik=$(python3 -c "import json,sys; print(json.load(open('apps/$app/manifest.json')).get('logik',''))")
if [ -n "$logik" ]; then
  node "apps/$logik/tasks.test.js" "$app" | tail -1
  if [ -f "apps/$logik/verben.test.js" ]; then node "apps/$logik/verben.test.js" | tail -1; fi
  node tests/kisten.test.js | tail -1
  python3 tests/kiste_build_test.py 2>&1 | tail -1
else
  node "apps/$app/tasks.test.js" | tail -1
fi
python3 tests/check_dist.py
e2e="tests/e2e_$app.js"; [ -f "$e2e" ] || e2e="tests/e2e_${app%%_*}.js"
node "$e2e" "${flags[@]}"
