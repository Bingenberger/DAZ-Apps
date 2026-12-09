# Auftrag 33 – Vorschaugrafiken der Themenkisten im Regal

> Ausführung inline. Auftrag vom 2026-12-08 („die Kisten in der Kachelansicht brauchen noch jeweils eine schöne Vorschaugrafik“), Kontaktbogen am 2026-12-09 freigegeben („Das passt so“).

**Goal:** Jede Themenkiste K0–K19 zeigt in der Übersicht (Kinder-Kacheln und Lehrkraft-Karten) eine Collage aus sechs freigegebenen BildWort-Bildern.

## Global Constraints
- Nur freigegebene Bilder aus assets/bildwort; Collagen sind die freigegebenen des Kontaktbogens (Auswahl unverändert).
- 512×384 JPEG (4:3, passend zu `.shot`/`.k-pic`), je Datei < 80 KB.
- `dist/` wird nie committet; build.py kopiert assets/vorschau/<stem>.jpg nach dist/vorschau/.

## Entscheidungen
- Generator `tools/vorschau_kisten.py` (Pillow) mit fester Bildauswahl je Kiste (Handauswahl K2, K13, K14, K16–K19; sonst die ersten sechs Wörter mit Bild aus den Paketen N1, dann N2); `--kontaktbogen` schreibt einen Bogen zur Freigabe.
- Pastellfarbe je Kiste aus dem Farbkreis (Reihenfolge K0…K19).
- Werkstätten W1–W10 bekommen (noch) keine Vorschau: Karte zeigt weiter das Kürzel.

### Task 1: Tests (RED)
- `tests/vorschau_test.py`: jede Kiste (apps/k*) hat assets/vorschau/<stem>.jpg, JPEG 512×384, < 80 KB; jedes Wort der Auswahl hat ein Bild; `build.py --index` in Projektkopie legt dist/vorschau/<stem>.jpg an und trägt `vorschau/<stem>.jpg` in index.html ein.
- `tests/e2e_regal.js`: Kachel der gebauten Attrappen-Kiste zeigt ein geladenes Vorschaubild (naturalWidth 512).
### Task 2: Generator, Bilder, build.py-Kopie, Hinweistext im Build
### Task 3: E2E regal --shots --webkit, Suite, Review, Merge, Push.
