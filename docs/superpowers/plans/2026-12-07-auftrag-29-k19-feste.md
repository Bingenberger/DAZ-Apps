# Auftrag 29 – Themenkiste K19 Feste, Feiern und Berufe Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k19_feste.html` – Feste, Feiern, Berufe (*Der Bäcker backt Brot.* → *Heute habe ich Geburtstag. Ich lade Mira ein.*) mit der gemeinsamen Kisten-Logik; religiöse Feste als Wortgruppe, voreingestellt aus.

**Architecture:** Inhaltskiste auf `apps/_kiste/`. Einzige Kern-Änderung: `build.py` führt `settings` des Kisten-Manifests mit `manifest.base.json` zusammen (bisher ersetzt), damit K19 `gruppenAus: ["religion"]` voreinstellen kann. `wortarten: ["nomen", "verb"]` (feiern, einladen, gratulieren, arbeiten – alle N2). Geburtstag steht in der Wortliste auf Niveau 2 (K4) und kommt deshalb erst in N2.

**Tech Stack:** Vanilla JS, `build.py`, Node-/Python-Tests, Playwright E2E, GitHub Actions.

**Spec:** `DAZ-LERNAPPS.md` – B1, B2 Zeile K19 (Lesetexte „Die Einladung“ / „Wer arbeitet wo?“), Inhaltliche Regeln (religiöse Feste abwählbar, standardmäßig aus), Übung 14, Anhang 1. Kern: `main` @ 5124048.

## Global Constraints

- Datei `k19_feste.html`, Kennung `k19`, Regal „themen“, `ohneModes: ["liesmach"]`, `settings.gruppenAus: ["religion"]`.
- Wortschatz N1 Kuchen, Geschenk, Kerze, Party, Polizistin, Bäcker, Arzt, Lehrerin; N2 zusätzlich Geburtstag, Fest, feiern, einladen, gratulieren, Feuerwehrmann, Verkäufer, Bauer, Friseurin, arbeiten, Weihnachten, Ostern, Zuckerfest.
- Weihnachten/Ostern nie mit Artikel im Satz; religiöse Feste nie in Lesetexten, festen Karten oder Lückensätzen. N2-Satzbau höchstens 5 Karten (Tafel, Lehre K18).

## Review Focus

1. Abwahl der religiösen Feste greift überall (Pakete, Ablenker, Sätze), Zuschalten bringt sie zurück – Test + E2E.
2. Personen-/Berufsbilder und Fest-Bilder (Geburtstag/Kuchen/Kerze, Party/feiern/Fest, Zuckerfest) nie Ablenker füreinander, jedes Wort ≥ 2 Ablenker auch ohne die Feste – Test.
3. Trennbares Verb (*Ich lade Mira ein.*), 3. Person Mehrzahl (*Alle Kinder gratulieren …*) – Test + E2E.
4. Jede Vorlage erscheint, kein Lückensatz mit zwei passenden Karten – Test.
5. Lesetexte: eine belegte Antwort je Frage – `kiste_pruefen`, Lektüre.

---

### Task 1: Kern (settings zusammenführen), Inhalt K19 und App
- [ ] `tests/kiste_build_test.py` RED (KeyError silben) → `build.py` → GREEN; Test `k19: …` RED, Inhalt, `tasks.test.js` (Pakete ohne Abwahl vergleichen, Abwahl-Test), Build. Commit.

### Task 2: E2E, Abnahme, README
- [ ] `tests/e2e_k19.js`, `./test.sh k19_feste --shots --webkit`, `tests/ohne_browser.sh`, Gesamtsuite. Commit.
