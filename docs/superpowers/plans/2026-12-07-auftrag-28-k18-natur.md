# Auftrag 28 – Themenkiste K18 Natur und Pflanzen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k18_natur.html` – Natur und Pflanzen (*Die Blume ist gelb.* → *Die Pflanze braucht jeden Tag Wasser und Licht.*) mit der gemeinsamen Kisten-Logik.

**Architecture:** Inhaltskiste auf `apps/_kiste/`, kein neuer Kern. Wortliste und Bilder seit 3a16173/2293108 (freigegeben 2026-12-07). `wortarten: ["nomen", "verb"]`: wachsen, gießen (N2) und – mit vorhandenen Bildern – riechen, suchen (N1), damit Hör genau bei Verben drei Bilder hat (Lehre K17). Sonne und Wasser (K15/K7) gehören dazu. Keine Szene, `ohneModes: ["liesmach"]`.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E, GitHub Actions (Pages).

**Spec:** `DAZ-LERNAPPS.md` – B1, B2 Zeile K18 (Lesetexte „Im Wald“ / „Eine Bohne wächst“), Übung 14, Inhaltliche Regeln, Anhang 1. Kern: `main` @ 44e947a.

## Global Constraints

- Datei `k18_natur.html`, Kennung `k18`, Regal „themen“, `ohneModes: ["liesmach"]`.
- Wortschatz N1 Baum, Blume, Blatt, Gras, Wald, Wiese, Stein, Fluss, Sonne, Wasser, riechen, suchen; N2 zusätzlich Wurzel, Stamm, Ast, Samen, Pilz, Kastanie, Pflanze, Bohne, wachsen, gießen. Die Blüte fehlt (kein Bild).
- Keine neuen Bilder; Satzbau N1 3 Karten, N2 4–6; Stimmt das? nur `das_ist`; Lücke nie mit `art: ohne`/Präposition.

## Review Focus

1. Ähnliche Bilder (Baum/Wald/Stamm, Wiese/Gras/Fluss/Blume, Pflanze/Blume/Wurzel/wachsen, Ast/Stamm/Blatt, Samen/Bohne/Kastanie, Fluss/Wasser) nie Ablenker füreinander, aber jedes Wort hat ≥ 2 Ablenker – Test.
2. Blatt (K18, Baumblatt) und Blatt (K2, Papier) nie in derselben Runde – Test.
3. Mehrzahl ohne Artikel (*Kastanien*), Mehrzahl-Subjekt (*Die Wurzeln trinken …*, *die Blätter*) – Test.
4. Jede Vorlage erscheint; kein Lückensatz mit zwei passenden Karten – Test.
5. Lesetexte: eine belegte Antwort je Frage; *Wasser* nie mit ein – `kiste_pruefen`, Lektüre.

---

### Task 1: Inhalt K18 und App
**Files:** `daten/kisten/k18.json`, `daten/woerter.json`, `apps/k18_natur/manifest.json`, `tests/kisten.test.js`.
- [ ] Test `k18: …` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k18_natur`, `kiste_pruefen`, Build. Commit.

### Task 2: E2E, Abnahme, README
**Files:** `tests/e2e_k18.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] E2E: Bildkarten Nomen/Verben, Hör genau Verb mit drei Bildern, Lücke „Ich sehe ___.“, Satzbau N2 „Im Herbst sammeln wir Kastanien im Wald.“, N1 „Die Blume ist gelb.“, beide Texte. `./test.sh k18_natur --shots --webkit`, `tests/ohne_browser.sh`. Commit.
