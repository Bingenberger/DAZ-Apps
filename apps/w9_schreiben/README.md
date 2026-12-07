# W9 Schreib-Werkstatt (DAZ-LERNAPPS.md B3 W9, D3.7)

`dist/w9_schreiben.html` – vom Laut zum Wort, vom Satzmuster zum eigenen Text: Laute hören, Silben schreiben, Merkwort, Sätze nach Muster,
in N2 Rechtschreib-Tricks; frei und ohne Bewertung: Text nach Mustertext (Generative Textproduktion), Bildergeschichte (N2), Meine Mappe.

## Dateien

| Datei | Inhalt |
|---|---|
| `data.js` | `LA.w9`: Laute (`anlaut`, `endlaut`, `luecke`), Rechtschreib-Tricks (`trick`, `trickWoerter`), Satzmuster, Mustertexte (`TEXTE`, `karten`, `fuelle`), Bildergeschichten mit Wortgeländer, Wortschatz `LEX` (generiert), Textprüfung `pruefeText`, Mappe `inMappe` |
| `app.js` | Übungen `laute`, `silben`, `merkwort`, `muster`, `tricks`; frei: `mustertext`, `geschichte`, `mappe`; Lehrkraftansicht der Mappe |
| `manifest.json` | 104 Wörter (alle mit Bild), 7 Stufen, 8 Übungen, RS-Fehlercodes, Kompetenzen |
| `tasks.test.js`, `app.tests.js` | Daten, Textprüfung, Mappe (nicht in SCORM), Übungen je Stufe × Lernweg |
| `../../tools/w9_lexikon.py` | erzeugt den Wortschatz-Block in `data.js` aus `daten/woerter.json` (`--check` im Test) |

## Stufen und Übungen

| Stufe | Inhalt | Übungen | N1 | N2 |
|---|---|---|---|---|
| 1 | Laute | Laute hören 🔇: Anlaut, Endlaut, Lücke im Wort (*B_ll*) | ✓ | ✓ |
| 2 | Silben | Silben schreiben: Wort in Silben hören, Silbe für Silbe tippen | ✓ | ✓ |
| 3 | Merkwörter | Merkwort: anschauen, abdecken, schreiben | ✓ | ✓ |
| 4 | Sätze nach Muster | Bild wählen, Wort schreiben: *Das ist ein Ball. / Ich habe eine Tasse. / Ich sehe einen Hund.* | ✓ | ✓ |
| 5 | Rechtschreib-Tricks | Verlängern (*Hund – Hunde*), Artikelprobe, *ie*, *sp/st*, Doppelkonsonant | | ✓ |
| 6 | Texte nach Muster | Text nach Mustertext (frei) → Mappe | ✓ | ✓ |
| 7 | Bildergeschichten | 3–4 Bilder, Satzanfänge *Zuerst … Dann … Danach … Am Ende …* (frei) → Mappe | | ✓ |

- **Tastatur:** N1 Anlauttabelle, N2 ABC; für freie Texte mit Leertaste (Geschichte auch mit Satzzeichen).
- **Rückmeldung:** Fehlerstellen orange (`LA.schreibcheck`), Codes `RS_*`; in N1 wird lautgetreu richtige Schreibung gewürdigt (*Man hört alles! Schau, so schreibt man es: Hund*).
- **Laute:** Anlaut nicht bei *Sp/St*, Endlaut nicht bei *d/b/g/r/h* (Schrift ≠ Laut), Lücke nur beim ersten (betonten) Vokal.
- **Freie Texte:** keine Bewertung. Geprüft wird nur: alle Lücken gefüllt, Punkt am Satzende (Geschichte); Wörter, die einem Wortschatz-Wort ähneln oder falsch groß/klein geschrieben sind, erscheinen als Frage *„Meinst du Ball?“* (antippen übernimmt), nie als Fehler. Eigene Wörter und Namen bleiben unmarkiert.
- **Mappe:** bis zu 40 Texte je Kind, vorlesbar; die Lehrkraft sieht sie unter Auswertung. Texte bleiben auf dem Gerät: nicht in SCORM, nicht im CSV.
- **Nichtleser:** Laute hören (Anlaut, Endlaut; ohne Lücke), nur mit Gerätestimme.

## Tests

`./test.sh w9_schreiben --shots --webkit` · `python3 tools/w9_lexikon.py --check`
