# W2 Mehrzahl-Werkstatt (DAZ-LERNAPPS.md B3 W2)

`dist/w2_mehrzahl.html` – Pluralmuster sichtbar machen: Einzahl und Mehrzahl hören, die richtige Mehrzahl wählen, aus Wortkarte, Endungskarte und
Umlautpunkten bauen, Mehrzahlwörter in die Muster-Häuser sortieren (Endung auf dem Dach), schreiben, mit Zahlwort zählen, Regeln erforschen.

## Dateien

| Datei | Inhalt |
|---|---|
| `data.js` | `LA.w2`: Häuser `e`, `n` (-n/-en), `er`, `s`, `0` (keine Endung), Umlaut als Zusatz; `haus`, `mitUmlaut`, `endung`, `stufePasst`, `bau`, `pruefeForm`, `zaehl`, Regeln `REGELN`/`regelVon` |
| `app.js` | Übungen `einsviele`, `hoeren`, `bauen`, `haeuser`, `schreiben`, `zaehlen`, `forscher` |
| `manifest.json` | 94 Nomen mit Bild (Quote je Muster), 6 Stufen, 7 Übungen, Fehlercodes, Kompetenzen |
| `tasks.test.js`, `app.tests.js` | Abnahme (jedes Nomen der Wortliste: genau ein Muster oder nur Einzahl/nur Mehrzahl, `plural == bildePlural`), Wortvorrat, Häuser, Stufen, Bauen, Zählform, Regeln, Übungen je Stufe × Lernweg |

Die Mehrzahl-Diagnose (`pluralFehler`, `pluralFehlformen`) liegt seit W2 in `core/grammatik.js` und gilt auch für „Eins oder viele?“ der Themenkisten.

## Stufen und Übungen

| Stufe | Inhalt | Übungen | N1 | N2 |
|---|---|---|---|---|
| 1 | Einzahl oder Mehrzahl | Eins oder viele? 🔇 | ✓ | ✓ |
| 2 | -e, -en, -n | alle außer Schreiben und Forscher | ✓ | ✓ |
| 3 | + -er, -s | wie Stufe 2 | ✓ | ✓ |
| 4 | Umlaut (*Ball – Bälle*); Umlautpunkte beim Bauen | wie Stufe 2 | | ✓ |
| 5 | alle gemischt (auch *Busse, Freundinnen*), schreiben | wie Stufe 2, Mehrzahl schreiben | | ✓ |
| 6 | Profi | Muster-Forscher: Regel vermuten (*die*-Wörter auf -e → -n; *der/das*-Wörter auf -er/-el/-en → keine Endung; Vokal am Ende → -s), Ausnahme prüfen | | ✓ |

- **Diagnose:** `PL_ENDUNG`, `PL_UMLAUT`, `PL_S_UEBER`, `PL_DOPPELT` (*Kinderen*; *Hunden* ist eine falsche Endung), `ART_PL` (*der Bälle*, oder Einzahl/Mehrzahl verwechselt), `WORT_VERWECHSELT`, `RS_GROSS`.
- **Hilfen:** H1 Auswahl auf zwei bzw. Haus blinkt / „Das Wort wohnt im Haus -e“; H2 Lösung „Das heißt: die Bälle.“
- **Nichtleser:** Eins oder viele und Hören (nur mit Gerätestimme); beim Hören spricht der erste Tipp die Form, der zweite wählt.
- **Einstellungen:** Nur Wörter aus Kiste (Rückfall auf alle, wenn die Kiste keine Runde füllt), Silben.

## Abnahme (2026-12-07)

- `node apps/w2_mehrzahl/tasks.test.js`: 16 Tests.
- `./test.sh w2_mehrzahl --shots --webkit`: je Übung und Stufe eine Runde N1/N2, Bauen mit Umlautpunkten, Häuser per Tastatur, Schreiben, Nichtleser, Layout in vier Formaten.
