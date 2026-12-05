# DaZ-Lernapps (GGS Niederkassel)

Lernapps für Deutsch als Zweitsprache in der Grundschule: Themenkisten (Wortfelder) und Sprach-Werkstätten auf zwei Niveaus (N1 Ankommen, N2 Ausbauen). Bilder aus BildWort (symbole.urff.app, CC BY 4.0).

Arbeitsgrundlage: `DAZ-LERNAPPS.md`. Technisches Vorbild und Herkunft des Kerns: `../lernapps` (Stand `d87fb1d`, siehe `docs/kern_abgleich.md`).

## Bauen und testen

```bash
python3 build.py <app> --scorm      # dist/<datei>.html und SCORM-Paket
python3 build.py --all --scorm      # alle Apps, Regal, Sammel-ZIPs
./test.sh <app> [--shots] [--webkit]
```

Browser-Tests brauchen Playwright; Pfade stehen in `tests/env.local.sh`.

Veröffentlichung: `WEB` in `build.py` ist ein Platzhalter (`https://bingenberger.github.io/daz_lernapps/`), bis das Repository angelegt ist.
