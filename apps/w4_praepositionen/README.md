# W4 Wo ist die Katze? (DAZ-LERNAPPS.md B3 W4)

`dist/w4_praepositionen.html` – Ortsangaben verstehen und ausführen (Total Physical Response am Bildschirm): Satz hören und das Bild mit der richtigen Lage
wählen, Dinge an den richtigen Platz ziehen, sagen, wo etwas ist; in N2 *Wo?* (Dativ) und *Wohin?* (Akkusativ) unterscheiden.

## Dateien

| Datei | Inhalt |
|---|---|
| `data.js` | `LA.w4`: Orte (Tisch, Stuhl, Bett, Sofa, Schrank, Regal, Tasche, Wand), Dinge (sitzt/liegt/hängt), Präpositionen je Ort, `kombis(stufe)`, Szene `szene(orte)` und Andockplätze `plaetze(szene)`, Sätze `satzWo`/`satzWohin`/`ort`, Prüfung `pruefePraep`/`pruefeArtikel` |
| `app.js` | Übungen `wo`, `legen`, `sagen`, `wowohin`, `plan`; frei: `verstecken` |
| `manifest.json` | 17 Nomen (Wand ohne Bild) und 9 Präpositionen, 7 Stufen, 6 Übungen, Fehlercodes, Kompetenzen |
| `tasks.test.js`, `app.tests.js` | Szenendaten, eindeutige Andockplätze, Sätze, Prüfung, Übungen je Stufe × Lernweg |

## Szene

Die Szene setzt nur BildWort-Bilder zusammen (Möbel als Kulisse, Dinge zum Ziehen); die Wand ist die Fläche über dem Boden. Präpositionen gibt es je Möbel nur,
wo die Lage im Bild eindeutig ist: kein *im Schrank* (Türen zu), kein *unter dem Bett/Sofa*, *vor* nicht bei Tisch und Stuhl (gleiche Stelle wie *unter*),
*hinter* nur bei geschlossenen Möbeln (Bett, Sofa, Schrank – durch Tisch- und Stuhlbeine sähe man das Ding). Das Bild hängt nur *an der Wand* oder *über* Bett, Sofa, Tisch.

**vor/hinter aus Betrachtersicht:** *vor dem Schrank* = zwischen Schrank und Betrachter (das Ding überdeckt das Möbel), *hinter dem Schrank* = das Möbel verdeckt das Ding teilweise.

## Stufen und Übungen

| Stufe | Inhalt | Übungen | N1 | N2 |
|---|---|---|---|---|
| 1 | *auf, unter, in* | Wo ist die Katze? 🔇, Leg es hin! 🔇, Sag, wo es ist (Karten *auf dem Tisch*), Versteckspiel 👥 | ✓ | ✓ |
| 2 | + *neben, hinter, vor* | wie Stufe 1 | ✓ | ✓ |
| 3 | + *zwischen, über, an* | wie Stufe 1 | ✓ | ✓ |
| 4 | *Wo?* mit Artikel im Dativ (*unter dem Tisch*) | Sag, wo es ist (Präposition + Artikel), Wo? oder Wohin? | | ✓ |
| 5 | *Wohin?* Akkusativ (*Leg den Ball unter den Tisch*) | Leg es hin!, Wo? oder Wohin? | | ✓ |
| 6 | gemischt | Sag, wo es ist, Wo? oder Wohin? | | ✓ |
| 7 | Profi | Zimmer nach Plan: drei Sätze lesen, drei Dinge hinlegen | | ✓ |

- **Diagnose:** `PRAEP_FALSCH`, `PRAEP_SPIEGEL` (*vor/hinter*, *über/unter* vertauscht), `WO_WOHIN` (Artikel des anderen Falls), `KASUS_DAT`, `KASUS_AKK`.
- **Artikel-Aufgaben** nur ohne Verschmelzung (*im, ins, am, ans*) und ohne *zwischen* (zwei Artikel).
- **Hilfen:** H1 eine Wahl weniger / Satz noch einmal / „Achte auf das Wort *unter*“ / Regel *Wo? → dem, der – Wohin? → den, die, das*; H2 Lösung.
- **Nichtleser:** Wo ist die Katze? und Leg es hin! (nur mit Gerätestimme; der Satz wird nur vorgelesen).
- **Versteckspiel (zu zweit):** Kind A versteckt ein Ding in der Szene, Kind B fragt mit Karten *Ist der Ball unter dem Tisch?*; Antworten werden vorgelesen.

## Abnahme (2026-12-07)

- `node apps/w4_praepositionen/tasks.test.js`: 15 Tests.
- `./test.sh w4_praepositionen --shots --webkit`: je Übung und Stufe eine Runde N1/N2, vor statt hinter → `PRAEP_SPIEGEL`, Leg es hin! per Tastatur, Versteckspiel, Nichtleser, Layout in vier Formaten.
