# W8 Lese-Werkstatt (DAZ-LERNAPPS.md B3 W8)

`dist/w8_lesen.html` – sinnentnehmendes Lesen auf Wort-, Satz- und Textebene mit Texten quer durch die Themen K1–K7
(Schule, Pause, Körper, Familie, Kleidung, Essen).

## Dateien

| Datei | Inhalt |
|---|---|
| `data.js` | `LA.w8`: 40 Texte (`texte.N1`: 20 kurze Texte, `texte.N2`: 10 × 40–80 und 10 × 80–120 Wörter) mit 3–6 Fragen, Satz-Bild-Erzeugung `satzbild` und unabhängige Prüfung `passt`, `liesmach` (Szene wie K2), 11 Bildergeschichten, 6 Lesetexte für zwei, Wortschatz-Prüfung `fremdeWoerter`, Wort-Hilfe `neuFuer`, `wostehtFragen` |
| `app.js` | Übungen `wort`, `satzbild`, `stimmt`, `liesmach`, `text`, `wosteht`, `geschichte`, frei `theater` |
| `manifest.json` | 80 Wörter (78 mit Bild – Grenze T1: 80), 6 Stufen, 8 Übungen, Fehlercodes LV_*, Kompetenzen |
| `tasks.test.js` | Textzahl/-länge, Satzlänge, Antwortstellen, Wortschatz, Satz-Bild eindeutig, Bildergeschichten, Lesetheater, Übungen je Stufe × Lernweg |

## Stufen und Übungen

| Stufe | Inhalt | Übungen | N1 | N2 |
|---|---|---|---|---|
| 1 | Wörter | Wort und Bild (N1: Silbenbögen, 3 Bilder · N2: Blitzlesen, 4 Bilder) | ✓ | ✓ |
| 2 | kurze Sätze | Satz und Bild (Menge, Ding), Stimmt das? | ✓ | ✓ |
| 3 | längere Sätze | Satz und Bild (Ort *auf/unter/neben*, zwei Dinge), Stimmt das?, Lies und mach | ✓ | ✓ |
| 4 | Texte mit 3–6 Sätzen | Text und Fragen, Wo steht das?, Bildergeschichte (3–4 Bilder), Lesetheater 👥 | ✓ | ✓ |
| 5 | Texte mit 40–80 Wörtern | Text und Fragen, Wo steht das?, Bildergeschichte (bis 5 Bilder) | | ✓ |
| 6 | Texte mit 80–120 Wörtern, Schlussfolgern | Text und Fragen, Wo steht das?, Bildergeschichte (bis 6 Bilder) | | ✓ |

- **Text und Fragen:** Eine Runde = alle Fragen eines Texts nacheinander. Fragearten Bild, Auswahl, richtig/falsch, Reihenfolge;
  Ebenen lokal, Hauptaussage (global), Schlussfolgern, Reihenfolge, Wortbedeutung. Hilfe 1 markiert die Antwortstelle im Text.
- **Wo steht das?:** Frage lesen, Satz mit der Antwort antippen. Geprüft wird die Satz-Kennung. Gefragt wird nur, wo das Antwortwort
  in genau einem Satz steht. Ohne Wort-Hilfe, damit jeder Tipp in den Satz ihn wählt.
- **Wort-Hilfe:** Nomen mit Bild sind antippbar (Bild und Artikel). Die Zahl der Wort-Hilfen je Frage steht im Protokoll (`data.wortHilfen`).
- **Satz und Bild:** Drei Bilder, genau eines passt. Unterschied in Menge, Ding oder Ort; die Prüfung `passt` liest den Satz selbst.
  Farbe entfällt, weil die Dingbilder farbig festgelegt sind.
- **Lesetheater:** Zwei Rollen, Zeilen abwechselnd, jede Zeile vorlesbar; ohne Prüfung. Nichtleser mit Gerätestimme sehen nur diese Übung.

## Wortschatz

Jedes Textwort ist Grundwortschatz (Kisten-Liste plus W8-Liste häufiger Wörter in `data.js`), ein Name oder eine Form eines Manifest-Worts.
Neue Texte dürfen nur vorhandene Bildwörter nutzen, die Grenze von 80 Wörtern ist erreicht.

## Fehlercodes (Anhang 1)

`LV_LOKAL` Information nicht gefunden · `LV_GLOBAL` Hauptaussage · `LV_SCHLUSS` Schlussfolgerung · `LV_REIHE` Reihenfolge · `LV_WORT` Wortbedeutung.

## Abnahme

`./test.sh w8_lesen --shots --webkit` – Datentests, Übungen, E2E (Runden je Übung und Stufe N1/N2, Wort-Hilfe im Protokoll, Satz antippen,
Ortsbilder, Lesetheater, Nichtleser, Layout in vier Formaten).
