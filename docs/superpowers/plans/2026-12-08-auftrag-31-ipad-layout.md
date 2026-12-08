# Auftrag 31 – iPad-Layout: Memory-Raster, lange Wörter, iPad-Formate in den Tests

> Ausführung inline (wie Auftrag 1–30). Auslöser: Rückmeldung einer Lehrkraft (sich überlagernde Karten auf einem iPad) und iPad-Suchlauf vom 2026-12-07.

**Goal:** Auf iPads (hoch und quer, auch iPad mini) überlappen keine Karten mehr; die Tests prüfen diese Formate dauerhaft.

**Spec:** DAZ-LERNAPPS.md T1 (Zielgeräte iPad), T7 (Wortkarten 36–48 px, keine Silbentrennung), T8, T13 (Bildschirmfotos in vier Formaten).

## Global Constraints
- Kinderschrift ≥ 20 px (layoutIssues), Tippflächen ≥ 48 px, keine Silbentrennung in Wörtern.
- Kernänderungen mit `// DaZ`-Kommentar, danach `python3 tools/kern_abgleich.py` und `docs/kern_abgleich.md` committen.

## Befunde (Suchlauf)
1. Hör-Memory: Kartenzahl = 2 × min(4|6|8, verschiedene Bilder der Stufe) → 4…16 Karten; CSS kennt nur n8/n12/n16, Feld nur über die Breite bemessen → K16 Stufe 4 (14 Karten) ragt im Querformat unter die Kopfleiste und unten heraus.
2. Wortknöpfe (`.pick-wort`, 1,6rem): Wörter bis 14 Buchstaben („Einkaufszettel“) ragen aus 4 Knöpfen nebeneinander (Hochformat ~150 px Inhalt) und knapp auch im Querformat.

## Review Focus
- Memory mit 4, 6, 10, 14 Karten (Stufen mit wenigen Bildern), Drehen hoch ↔ quer.
- Längstes Wort jeder Kiste in Blitz/Lesen-Knöpfen auf 744 px Breite.
- 1024×768 und Tafel dürfen sich nicht verschlechtern.
- Schrift bleibt ≥ 20 px.

### Task 1: Tests (RED)
- `tests/e2e_lib.js`: SIZES + `ipad_hoch: [744, 1063]`, `ipad_quer: [1133, 674]` (iPad mini, Safari-Fläche ohne Leiste); layoutIssues: „Text ragt aus Knopf“ (Textelement breiter als sein Knopf) und „Karten überlappen“ (Geschwister in Raster/Flex-Behältern).
- `tests/e2e_ipad.js`: alle Kisten × Memory × alle Stufen × N1/N2 in den iPad-Formaten + 1024×768; Blitz N2 mit dem längsten Wort jeder Kiste (Seed-Suche) in denselben Formaten. Erwartet RED: K16 Memory St4, K17 Blitz.
### Task 2: Memory-Raster
- Spalten je Kartenzahl und Ausrichtung (hoch 4 Spalten bis 16; quer n≤8: 4, n10: 5, n12: 6, n14: 7, n16: 8), Feldbreite zusätzlich durch die Höhe begrenzt (`--rows`).
### Task 3: Lange Wörter
- `textKnopf` markiert Knöpfe mit Wörtern > 10 Buchstaben (`lang`, 1,3rem ≥ 20 px); Raster mit langen Wörtern im Hochformat höchstens 2 (n4) bzw. 3 (n5/n6) Spalten.
### Task 4: Alle E2E mit --shots --webkit, weitere iPad-Befunde beheben, Suite, Review, Merge, Push.
