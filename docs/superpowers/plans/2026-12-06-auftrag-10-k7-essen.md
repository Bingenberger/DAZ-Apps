# Auftrag 10 – Themenkiste K7 Essen und Trinken Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k7_essen.html` – Essen und Trinken (*Ich mag Äpfel. Ich mag keinen Käse.* → *Ich esse ein Brot mit Käse.*) mit der gemeinsamen Kisten-Logik.

**Architecture:** Inhaltskiste auf `apps/_kiste/`, kein neuer Kern. Artikel `kein` gibt es in der Grammatik schon; der Kisten-Referenztest bekommt eine eigene `kein`-Tabelle. Stoffnamen (Milch, Wasser, Butter, Reis, Fleisch, Käse, Müsli, Hunger, Durst) ohne Mehrzahl. Wortgruppe `schwein` (Schinken) abwählbar (B2 Inhaltliche Regeln) – Schinken nie in festen Texten. Keine Szene (`ohneModes: ["liesmach"]`).

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1 (Satzbau N1 3 / N2 4–6 Karten), B2 Zeile K7 und Inhaltliche Regeln (Schwein abwählbar), T12, T13, Anhang 1. Kern: `main` @ c546a1a.

## Global Constraints

- Datei `k7_essen.html`, Kennung `k7`, Regal „themen“, `wortarten: ["nomen", "verb", "adjektiv"]`, `gruppen: { "schwein": "Schweinefleisch (Schinken)" }`.
- Wortschatz: alle Wörter mit Kiste k7 (N1 15 Nomen + essen, trinken, mögen, lecker, süß; N2 dazu Kartoffel, Gurke, Joghurt, Nudel, Reis, Müsli, Zitrone, Salat, Suppe, Fleisch, Schinken, Hunger, Durst, sauer, satt, hungrig).
- Satzmuster N1 *Das ist der Apfel. Ich mag Äpfel. Ich trinke Milch. Ich mag keinen Käse. Die Banane ist süß.* → N2 *Ich esse gern Nudeln. Ich esse ein Brot mit Käse. Heute esse ich eine Banane. Jetzt habe ich Hunger. Jetzt bin ich satt. Die Zitrone ist sauer.* („Zum Frühstück“: *Frühstück* kommt mit K8 – Satz ohne diesen Teil.)
- Lesetexte N1 „Das Pausenbrot“; N2 „Wir machen Obstsalat“ (*Obst* fehlt in der Wortliste: „Salat“ aus Obstsorten).
- Keine neuen Bilder; Fehlercodes nur aus Anhang 1; alle anderen Apps bleiben grün.

## Review Focus

1. *kein* richtig (keinen Käse, keine Milch, kein Müsli) – Referenztest Task 1.
2. Stoffnamen nie in der Mehrzahl oder mit *ein* („ein Wasser“, „Milche“) – Test Task 1.
3. *trinke* nur mit Getränken, *esse* nie mit Getränken; *sauer* nur Zitrone, *süß* nur Süßes – Test Task 1.
4. Schinken nur über die abwählbare Gruppe, nie in Lesetexten/festen Sätzen; abgewählt kommt er nirgends vor – Test Task 1 + E2E.
5. Gleiche/ähnliche Bilder (Hunger = hungrig, Saft/Orange/Zitrone, Milch/Wasser/Joghurt, Reis/Müsli/Suppe, Apfel/Tomate, Fleisch/Schinken, essen/lecker) nie Ablenker füreinander und nicht im selben Paket bei gleichem Bild – Test Task 1.

---

### Task 1: Inhalt K7 und App
**Files:** `daten/kisten/k7.json`, `daten/woerter.json` (verwechselbar), `apps/k7_essen/manifest.json`, `tests/kisten.test.js` (kein-Referenz, K7-Bedingungen).
- [ ] Test `k7: kein, Stoffnamen, trinke/esse, sauer/süß, Schinken nur in der Gruppe, ähnliche Bilder` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k7_essen`, Build, Textliste gelesen. Commit `feat: Themenkiste K7 Essen und Trinken (Inhalt)`.

### Task 2: E2E, Abnahme, README
**Files:** `tests/e2e_k7.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] `./test.sh k7_essen --shots --webkit` (auch: Gruppe „schwein“ abgewählt → kein Schinken), alle anderen Apps grün, Build `--all --scorm`. Commit `feat: Themenkiste K7 Essen und Trinken`.
