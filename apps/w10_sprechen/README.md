# W10 Sprechen im Alltag (DAZ-LERNAPPS.md B3 W10, D3.4, D3.11)

`dist/w10_sprechen.html` – feste Redemittel (Chunks) für Schule und Alltag in **Bildergesprächen**: zwei Figuren (BildWort *Kind* und Gegenüber)
mit Sprechblasen, jede Blase und das ganze Gespräch werden vorgelesen (Kern-Komponente `core/components/dialog.js`).

## Dateien

| Datei | Inhalt |
|---|---|
| `data.js` | `LA.w10`: 48 Situationen (6 Stufen × 8) mit Bild, Gegenüber, Beschreibung, höflichem Redemittel, unhöflicher Variante (wo eindeutig), Gespräch; `nicht` (Redemittel, die auch passen könnten – nie Ablenker); 10 Nachfrage-Situationen |
| `app.js` | Übungen `sagen`, `ordnen`, `luecke`, `hoeflich`, `nachfragen`; frei: `rollenspiel` |
| `manifest.json` | 56 Wörter (Bilder der Situationen und Figuren), 6 Stufen, Codes `SITUATION`, `HOEFLICH`, Einstellung `aufnahme` |
| `tasks.test.js`, `app.tests.js` | Daten (Eindeutigkeit, höflich/unhöflich, Sie/du), Übungen je Stufe × Lernweg |

## Stufen und Übungen

| Stufe | Inhalt | N1 | N2 |
|---|---|---|---|
| 1 | Toilette, Durst, Hilfe, krank | ✓ | ✓ |
| 2 | Ausleihen und Fragen im Unterricht | ✓ | ✓ |
| 3 | Spielen und Pause (mitspielen, einladen, warten) | ✓ | ✓ |
| 4 | Gefühle und Streit lösen (Entschuldigung, Stopp, trösten) | ✓ | ✓ |
| 5 | Einkaufen und Weg | | ✓ |
| 6 | Telefon und Termine | | ✓ |

- **Was sagst du?** 🔇 Situation (Bild, vorgelesen) → passender Satz; jeder Satz hat einen Vorlese-Knopf. N2: die unhöfliche Variante ist Ablenker (`HOEFLICH`).
- **Gespräch ordnen:** Sätze der Reihe nach antippen, sie erscheinen als Sprechblasen; *Zurück* nimmt den letzten Satz. Hilfe 1 legt den ersten Satz.
- **Lücke im Gespräch:** Die Zeile des Kindes fehlt; Ablenker sind Redemittel anderer Situationen der Stufe. Die Antworten des Gegenübers nennen das Thema, damit nur ein Satz passt.
- **Höflich oder nicht?** (N2, S2–S6): höflich bitten statt befehlen (*Gibst du mir bitte die Schere?* / *Gib mir die Schere!*).
- **Ich verstehe nicht** (S2): passend nachfragen – unbekanntes Wort (*Was ist ein Lineal?*), zu leise, zu schnell, nicht gehört, Aufgabe nicht verstanden.
- **Rollenspiel** 👥 (frei): Kind A spricht für *Du*, Kind B für das Gegenüber; die aktuelle Zeile ist hervorgehoben, *Die App liest vor* liest abwechselnd; *Rollen tauschen*. Ein Stern je Gespräch und Sitzung.
- **Anrede:** Lehrerin, Arzt, Verkäuferin und Passanten werden gesiezt, Kinder und Familie geduzt (Test).
- **Aufnahme:** Mit der Einstellung *Aufnahme* (Voreinstellung aus) erscheinen „Sag es selbst (aufnehmen)“ nach einer richtigen Antwort und „Gespräch aufnehmen“ im Rollenspiel (Kern `recorder`, max. 30 s, bleibt auf dem Gerät, im Lehrkraftbereich anhörbar).
- **Nichtleser:** *Was sagst du?* mit Gerätestimme (Situation und Sätze werden vorgelesen).

## Tests

`./test.sh w10_sprechen --shots --webkit`
