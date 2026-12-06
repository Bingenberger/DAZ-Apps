# Auftrag 11 – Lese-Werkstatt W8 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/w8_lesen.html` – Leseverständnis auf Wort-, Satz- und Textebene mit Texten quer durch die Themen K1–K7.

**Architecture:** Eigene Werkstatt `apps/w8_lesen/` wie W3: `data.js` (`LA.w8`: Texte, Satz-Bild-Vorrat, Lies-und-mach-Vorlagen, Bildergeschichten, Lesetheater, Wortschatz-Prüfung, Prüffunktionen) und `app.js` (Übungen). Kern-Bausteine: `LA.Reader` (Wort-Hilfe: `neu`-Liste wird automatisch aus allen Textwörtern mit Bild gebaut), `LA.Scene` (Lies und mach, Vorlagen und Szene wie K2), `LA.grammatik.satz`. Kein neuer Kern.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B3 „W8 Lese-Werkstatt“, D3.6, T1 (≤ 80 Wörter/Bilder je Werkstatt, Ziel < 700 KB), T12/T13, Anhang 1. Kern: `main` @ 259fe12.

## Global Constraints

- Datei `w8_lesen.html`, Kennung `w8`, Regal „sprache“, Komponenten reader, scene, dropzones.
- Stufen: S1 Wörter · S2 kurze Sätze · S3 längere Sätze, Lies und mach · S4 Texte 3–6 Sätze (N1) · S5 Texte 40–80 Wörter · S6 Texte 80–120 Wörter, Schlussfolgern. N1 (F): S1–S4, N2 (S): S1–S6.
- Übungen: `wort` (S1, Blitzlesen N2), `satzbild` (S2–S3, 3 Bilder, Unterschied Menge/Ding/Ort), `liesmach` (S3), `stimmt` (S2–S3), `text` (S4–S6), `wosteht` (S4–S6, Satz antippen, Prüfung über Satz-Kennung), `geschichte` (S4–S6, 3–6 Bilder mit Sätzen ordnen), `theater` (frei, zu zweit, keine Prüfung).
- Texte: ≥ 40 (20 N1, 20 N2; N2 je 10 mit 40–80 und 80–120 Wörtern), Sach- und Erzähltexte gemischt, Themen K1–K7. Satzlänge N1 ≤ 8, N2 ≤ 14 Wörter (auch Bildergeschichten, Lesetheater).
- Jede Frage: `stelle` = Satz-Kennungen, die es gibt und in denen die Antwort steht (Bild-/Wortantwort als Wortform). Fragearten bild, auswahl, rf, reihe; Ebenen lokal, global, schluss, reihe, wort → `LV_LOKAL`, `LV_GLOBAL`, `LV_SCHLUSS`, `LV_REIHE`, `LV_WORT`; Wort-Hilfen je Text werden gezählt (`data.wortHilfen` im Ergebnis).
- Wortschatz: jedes Textwort ist Grundwortschatz (Kisten + W8-Liste häufiger Wörter), ein Name oder eine Form eines Manifest-Worts; höchstens 80 Manifest-Wörter mit Bild. Keine neuen Bilder. Farbe als Bildunterschied entfällt (keine farbigen Dingbilder).

## Review Focus

1. Jede Frage hat genau eine belegte Antwort; Ablenker sind im Text nicht ebenfalls richtig (Test: Antwortform steht in der Stelle; Lektüre).
2. „Wo steht das?“: jeder Satz der Stelle gilt als richtig, andere nicht; mehrteilige Stellen werden nur gefragt, wenn ein einzelner Satz genügt.
3. Satz-Bild/Stimmt das?: genau ein Bild passt (Menge, Ding, Ort unterscheiden sich sichtbar); „auf/unter/neben“ eindeutig gezeichnet.
4. Bildergeschichte: Reihenfolge eindeutig (Zeitwörter zuerst/dann/danach oder Handlungslogik), 3–6 Schritte, Bilder verschieden.
5. Nichtleser: nur Übungen mit Vorlesen (Wort hören → Bild? nein: W8 ist Lesen – Nichtleser nur Lesetheater zum Zuhören? → alle Übungen nichtleser false außer theater mit Vorlesen); Layout lange Texte ohne Scrollen in vier Formaten.

---

### Task 1: Daten und Prüfungen (`data.js`)
**Files:** `apps/w8_lesen/data.js`, `apps/w8_lesen/manifest.json`, `apps/w8_lesen/tasks.test.js` (Datentests).
- [ ] Tests RED: Textzahl und -länge je Stufe, Satzlänge, Stellen existieren und enthalten die Antwort, Wortschatz, ≤ 80 Bildwörter, Satz-Bild eindeutig, Bildergeschichten, Lesetheater. Daten, GREEN. Commit `feat(w8): Lesetexte und Prüfungen`.

### Task 2: Übungen (`app.js`)
**Files:** `apps/w8_lesen/app.js`, `texts.json`, `app.css`, `tasks.test.js` (Übungstests).
- [ ] Tests RED: je Übung × Stufe × Lernweg 200 Aufgaben lösbar, Fehlercodes, „Wo steht das?“ prüft Satz-Kennung. Übungen, GREEN, Build. Commit `feat(w8): Übungen`.

### Task 3: E2E, Abnahme, README
**Files:** `tests/e2e_w8.js`, `apps/w8_lesen/README.md`, `README.md`.
- [ ] `./test.sh w8_lesen --shots --webkit`, alle anderen Apps grün, Build `--all --scorm`. Commit `feat: Lese-Werkstatt W8`.
