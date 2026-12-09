# Auftrag 34: Vorschaugrafiken der Werkstätten W1–W10

**Ziel:** Jede Werkstatt bekommt wie die Kisten (Auftrag 33) eine Vorschaugrafik in der Kachelansicht.
Der Nutzer hat den Kontaktbogen am 2026-12-09 freigegeben („Die Vorschaubilder passen so“).

**Aufbau:** Der Generator `tools/vorschau_werkstaetten.py` schreibt 512×384-JPEGs nach `assets/vorschau/<stem>.jpg`.
Die Karten tragen Beschriftungen zum Thema der Werkstatt. `build.py --index` kopiert sie schon (A33), deshalb ist am Bau nichts zu ändern.

## Task 1: Generator, Bilder, Tests
- [ ] RED: `tests/vorschau_test.py` prüft auch alle `apps/w*`:
  - es gibt ein Bild (JPEG, 512×384, < 80 KB);
  - in der Auswahl jeder Werkstatt sind 6 Karten (bzw. 3 bei W5/W6) und jedes Bild ist ein freigegebenes BildWort;
  - `build.py --index` trägt `vorschau/w1_artikel.jpg` ein.
- [ ] GREEN: Generator nach `tools/` übernehmen und die Bilder erzeugen (gleiche Bytes wie der freigegebene Kontaktbogen).
- [ ] `build.py --index`: 30 Apps, keine ohne Vorschaubild; E2E Regal mit `--webkit`.
- [ ] Gesamte Testsammlung, Review, Merge, Push.
