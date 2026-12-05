# Auftrag 5 – Satzbau-Werkstatt W5 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/w5_satzbau.html` – Satzstreifen-Werkstatt nach den Grießhaber-Stufen: Satz hören und legen, Satz zum Bild, Umstell-Probe, Fragen bauen, Satzklammer, weil-Sätze, Satz-Detektiv, Satz-Erfinder (Profi, zu zweit).

**Architecture:** Eigene Werkstatt-App wie W1 (`apps/w5_satzbau/{manifest.json, texts.json, data.js, app.js, app.css, tasks.test.js, README.md}`). `data.js` = Satzvorrat (handgeschrieben, Karten mit Rollen, Typ, Stufe, Niveau, Bildwort). Prüfung über `LA.grammatik.pruefeStellung` (Verbstellung; Mittelfeld frei), Satzzeichen-Wahl (. ? !) als eigener Schritt bei Fragen. Diagnose im Lehrkraftbereich über `LA.app.teacherView`: höchste Stufe mit ≥ 80 % ohne Hilfe.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E. Komponenten `sentencestrip`, `dropzones`.

**Spec:** `DAZ-LERNAPPS.md` – B3 W5, D3.12 (Satzbau-Stufe), T12, T13, Anhang 1. Kern: `main` @ b3911e5.

## Global Constraints

- Datei `w5_satzbau.html`, Kennung `w5`, Regal „sprache“, Klassen 1–4.
- Karten: Satzglieder neutral, nur Verb gelb (`verb`, `verb2`), Fragewort grün (`frage`), Konjunktion grau (`konj`); Positionsleiste mit Platz 2 und Satzende.
- Stufen: S1 Zwei-/Dreiwortsätze · S2 vier Satzglieder, Ja/Nein-Fragen · S3 W-Fragen · S4 Satzklammer · S5 Umstellung · S6 Nebensatz weil/wenn/dass · S7 gemischt · S8 Profi. N1 (Lernweg F): S1–S3.
- Fehlercodes nur `V2_FEHLT`, `V_ENDE_HS`, `INVERSION_FEHLT`, `KLAMMER_OFFEN`, `NS_VERB`, `FRAGE_STELLUNG`, `SATZZEICHEN`.
- H1: Platz 2 (bzw. Satzende im Nebensatz, Platz 1 bei Ja/Nein-Frage) leuchtet, gelbe Karte wackelt. H2: Satz legt sich und wird vorgelesen.
- Wörter nur aus der Wortliste (Bilder K0–K7 freigegeben), Namen aus der Namensliste. Keine neuen Bilder.
- Lehrkraft-Hinweis: Satzbau-Stufe ist ein Hinweis auf Strukturen mit Karten, **keine** Sprachstandsdiagnose.

## Review Focus

1. Mehrere richtige Stellungen („Heute spielt Ali Fußball.“ / „Ali spielt heute Fußball.“) – jede wird angenommen; Test über den ganzen Satzvorrat in Task 1.
2. Typische Lernerstellungen bekommen den richtigen Code (Verb an 3 → V2_FEHLT/INVERSION_FEHLT, Verb am Ende → V_ENDE_HS, Partizip/Infinitiv nicht am Ende → KLAMMER_OFFEN, Nebensatzverb nicht am Ende → NS_VERB, Frage ohne Verb vorn → FRAGE_STELLUNG) – ≥ 100 Testsätze in Task 1.
3. Frage mit Punkt statt Fragezeichen → SATZZEICHEN, aber nur wenn die Reihenfolge stimmt – Test in Task 2.
4. Nichtleser in „Satz hören und legen“: Karte antippen liest sie vor; ohne Stimme ist die Übung ausgeblendet – Test in Task 2, E2E Task 4.
5. Satzbau-Stufe im Lehrkraftbereich: zu wenig Daten → „noch zu wenig Daten“, nie eine Stufe aus Aufgaben mit Hilfe – Test in Task 3.

---

### Task 1: Satzvorrat und Prüfung
**Files:** `apps/w5_satzbau/data.js`, `apps/w5_satzbau/tasks.test.js` (Datenteil).
**Interfaces:** `LA.w5 = { SAETZE: [{ id, stufe: 1–6, niveau: 1|2, typ: 'aussage'|'jn'|'w'|'ns', karten: [{ text, rolle }], vor?, start?, bild, ende }], pruefe(satz, order, zeichen?) → { ok, errorCode? } }`. `start` = Index der Karte für die Umstell-Probe (Stufe 5). `bild` = Wort-ID mit Bild.
- [ ] Test: jeder Satz in Vorlagenreihenfolge richtig; alle `G.stellungen` richtig; je Satz typische Lernerstellungen mit erwartetem Code (≥ 100 Fälle); Bildwort existiert mit Bild; alle Wörter der Karten bekannt (Wortliste, Grundwortschatz, Namen).
- [ ] Commit `feat(w5): Satzvorrat und Prüfung`.

### Task 2: Übungen
**Files:** `apps/w5_satzbau/{manifest.json, texts.json, app.js, app.css}`, `tasks.test.js`.
**Interfaces:** Modes `hoeren` (S1–S7, 🔇 mit Stimme), `bild` (S1, S2, S4, S5, S7), `umstellen` (S5, S7), `fragen` (S2, S3, S7; Satzzeichen-Wahl; N1 W-Frage als Chunk „Wo wohnt“), `klammer` (S4, S7), `weil` (S6, S7), `detektiv` (S7: falschen Satz finden, dann reparieren), `erfinder` (frei, S8, zu zweit).
- [ ] Tests je Mode: make/check, Codes, Hilfen, Nichtleser. Commit `feat(w5): Übungen der Satzbau-Werkstatt`.

### Task 3: Lehrkraft – Satzbau-Stufe
**Files:** `apps/w5_satzbau/app.js` (`satzbauStufe(pd)`, `teacherView`), `tasks.test.js`.
- [ ] Test: Stufe = höchste mit ≥ 10 Aufgaben und ≥ 80 % ohne Hilfe; darunter keine Lücke nötig; Hinweistext. Commit `feat(w5): Satzbau-Stufe im Lehrkraftbereich`.

### Task 4: E2E, README, Abnahme
**Files:** `tests/e2e_w5.js`, `apps/w5_satzbau/README.md`, `README.md`.
- [ ] `./test.sh w5_satzbau --shots --webkit`, K0/K1/K2/W1 grün, Build `--all --scorm`. Commit `feat: Satzbau-Werkstatt W5`.
