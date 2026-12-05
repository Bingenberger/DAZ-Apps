# W3 Verben-Werkstatt (DAZ-LERNAPPS.md B3 W3)

`dist/w3_verben.html` – Verben erkennen, mit Personen-Kärtchen konjugieren (Person + Stamm + Endung), im Satz einsetzen, trennbare Verben und
Modalverben auf der Klammer-Schiene legen, Perfekt mit *haben/sein* und Partizip-Endung bilden, Vokalwechsel erforschen.

## Dateien

| Datei | Inhalt |
|---|---|
| `data.js` | `LA.w3`: Personen, Endungs-Bausteine, `zerlege` (Stamm + Endung, Vokalwechsel), `partizipTeile`, Satzvorräte `LUECKE` (34 Verben) und `KLAMMER` (10 trennbare, 10 Modalverb-Sätze), Prüfungen `pruefeForm`, `pruefeKlammer`, `pruefePerfekt` |
| `app.js` | Übungen `wastut`, `ichdu`, `luecke`, `trennbar`, `modal`, `perfekt`, `forscher`, frei `pantomime`; Personen-Kärtchen als eigene SVG (Strichmännchen) |
| `manifest.json` | 50 Verben mit Bild, 9 Stufen, 8 Übungen, Fehlercodes, Kompetenzen |
| `tasks.test.js` | Verbtabelle aller Verben der Wortliste, Zerlegung, Partizip, Satzvorräte, Prüfungen, Übungen je Stufe × Lernweg |

## Stufen und Übungen

| Stufe | Inhalt | Übungen | N1 | N2 |
|---|---|---|---|---|
| 1 | Verben erkennen | Was tut sie? 🔇, Tu es! 👥🔇 | ✓ | ✓ |
| 2 | *ich, du, er/sie/es* – regelmäßig | Ich, du, er; Verb im Satz | ✓ | ✓ |
| 3 | alle Personen | Ich, du, er; Verb im Satz | | ✓ |
| 4 | *sein, haben*, Vokalwechsel (*fahren – fährt*) | Ich, du, er (Stamm wählen bzw. ganze Form); Verb im Satz | | ✓ |
| 5 | trennbare Verben | Trennbare Verben (Klammer-Schiene: Platz 2 und Ende) | | ✓ |
| 6 | Modalverben | Können, wollen, müssen | | ✓ |
| 7 | Perfekt mit *haben* | Was hast du gemacht? (*hat/ist* und *-t/-en*) | | ✓ |
| 8 | Perfekt mit *sein* (gemischt mit *haben*) | Was hast du gemacht? | | ✓ |
| 9 | Profi | Verb-Forscher: Verben mit Vokalwechsel sammeln | | ✓ |

Im Baukasten *Ich, du, er* kommen nur Formen vor, die genau „Stamm + Baustein“ sind (kein *findest*, *tanzt*); im Lückensatz kommen alle Formen vor.
N1 wählt im Lückensatz aus drei Karten (Lösung, Infinitiv, andere Person), N2 tippt.

**Fehlercodes:** `KONJ_PERSON`, `KONJ_INF`, `KONJ_VOKAL`, `TRENN_NICHT` (Vorsilbe direkt vor dem Verb gelegt: *Lea auf steht*), `KLAMMER_FALSCH`, `HILFSV`, `PART_FORM`,
dazu `V2_FEHLT`/`INVERSION_FEHLT` aus der Stellungsprüfung und `WORT_VERWECHSELT` (falsches Bild bei *Was tut sie?*).

**Hilfen:** 1. Hilfe – Konjugationstabelle des Verbs, die gesuchte Zeile markiert und verdeckt (Klammer: Platz am Ende leuchtet, Vorsilbe wackelt;
Perfekt: Regel *ist* bei Bewegung zu einem Ort); 2. Hilfe – Form bzw. Satz wird gezeigt und gesprochen.

**Nichtleser:** *Was tut sie?* mit Gerätestimme, *Tu es!* immer.

## Abnahme (2026-12-05)

- [x] Verbtabelle (`daten/woerter.json`) für alle Verben vollständig und getestet: Präsens alle Personen, Partizip, Hilfsverb, trennbar (`node apps/w3_verben/tasks.test.js`)
- [x] Fehlercodes je Übung (Unit: 300 Aufgaben je Übung × Stufe × Lernweg; E2E: drei Fehler je Übung mit Codes aus Anhang 1)
- [x] Beide Niveaus, Nichtleser mit/ohne Stimme, Layout in vier Formaten, Chromium und WebKit, keine Netzzugriffe (`./test.sh w3_verben --shots --webkit`)
- [ ] Gegenlesen der Lücken- und Klammersätze durch eine Lehrkraft
