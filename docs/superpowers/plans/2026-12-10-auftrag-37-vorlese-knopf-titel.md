# Auftrag 37: Vorlese-Knopf der Kachel neben den Titel

**Ziel:** In der Kinder-Kachelansicht (dist/index.html) soll der Vorlese-Knopf nicht mehr über der Vorschaugrafik liegen, sondern neben dem Titel. Der Nutzer hat am 2026-12-10 so entschieden. Anlass: Bei den Werkstätten verdeckte der Knopf die Beschriftung der Karte oben rechts.

**Aufbau (core/index_template.html):**
- Der Knopf bleibt absolut positioniert, mit `top: calc(75cqi + .5rem)`. Die Kachel ist ein Container (`container-type: inline-size`) und das Bild hat das Format 4:3, deshalb sitzt der Knopf direkt unter dem Bild. Ohne `cqi` bleibt er wie bisher oben rechts.
- `.k-name::before` ist ein Float, der den Platz neben dem Knopf frei hält.
- Jedes Titelwort ist ein `.k-w` (inline-block, max-width 100 %). Passt ein Wort nicht neben den Knopf, rutscht es ganz darunter. Es bricht nur, wenn es breiter als die Kachel ist.
- Auf schmalen Bildschirmen sind Knopf und Schrift etwas kleiner.

## Task 1
- [x] RED `tests/e2e_regal.js`: Der Knopf liegt nicht über dem Bild und nicht über dem Text, sondern neben dem Titel und innerhalb der Kachel. Auf dem Handy wird kein Wort mitten im Wort umbrochen.
- [x] GREEN mit CSS und `nameKids`. Gegenproben: ohne Float bzw. ohne `.k-w` wird der Test rot.
- [x] Regal-Test mit `--webkit --shots`; Sichtprüfung bei 1280, 820 und 375 px.
- [x] Gesamte Testsammlung, Review, Merge, Push.
