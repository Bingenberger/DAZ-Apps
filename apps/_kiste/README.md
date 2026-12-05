# apps/_kiste – gemeinsame Logik aller Themenkisten (DAZ-LERNAPPS.md B1)

Eine Kiste besteht nur aus einem Manifest (`apps/k<n>_<thema>/manifest.json` mit `logik: "_kiste"`, `inhalt: "kisten/k<n>.json"`)
und ihrer Inhaltsdatei `daten/kisten/k<n>.json` (Wortpakete N1/N2, Satzvorlagen, Szene, Lesetexte, „Was passt nicht?“).
`build.py` legt `manifest.base.json` darunter, prüft den Inhalt (`tools/kiste_pruefen.js`, Abbruch bei Fehlern) und schreibt
`dist/texte/k<n>_textliste.txt` (alle Sätze aller Vorlagen und Belegungen, Lesetexte mit Fragen) und `dist/texte/k<n>_vorlesen.txt`
(jedes Wort mit Artikel und Mehrzahl, jeder Satz) zum Gegenlesen und Gegenhören (`tools/kiste_texte.js`).

## Dateien

| Datei | Inhalt |
|---|---|
| `manifest.base.json` | 17 Übungen mit Phase, Profilen, Freischaltungen; Einstellungen, Fehlercodes, Kompetenzen, Komponenten |
| `app.js` | `K` (Wortvorrat, Pakete, Leitner-Auswahl, Ablenker), `FORMEN` (Rundenübungen: make/check/render/input/hint), `FREI` (entdecken, memory, zeigen), Wiederholung in anderer Form (`ALT`), Lehrkraft-Abschnitte |
| `data.js` | `LA.kisteInhalt.vorlage()` – löst `kiste: true` und benannte Wortmengen in Satzvorlagen auf (App, Build, Werkzeuge) |
| `texts.json`, `app.css` | Texte und Gestaltung aller Formen |
| `tasks.test.js`, `testdaten.js` | Generator- und Prüffunktionstests (`node apps/_kiste/tasks.test.js k2_schulsachen`) |

## Übungen (Phase · N1/N2)

1 Bildkarten entdecken 🔇 (1) · 2 Hör genau 🔇 (2) · 3 Hör-Memory 👥🔇 (2, frei) · 4 Ich sage – du zeigst 👥🔇 (2, frei) · 5 Lies und zeig (2) ·
6 Was ist das? (3, Nichtleser: Selbsteinschätzung) · 7 Der, die oder das? 🔇 (3, N2 auch ein/eine) · 8 Eins oder viele? (2/3) ·
9 Silben und Laute (3, N2 zuschaltbar) · 10 Merkwort (3) · 11 Stimmt das? (2/4) · 12 Lies und mach (4, N1 zuschaltbar) · 13 Lückensatz (4) ·
14 Sätze bauen (4) · 15 Kleiner Text (4, Wort-Hilfen) · 16 Was passt nicht? (Vernetzen, N1 zuschaltbar) · 17 Wort-Blitz ⏱ (3, nur N2, nur mit Zeitspielen).

**Lernzyklus:** Phase 2 öffnet nach dem Entdecken der Stufe, Phase 3 nach einer Runde einer Phase-2-Übung, Phase 4 nach einer Runde Phase 3.
Gezählt werden nur sichtbare Übungen. Gesperrte Kacheln zeigen ein Schloss (bis 12 Übungen mit „Erst: …“), Antippen lässt die Eule sagen, was zuerst dran ist.
Aufgehoben durch die Einstellung `phasenFrei`, durch Links mit `modus`/`preset` und in LearningView.

**Wortliste je Kind** (Lehrkraftbereich → Auswertung → „Wörter“): erkennt (hören, lesen, Eins oder viele N1, Stimmt das?, Wort-Blitz) ·
ruft ab (Was ist das?, Artikel, Mehrzahl bilden, Lückensatz) · schreibt (Merkwort, Was ist das? N2). ✓ = die letzten zwei Versuche ohne Hilfe richtig.
Memory und „Ich sage – du zeigst“ werden als Beobachtung protokolliert, ohne Einstufung. Das CSV hat bei Kisten die Spalte „Wörter sicher (erkennen/abrufen/schreiben)“.

**Wörter abwählen:** Lehrkraftbereich → Einstellungen → „Wörter dieser Kiste“ (`settings.app.woerterAus`), Wortgruppen (`gruppenAus`).
Abgewählte Wörter erscheinen in keiner Übung, auch nicht als Ablenker oder in Sätzen.

## Abnahme K2 Schulsachen (2026-12-05)

B1-Abnahme:
- [x] Jedes Nomen hat Artikel, Mehrzahl (oder nur Einzahl/Mehrzahl), Silben und ein freigegebenes BildWort-Bild (`tools/kiste_pruefen.js`, `tests/woerter.test.js`)
- [x] Jeder Satz der Inhaltsdatei grammatisch geprüft (Generatortests, Textliste mit 444 Sätzen) – **Gegenlesen durch eine Lehrkraft steht aus**
- [x] Nichtleser-Modus: alle 🔇-Übungen ohne Lesen lösbar (E2E „Nichtleser N1 ohne Stimme“)
- [x] Datei < 1 MB (800 KB; Ziel 700 KB verfehlt: rund 45 Bilder, 17 Übungsformen)

T12:
- [x] Jedes Nomen erscheint mit Artikel (Text, Vorlesen, Bild-Beschriftung)
- [x] Beide Niveaus spielbar, N1 mit automatischem Vorlesen, gelösten Beispielen, ohne Zeitspiele
- [x] Nichtleser-Modus (E2E)
- [x] Lernzyklus-Phasen 1–4 vorhanden und in Reihenfolge freigeschaltet (E2E „Lernzyklus“)
- [x] Abdeck-Prinzip (Was ist das?, Merkwort)
- [x] Erzeugte Sätze grammatisch richtig, Textliste erzeugt
- [x] Nur freigegebene BildWort-Bilder, Namensnennung auf der Info-Seite (E2E)
- [x] Ziehen überall auch durch Antippen und Tastatur ersetzbar (DropZones, Szene, Satzstreifen)
- [x] Keine Rotfärbung als Fehlersignal, keine Fehlertöne, keine Ranglisten
- [x] Anweisungen in den festgelegten Formulierungen (`texts.json`, Kindertexte-Liste)
- [x] E2E Chromium + WebKit, Netz blockiert, Layout in vier Formaten ohne Überlappung (`node tests/e2e_k2.js --shots [--webkit]`)

Tests: `./test.sh k2_schulsachen [--shots] [--webkit]` (baut, Kern-, Kisten- und Build-Tests, `tests/e2e_k2.js`).
