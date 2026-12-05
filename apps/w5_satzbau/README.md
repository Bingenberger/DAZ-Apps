# W5 Satzbau-Werkstatt (DAZ-LERNAPPS.md B3 W5)

`dist/w5_satzbau.html` – Sätze aus Satzglied-Karten legen, nach den Grießhaber-Stufen: Verb auf Platz 2, Fragen, Satzklammer,
Umstellung, Nebensatz mit *weil/wenn/dass*. Nur die Verbstellung wird geprüft, das Mittelfeld ist frei (*Ali malt heute ein Haus.* und
*Heute malt Ali ein Haus.* sind beide richtig).

## Dateien

| Datei | Inhalt |
|---|---|
| `data.js` | Satzvorrat `LA.w5.SAETZE` (59 handgeschriebene Sätze mit Karten, Rollen, Typ, Stufe, Bildwort), `pruefe` (über `LA.grammatik.pruefeStellung` + Satzzeichen), `chunk` (W-Frage als eine Karte), `fehlstellungen` (typische Lernerstellungen für den Satz-Detektiv) |
| `manifest.json` | 42 Bildwörter aus K0–K7, 8 Stufen, 8 Übungen, Fehlercodes, Kompetenzen |
| `app.js` | Übungen `hoeren`, `bild`, `fragen`, `klammer`, `umstellen`, `weil`, `detektiv`, `erfinder` (frei); Satzbau-Stufe im Lehrkraftbereich (`satzbauStufe`, `teacherView`) |
| `texts.json`, `app.css` | Texte und Gestaltung (nur das Verb gelb, Fragewort grün, Konjunktion grau) |
| `tasks.test.js` | Satzvorrat (alle richtigen Stellungen, ≥ 100 Lernerstellungen mit Code), Übungen, Satzbau-Stufe (`node apps/w5_satzbau/tasks.test.js`) |

## Stufen und Übungen

| Stufe | Inhalt | Übungen | N1 | N2 |
|---|---|---|---|---|
| 1 | Zwei- und Dreiwortsätze (*Ali malt.*) | Satz hören und legen 🔇, Satz bauen zum Bild | ✓ | ✓ |
| 2 | Vier Satzglieder, Ja/Nein-Fragen | Satz hören und legen 🔇, Satz bauen zum Bild, Fragen bauen | ✓ | ✓ |
| 3 | W-Fragen (N1: *wo wohnt* als eine Karte) | Satz hören und legen 🔇, Fragen bauen | ✓ | ✓ |
| 4 | Satzklammer (*Ich will ein Bild malen.*) | Satz hören und legen, Satz bauen zum Bild, Satzklammer | | ✓ |
| 5 | Umstellung (*Heute malt Ali ein Haus.*) – Anfangskarte steht fest | Satz hören und legen, Satz bauen zum Bild, Umstell-Probe | | ✓ |
| 6 | Nebensatz *weil, wenn, dass* – Hauptsatz steht fest davor | Satz hören und legen, Weil-Sätze | | ✓ |
| 7 | Gemischt (Sätze der Stufen 2–6) | alle, dazu Satz-Detektiv (falschen Satz finden, dann reparieren) | | ✓ |
| 8 | Profi | Satz-Erfinder 👥 (Kind A legt einen Satz, Kind B stellt ihn anders um) | | ✓ |

Bei *Fragen bauen* wählt das Kind nach dem Legen das Satzzeichen (. ? !). Der Punkt statt des Fragezeichens zählt nur als `SATZZEICHEN`, wenn die Reihenfolge stimmt.

**Hilfen:** 1. Hilfe – Platz 2 leuchtet (Ja/Nein-Frage und Umstell-Probe: Platz 1 bzw. der Platz nach der Anfangskarte, Nebensatz: Satzende), die gelbe Verbkarte wackelt,
dazu ein Satz zur Regel. 2. Hilfe – der Satz legt sich und wird vorgelesen („So heißt der Satz: …“).

**Fehlercodes:** `V2_FEHLT`, `V_ENDE_HS`, `INVERSION_FEHLT`, `KLAMMER_OFFEN`, `NS_VERB`, `FRAGE_STELLUNG`, `SATZZEICHEN`. Im Satz-Detektiv bekommt „falschen Satz nicht erkannt“
den Code des falschen Satzes.

**Nichtleser:** nur *Satz hören und legen*, und nur mit Gerätestimme; eine Karte antippen liest sie vor. Ohne Stimme gibt es keine Übung (alle Karten sind Text).

**Lehrkraftbereich** (Auswertung → Kind): *Satzbau-Stufe* = höchste Stufe mit mindestens 10 Aufgaben (letzte 20) und mindestens 80 % ohne Hilfe; Aufgaben aus „Gemischt“
zählen zur Stufe ihres Satzes. Dazu die Zuordnung zu Grießhaber (S1–3 → 1, S4 → 2, S5 → 3, S6 → 4) und der Hinweis: Hinweis auf Strukturen mit Karten, keine Sprachstandsdiagnose.

## Abnahme (2026-12-05)

B3 W5:
- [x] Mehrere richtige Stellungen werden angenommen (Test über alle `G.stellungen` jedes Satzes)
- [x] Typische Lernerstellungen bekommen den richtigen Code (≥ 100 Fälle in `tasks.test.js`, E2E: drei Fehler je Übung mit Codes aus Anhang 1)
- [x] Satzzeichen-Wahl bei Fragen, `SATZZEICHEN` nur bei richtiger Reihenfolge (Unit + E2E)
- [x] Satz-Detektiv finden und reparieren, Satz-Erfinder zu zweit (E2E)
- [x] Satzbau-Stufe mit Hinweistext; Aufgaben mit Hilfe zählen nicht, zu wenig Aufgaben → „Noch keine Stufe sicher“

T12/T13:
- [x] Beide Niveaus spielbar (N1 Stufen 1–3, gelöste Beispiele), Nichtleser mit/ohne Stimme (E2E)
- [x] Layout in vier Formaten (Tablet hoch/quer, Laptop, Tafel), Chromium und WebKit, keine Netzzugriffe
- [x] Wörter nur aus Wortliste, Grundwortschatz und Namensliste, Bilder nur K0–K7 – **Gegenlesen der Sätze durch eine Lehrkraft steht aus**
