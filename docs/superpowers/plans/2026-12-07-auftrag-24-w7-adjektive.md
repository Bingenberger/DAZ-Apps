# Auftrag 24 – W7 Wie ist es? (Adjektive) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/w7_adjektive.html` – Eigenschaften benennen, Gegensätze, Vergleichen; N2 Adjektivendungen.

**Architecture:** Eigenständige Werkstatt wie W2/W4: `apps/w7_adjektive/` mit `data.js` (`LA.w7`: Farben, Gegensatz-Paare, Steigerung mit fester Superlativ-Tabelle, Merkmale der Rätsel-Nomen, Nomen für Endungen, Prüfungen), `app.js` (Übungen), `texts.json`, `app.css`, `manifest.json`, `tasks.test.js` + `app.tests.js`. Keine neuen Bilder: „Malen“ färbt ein graues BildWort-Bild (Graustufen + Farbüberlagerung mit Bildmaske); „Wer ist größer?“ zeigt dasselbe Bild in drei Größen. Adjektivendungen aus `LA.grammatik.adjEndung`.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B3 W7, T12, T13, Anhang 1. Kern: `main` @ e42cc03.

## Global Constraints

- Datei `w7_adjektive.html`, Kennung `w7`, Regal „sprache“, Klassen 1–4.
- Stufen: S1 Farben · S2 Gegensätze · S3 prädikativ im Satz · S4 Steigerung · S5 attributiv nach bestimmtem Artikel · S6 nach unbestimmtem Artikel · S7 Profi. N1 (F): S1–S3, N2: alle.
- Übungen: Lies und male (S1, 🔇 mit Stimme) · Gegensatz-Paare 🔇 (S2–S3) · Wie ist es? (S3, prädikativ) · Rätsel (N2, S3, Lesen) · Wer ist größer? (N2, S4: Bilder in drei Größen und Formen *groß – größer – am größten*) · Der rote Ball (N2, S5 *der/die/das*, S6 *ein/eine*; Nominativ und Akkusativ) · Rätsel für Partner (Profi, S7, frei zu zweit, Karten).
- Fehlercodes: ADJ_GEGENSATZ, ADJ_STEIG, ADJ_ENDUNG, ADJ_ART_KONGR, dazu WORT_VERWECHSELT (falsche Farbe / anderes Adjektiv).
- *lila*, *rosa* nicht in Endungs-Aufgaben (umgangssprachlich undekliniert).

## Review Focus

1. Superlativ- und Komparativformen richtig (Tabelle, Umlaut); Fehlformen nie zufällig richtig – Test.
2. Rätsel und „Wie ist es?“ eindeutig: kein Ablenker-Bild erfüllt alle Merkmale, kein falsches Adjektiv trifft auf das Bild zu – Test.
3. Endungen: richtige Endung = adjEndung; falsche Endung, die zu anderem Genus/Artikel passt → ADJ_ART_KONGR, sonst ADJ_ENDUNG – Test.
4. Gegensatz-Wahl: genau ein Gegenteil unter den Bildern; N1 nur Niveau-1-Paare – Test.
5. Jede Stufe hat genug Aufgaben (≥ 8 verschiedene) für N1 und N2 – Test.

---

### Task 1: data.js
- [ ] Tests (Paare, Farben, Steigerung, Merkmale eindeutig, Endungsprüfung) RED → GREEN. Commit `feat(w7): Adjektivdaten und Prüfung`.

### Task 2: App (Übungen, Malen, Texte, Gestaltung)
- [ ] Generator-Tests je Übung × Stufe × Lernweg RED → GREEN; Build. Commit `feat: Adjektiv-Werkstatt W7 (Übungen)`.

### Task 3: E2E, README, Abnahme
- [ ] Je Übung und Stufe eine Runde N1/N2, Malen, Partner-Rätsel, Nichtleser, Layout vier Formate; `./test.sh w7_adjektive --shots --webkit`, alle anderen Apps grün. Commit `feat: Adjektiv-Werkstatt W7`.
