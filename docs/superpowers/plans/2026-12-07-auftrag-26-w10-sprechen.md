# Auftrag 26 – W10 Sprechen im Alltag Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/w10_sprechen.html` – feste Redemittel (Chunks) für Schule und Alltag in Bildergesprächen: wählen, ordnen, ergänzen, höflich sagen, nachfragen, im Rollenspiel sprechen.

**Architecture:** Werkstatt wie W7/W9: `apps/w10_sprechen/` mit `data.js` (`LA.w10`: 48 Situationen in 6 Stufen mit Redemittel, unhöflicher Variante, Gespräch; Nachfrage-Situationen), `app.js`, `texts.json`, `app.css`, `manifest.json`, Tests. Neue Kern-Komponente `core/components/dialog.js` (+css): Bildergespräch, zwei Figuren (BildWort), Sprechblasen links/rechts, Lücke, Hervorhebung, Vorlesen Zeile für Zeile. Rollenspiel als freie Partner-Übung; Aufnahme (Kern `recorder`) nur mit App-Einstellung `aufnahme`.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B3 W10, D3.4, D3.10, D3.11, T9, Anhang 1. Kern: `main` @ 5f20e7b.

## Global Constraints

- Datei `w10_sprechen.html`, Kennung `w10`, Klassen 1–4, Regal `sprache`.
- Stufen: S1 Grundbedürfnisse · S2 Schulsachen ausleihen, Fragen im Unterricht · S3 Spielen und Pause · S4 Gefühle und Streit lösen · S5 Einkaufen und Weg (N2) · S6 Telefon und Termine (N2).
- Formen: Was sagst du? (🔇) · Gespräch ordnen · Lücke im Gespräch · Höflich oder nicht? (N2) · Ich verstehe nicht (Nachfragen) · Rollenspiel 👥 (frei).
- Fehlercodes nur `SITUATION`, `HOEFLICH`.
- Erwachsene (Lehrerin, Arzt, Verkäuferin, Passanten) werden gesiezt, Kinder und Familie geduzt.
- Nur vorhandene, freigegebene BildWort-Bilder; Aufnahmen bleiben auf dem Gerät (T9).

## Review Focus

1. Jede Gesprächslücke und jede „Was sagst du?“-Aufgabe hat genau eine passende Karte: Ablenker passen nicht zur Antwort des Gegenübers / zur Situation (Antworten nennen das Thema) – Test: Ablenker ≠ Lösung, Antwortzeilen paarweise verschieden.
2. Höflich/unhöflich eindeutig: höfliche Variante enthält *bitte*/Frage/Entschuldigung, unhöfliche ist Befehl oder Beleidigung – Test.
3. Sie/du passt zur Figur (Erwachsene gesiezt) in Lösung und Ablenkern der Nachfrage-Aufgaben – Test.
4. Gespräch ordnen: Reihenfolge eindeutig (keine zwei gleichen Zeilen, erste Zeile nie schon an Platz 1 nach Hilfe falsch) – Test.
5. Jede benotete Stufe hat ≥ 8 verschiedene Aufgaben je Lernweg; N1 ohne S5/S6 und ohne „Höflich oder nicht?“ – Test.

---

### Task 1: Kern-Komponente Dialog
- [ ] E2E komponenten „Bildergespräch“ RED → GREEN (`new LA.Dialog(host, {figuren, zeilen, onZeile})`, `add`, `setText`, `truncate`, `aktiv`, `vorlesen(von, onend)`, `stop`, `destroy`), `// DaZ: neu`, kern_abgleich. Commit.

### Task 2: Daten und App
- [ ] Datentests (Situationen, Eindeutigkeit, Höflichkeit, Sie/du, Nachfragen) und Übungs-Tests je Übung × Stufe × Lernweg RED → GREEN; Build. Commit.

### Task 3: E2E, README, Abnahme
- [ ] Je Übung und Stufe eine Runde N1/N2, Rollenspiel bis Stern, Aufnahme-Knopf nur mit Einstellung, Nichtleser, Layout vier Formate; `./test.sh w10_sprechen --shots --webkit`, alle Apps grün. Commit.
