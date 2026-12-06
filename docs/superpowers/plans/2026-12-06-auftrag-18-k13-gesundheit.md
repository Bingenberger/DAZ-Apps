# Auftrag 18 – Themenkiste K13 Gesundheit und Körperpflege Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k13_gesundheit.html` – Gesundheit und Körperpflege (*Ich bin krank. Ich wasche meine Hände.* → *Mit Bauchschmerzen bleibe ich zu Hause.*) mit der gemeinsamen Kisten-Logik.

**Architecture:** Inhaltskiste auf `apps/_kiste/`, kein neuer Kern. Wortliste und Bilder seit 6e2b07a (freigegeben 2026-12-06; waschen hat jetzt das Bild „Hände waschen“). `wortarten: ["nomen", "verb", "adjektiv"]`, keine Szene (`ohneModes: ["liesmach"]`). Fieber, Husten, Schnupfen stehen nur in der Einzahl (`nurEinzahl`), Bauchschmerzen nur in der Mehrzahl (`nurMehrzahl`, nur in Slots mit `zahl: "pl"`). Verben über Verb-Slots (`form: "ich"`). Neue Wörter ohne Bild für die Texte: gesund, bleiben.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1, B2 Zeile K13 (Lesetexte „Beim Arzt“ / „Gesund bleiben“), Inhaltliche Regeln, T12, T13, Anhang 1. Kern: `main` @ 1f55b4f.

## Global Constraints

- Datei `k13_gesundheit.html`, Kennung `k13`, Regal „themen“.
- Wortschatz N1 Zahnbürste, Seife, Handtuch, krank, Arzt, Ärztin, Pflaster, waschen; N2 zusätzlich Fieber, Husten, Schnupfen, Bauchschmerzen, Medikament, Krankenhaus, kämmen, duschen.
- Keine weiteren neuen Bilder; Fehlercodes nur aus Anhang 1; alle anderen Apps bleiben grün.
- Satzbau-Kartenzahl: N1 3 Karten, N2 4–6; kein Reflexiv- oder Personalpronomen neben einem weiteren Satzglied im Mittelfeld (freies Mittelfeld, Final K12).

## Review Focus

1. Ähnliche Bilder (krank/Fieber/Husten/Schnupfen/Bauchschmerzen, Arzt/Ärztin, waschen/Hand/Seife/duschen) nie Ablenker füreinander, auch in Lesetext-Fragen – Test Task 1.
2. Kein „ein Fieber“, „eine Bauchschmerzen“: Krankheitswörter ohne Artikel, Bauchschmerzen nur in der Mehrzahl – Referenzgrammatik, Test Task 1.
3. „zur Ärztin“ / „zum Arzt“ (Verschmelzung), nie als Lücke – Referenz Task 1.
4. Stimmt das? kann „nein“ sagen; „Ich bin krank.“ nicht in Stimmt das (immer wahr) – Test Task 1.
5. Lesetexte: eine belegte Antwort je Frage, Wort-Hilfe, gesundheitlich richtig (Hände mit Seife) – `kiste_pruefen`, Lektüre.

---

### Task 1: Inhalt K13 und App
**Files:** `daten/woerter.json` (gesund, bleiben), `daten/kisten/k13.json`, `apps/k13_gesundheit/manifest.json`, `tests/kisten.test.js`.
- Vorlagen N1 `das_ist`, `ich_bin_krank`, `ich_brauche` „Ich brauche ein Pflaster.“, `arzt_hilft` „Der Arzt hilft mir.“, `ich_wasche` „Ich wasche meine Hände.“; N2 `mit_krank` „Mit Fieber bleibe ich zu Hause.“, `bauch_bleibe` „Mit Bauchschmerzen bleibe ich zu Hause.“, `ich_habe_krank` „Ich habe Husten.“, `zum_arzt` „Heute gehe ich zur Ärztin.“, `arbeitet` „Die Ärztin arbeitet heute im Krankenhaus.“, `dusche` „Jeden Abend dusche ich mit Seife.“, `kaemme` „Jeden Morgen kämme ich meine Haare.“
- [ ] Test `k13: Krankheiten ohne Artikel, Bauchschmerzen nur Mehrzahl, zur Ärztin, ähnliche Bilder, Kartenzahl` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k13_gesundheit`, Build. Commit `feat: Themenkiste K13 Gesundheit und Körperpflege (Inhalt)`.

### Task 2: E2E, Abnahme, README
**Files:** `tests/e2e_k13.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] E2E: Bildkarten Nomen/Verb/Adjektiv, Lücke „Ich brauche ___.“, Satzbau „Mit Bauchschmerzen bleibe ich zu Hause.“ (Umstellung), kein Lies und mach, beide Texte. `./test.sh k13_gesundheit --shots --webkit`, alle anderen Apps grün, Build `--all --scorm`. Commit `feat: Themenkiste K13 Gesundheit und Körperpflege`.
