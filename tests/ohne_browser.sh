#!/bin/bash
# DaZ: neu – alle Tests ohne Browser (GitHub Actions, schneller Gesamtcheck): Kern, Wortliste, Grammatik, Kisten, Übungs-Tests jeder App,
# W9-Lexikon, Größen- und Netzprüfung. Erwartet ein gebautes dist/ (python3 build.py --all --scorm). Die E2E-Tests brauchen Playwright: ./test.sh <app>.
set -eo pipefail
cd "$(dirname "$0")/.."
for f in tests/*.test.js; do node "$f" | tail -1; done
python3 tests/kiste_build_test.py 2>&1 | tail -1
node apps/_kiste/verben.test.js | tail -1
for m in apps/[!_]*/manifest.json; do
  app=$(basename "$(dirname "$m")")
  logik=$(python3 -c "import json,sys; print(json.load(open(sys.argv[1])).get('logik',''))" "$m")
  if [ -n "$logik" ]; then node "apps/$logik/tasks.test.js" "$app" | tail -1; else node "apps/$app/tasks.test.js" | tail -1; fi
done
python3 tools/w9_lexikon.py --check
python3 tests/check_dist.py
