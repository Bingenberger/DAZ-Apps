# W7 Wie ist es? (DAZ-LERNAPPS.md B3 W7)

`dist/w7_adjektive.html` – Adjektive: Farben lesen und malen, Gegensätze, *Der Elefant ist groß.*, Rätsel, Vergleichen (*größer, am größten*)
und in N2 die Endungen nach *der/die/das* und *ein/eine* (*der rote Ball – ein roter Ball*).

## Dateien

| Datei | Inhalt |
|---|---|
| `data.js` | `LA.w7`: Farben (Hex-Werte), Gegensatz-Paare `PAARE`/`gegenteil`/`paare(lp)`, Steigerung `steigerung`/`steigFehler` (Superlativ als Tabelle), Rätsel-Merkmale `MERKMALE`/`raetsel`/`ablenkerNomen`, Mal-Nomen, `adjNp`, Prüfung `pruefeEndung` |
| `app.js` | Übungen `male`, `gegensatz`, `satz`, `raetsel`, `steigern`, `endung`; frei: `profi` |
| `manifest.json` | 35 Adjektive, 29 Nomen (alle mit Bild), 7 Stufen, 7 Übungen, Fehlercodes, Kompetenzen |
| `tasks.test.js`, `app.tests.js` | Daten (Paare, Steigerung, Merkmale, Endungen), Übungen je Stufe × Lernweg |

## Bilder

Keine eigenen Zeichnungen. **Malen:** das BildWort-Bild wird grau gezeigt; eine Farbschicht mit dem Bild als Maske (`mix-blend-mode: multiply`) färbt es
in der gewählten Farbe. **Wer ist größer?** zeigt dasselbe Bild in drei Größen (gemischt angeordnet). Rätsel-Merkmale enthalten nur, was im Bild zu sehen
oder allgemein wahr ist (die Banane ist gelb und lang, der Elefant schwer).

## Stufen und Übungen

| Stufe | Inhalt | Übungen | N1 | N2 |
|---|---|---|---|---|
| 1 | Farben | Lies und male 🔇 (N1 sechs Grundfarben) | ✓ | ✓ |
| 2 | Gegensätze | Gegensatz-Paare 🔇 | ✓ | ✓ |
| 3 | *Der Elefant ist groß.* | Gegensatz-Paare, Wie ist es?, Rätsel (N2) | ✓ | ✓ |
| 4 | *größer, am größten* | Wer ist größer? (Bilder in drei Größen; Formen *kalt – kälter – am kältesten*) | | ✓ |
| 5 | *der rote Ball* (Nominativ *Das ist …*, Akkusativ *Ich male …*) | Der rote Ball | | ✓ |
| 6 | *ein roter Ball* | Der rote Ball | | ✓ |
| 7 | Profi | Rätsel für Partner 👥: Kind A wählt ein Bild und zwei Karten, Kind B rät | | ✓ |

- **Diagnose:** `ADJ_GEGENSATZ` (Gegenteil gewählt), `ADJ_STEIG` (*am größer*, *mehr groß*, mittleres Bild), `ADJ_ENDUNG`, `ADJ_ART_KONGR` (Endung eines anderen Genus/Artikels), `WORT_VERWECHSELT` (andere Farbe / anderes Wort).
- **Steigerung:** Superlativ aus einer Tabelle; Nebenformen (*am neusten*, *am frühsten*) werden nie als Fehlform angeboten.
- **Endungen:** ohne *lila* und *rosa* (umgangssprachlich undekliniert).
- **Hilfen:** H1 eine Wahl weniger / Satz noch einmal / Regel (*nach der, die, das: meist -e*); H2 Lösung.
- **Nichtleser:** Lies und male und Gegensatz-Paare (nur mit Gerätestimme; Satz bzw. Wort wird nur vorgelesen).
- **Rätsel für Partner (zu zweit):** Das Rätsel muss zum Bild passen und darf auf kein anderes der vier Bilder zutreffen.

## Tests

`./test.sh w7_adjektive --shots --webkit`
