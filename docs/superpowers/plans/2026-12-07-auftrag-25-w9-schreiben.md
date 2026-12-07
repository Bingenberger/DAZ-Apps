# Auftrag 25 – W9 Schreib-Werkstatt Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/w9_schreiben.html` – vom Laut zum Wort, vom Satzmuster zum eigenen Text (Generative Textproduktion), mit Mappe.

**Architecture:** Eigenständige Werkstatt wie W4/W7: `apps/w9_schreiben/` mit `data.js` (`LA.w9`: Lücken, Rechtschreib-Tricks, Satzmuster, Mustertexte, Bildergeschichten, Wortschatz-Lexikon als generierter Block, Textprüfung `pruefeText`), `app.js`, `texts.json`, `app.css`, `manifest.json`, Tests. Kern: Tastatur bekommt optional Leertaste und Satzzeichen (`leertaste`, `satzzeichen`). Benotete Übungen S1–S5 über die Shell (RS_*-Codes aus `LA.schreibcheck`); freie Texte S6/S7 als freie Übungen ohne Bewertung, Ergebnis in `pdata.mappe` (nicht in SCORM, nicht in CSV); Lehrkraft sieht die Mappe über `LA.app.teacherView`.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E, `tools/w9_lexikon.py` (erzeugt den Lexikon-Block aus `daten/woerter.json`).

**Spec:** `DAZ-LERNAPPS.md` – B3 W9, D3.7, T9 (Datenschutz), Anhang 1. Kern: `main` @ 570fb17.

## Global Constraints

- Datei `w9_schreiben.html`, Kennung `w9`, Klassen 1–4.
- Stufen: S1 Laute · S2 Silben · S3 Merkwörter · S4 Sätze nach Muster · S5 Rechtschreib-Tricks (N2) · S6 Texte nach Muster · S7 Bildergeschichten (N2).
- Übungen: Laute hören (S1, Anlaut/Endlaut/Lücke, 🔇 mit Stimme) · Silben schreiben (S2) · Merkwort (S3) · Sätze nach Muster (S4) · Rechtschreib-Tricks (S5, N2: Verlängern, Großschreibung/Artikelprobe, *ie*, *sp/st*, Doppelkonsonant) · Text nach Mustertext (S6, frei) · Bildergeschichte (S7, N2, frei) · Meine Mappe (frei).
- Tastatur: N1 Anlauttabelle, N2 ABC (wie Kisten-Einstellung `tastatur`), Großbuchstaben-Modus `gross`.
- Freie Texte: keine Bewertung; Prüfung nur: alle Lücken/Sätze gefüllt, Satzzeichen am Ende; Wörter, die nicht im Wortschatz stehen, aber einem Wortschatz-Wort ähneln, orange als Frage *„Meinst du …?“*, nie als Fehler und nie blockierend.
- Mappe bleibt lokal: nicht in SCORM-suspend_data, nicht im CSV; nur im gespeicherten Stand des Kindes.
- Fehlercodes nur RS_* (Anhang 1).

## Review Focus

1. Rechtschreib-Tricks: die falsche Schreibung ist nie zugleich richtig (Hund/Hunt, Biene/Bine, Ball/Bal) und der Trick passt zum Wort (Verlängern nur, wenn die Mehrzahl den Laut hörbar macht) – Test.
2. Lücke im Wort: genau ein Vokal fehlt, kein Diphthong/Doppelvokal zerrissen, Ablenker ergeben nicht dasselbe Wort – Test.
3. Textprüfung: Satzanfang groß erlaubt, Satzzeichen erkannt, Nomen klein → „Meinst du Ball?“, eigene unbekannte Wörter ohne Ähnlichkeit bleiben unmarkiert – Test.
4. Mappe nicht in SCORM/CSV, Lexikon-Block synchron mit woerter.json – Test.
5. Jede benotete Stufe hat ≥ 8 verschiedene Aufgaben je Lernweg; N1 nur Niveau-1-Wörter – Test.

---

### Task 1: Tastatur-Erweiterung und data.js
- [ ] Kern-Test Tastatur (Leertaste, Satzzeichen, physische Tasten) RED → GREEN, `// DaZ`, kern_abgleich.
- [ ] Datentests (Lücken, Tricks, Satzmuster, Mustertexte, Geschichten, Lexikon, pruefeText) RED → GREEN. Commit `feat(w9): Schreibdaten und Textprüfung`.

### Task 2: App (Übungen, freie Texte, Mappe, Lehrkraft)
- [ ] Generator-Tests je Übung × Stufe × Lernweg RED → GREEN; Build. Commit.

### Task 3: E2E, README, Abnahme
- [ ] Je Übung und Stufe eine Runde N1/N2, Mustertext bis Mappe, Bildergeschichte, Mappe in Lehrkraftansicht, Nichtleser, Layout vier Formate; `./test.sh w9_schreiben --shots --webkit`, alle Apps grün. Commit.
