# Auftrag 27 – Themenkiste K17 Einkaufen und Geld Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k17_einkaufen.html` – Einkaufen und Geld (*Ich möchte ein Brot.* → *Wie viel kostet die Banane heute?*) mit der gemeinsamen Kisten-Logik.

**Architecture:** Inhaltskiste auf `apps/_kiste/`, kein neuer Kern. Wortliste und Bilder seit 2293108 (freigegeben 2026-12-07). `wortarten: ["nomen", "verb", "adjektiv"]` (kaufen, bezahlen, teuer, billig), keine Szene, `ohneModes: ["liesmach"]`. Brot, Apfel, Banane (K7) stehen als Ware in den Paketen, damit *Ich möchte ein Brot.* und *Wie viel kostet die Banane?* erscheinen.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1, B2 Zeile K17 (Lesetexte „Einkaufen mit Mama“ / „Der Einkaufszettel“), Übung 14 (N1 3 Karten, N2 4–6, auch Fragen), Inhaltliche Regeln, Anhang 1. Kern: `main` @ 93f3558.

## Global Constraints

- Datei `k17_einkaufen.html`, Kennung `k17`, Regal „themen“, `ohneModes: ["liesmach"]`.
- Wortschatz N1 Laden, Geld, Euro, Cent, Tüte, Korb, kaufen, bezahlen, teuer, billig (+ Brot, Apfel, Banane); N2 zusätzlich Kasse, Kassiererin, Wechselgeld, Angebot, Preis, Bäckerei, Apotheke, Einkaufszettel, Geldschein, Münze, Markt, Portemonnaie.
- Keine weiteren neuen Bilder; Fehlercodes nur aus Anhang 1; alle anderen Apps bleiben grün.
- Satzbau N1 3 Karten, N2 4–6; Stimmt das? nur `das_ist`; Lücke nie mit `art: ohne`/Präposition und nie mit teuer/billig (beide passen immer).

## Review Focus

1. Geld-Bilder (Geld/Euro/Cent/Münze/Geldschein/Wechselgeld/kaufen), Preis-Bilder (Preis/Angebot/teuer/billig), Läden (Laden/Markt/Bäckerei/Apotheke/Supermarkt), Kasse/Kassiererin/bezahlen, Tüte/Korb/Portemonnaie/kaufen nie Ablenker füreinander – Test.
2. Euro und Cent ohne Mehrzahl-Übungen (*zwei Euro*, nicht *die Euros*), Geld/Wechselgeld nie mit ein/eine – Test.
3. W-Frage *Wie viel kostet …?*: „wie viel“ vorn, Verb an zweiter Stelle – Test + E2E.
4. Jede Vorlage erscheint (Slot-Wort im Paket); kein Lückensatz mit zwei passenden Antworten – Test.
5. Lesetexte: eine belegte Antwort je Frage, Wort-Hilfe – `kiste_pruefen`, Lektüre.

---

### Task 1: Inhalt K17 und App
**Files:** `daten/kisten/k17.json`, `daten/woerter.json` (verwechselbar), `apps/k17_einkaufen/manifest.json`, `tests/kisten.test.js`.
- Vorlagen N1 `das_ist`, `moechte` „Ich möchte ein Brot.“, `kostet` „Das kostet einen Euro.“, `ich_verb` „Ich bezahle das Brot.“, `nehme` „Ich nehme den Korb.“, `ist_billig` „Die Banane ist billig.“; N2 `wie_viel` „Wie viel kostet die Banane heute?“, `kasse_bezahle` „An der Kasse bezahle ich das Brot.“, `wechselgeld` „An der Kasse bekomme ich das Wechselgeld.“, `kassiererin` „Die Kassiererin arbeitet heute an der Kasse.“, `angebot` „Heute sind die Äpfel im Angebot.“, `apotheke` „In der Apotheke kaufe ich ein Pflaster.“, `markt` „Auf dem Markt kaufen wir Äpfel.“, `zettel` „Heute schreibt Mama einen Einkaufszettel.“, `portemonnaie` „Ich habe das Geld im Portemonnaie.“, `mit_geld` „An der Kasse bezahle ich mit einem Geldschein.“
- [ ] Test `k17: …` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k17_einkaufen`, `node tools/kiste_pruefen.js`, Build. Commit.

### Task 2: E2E, Abnahme, README
**Files:** `tests/e2e_k17.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] E2E: Bildkarten (Nomen, Verb, Adjektiv), Lücke „Ich möchte ___.“, Satzbau W-Frage, N1 „Ich möchte ein Brot.“, kein Lies und mach, beide Texte. `./test.sh k17_einkaufen --shots --webkit`, alle Apps grün. Commit.
