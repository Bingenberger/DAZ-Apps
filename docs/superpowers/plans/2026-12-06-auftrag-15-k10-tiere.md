# Auftrag 15 – Themenkiste K10 Tiere Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k10_tiere.html` – Tiere (*Das ist ein Hund. Der Hund bellt.* → *Der Igel frisst Schnecken.*) mit der gemeinsamen Kisten-Logik.

**Architecture:** Inhaltskiste auf `apps/_kiste/`, kein neuer Kern. Wortliste und Bilder seit d85a783/9d038c1 (freigegeben 2026-12-06). Keine Szene (`ohneModes: ["liesmach"]`). Modalverb-Klammer *Der Hund kann gut schwimmen.* (verb2). Die Grammatik kennt keine n-Deklination: Hase, Löwe, Affe, Elefant stehen in Vorlagen nur im Nominativ.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1, B2 Zeile K10 (Lesetexte „Am Bauernhof“ / „Der Igel (Sachtext)“), Inhaltliche Regeln, T12, T13, Anhang 1. Kern: `main` @ b800e2b.

## Global Constraints

- Datei `k10_tiere.html`, Kennung `k10`, Regal „themen“, `wortarten: ["nomen", "verb"]`.
- Wortschatz: Wörter mit Kiste k10 (23 neu + Feder, schwimmen).
- Satzmuster N1 *Das ist ein Hund. Der Hund bellt laut. Ich habe eine Katze. Die Kuh lebt auf dem Bauernhof. Der Fisch schwimmt im Wasser.* → N2 *Der Igel frisst gern Schnecken. Jetzt fliegt der Vogel auf den Baum. Der Fuchs lebt gern im Wald. Der Elefant lebt hier im Zoo. Im Winter hat der Hase ein dickes Fell. Das Schaf frisst Gras auf der Wiese. Das Pferd kann gut schwimmen.*
- Keine weiteren neuen Bilder; Fehlercodes nur aus Anhang 1; alle anderen Apps bleiben grün.

## Review Focus

1. Schwache Nomen (Hase, Löwe, Affe, Elefant) nie im Akkusativ/Dativ („einen Hase“) – Test Task 1.
2. Sinnvolle Kombinationen: Haustiere, Bauernhof-, Wald-, Zootiere; Gras fressen nur Pflanzenfresser – Test Task 1.
3. Ähnliche Bilder (Hund/bellen/Fell, Schaf/Fell, Hase/fressen, Vogel/fliegen/Feder/Huhn, Huhn/Bauernhof, Fisch/schwimmen) nie Ablenker füreinander – Test Task 1.
4. Modalverb-Klammer *Der Hund kann gut schwimmen.*: Infinitiv am Ende, Umstellung richtig – E2E Task 2.
5. Sachtext Igel: sachlich richtig, genau eine belegte Antwort je Frage, Wort-Hilfe – `kiste_pruefen`, Lektüre.

---

### Task 1: Inhalt K10 und App
**Files:** `daten/kisten/k10.json`, `apps/k10_tiere/manifest.json`, `tests/kisten.test.js`.
- [ ] Test `k10: sinnvolle Kombinationen, schwache Nomen nur im Nominativ, ähnliche Bilder, Kartenzahl` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k10_tiere`, Build. Commit `feat: Themenkiste K10 Tiere (Inhalt)`.

### Task 2: E2E, Abnahme, README
**Files:** `tests/e2e_k10.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] `./test.sh k10_tiere --shots --webkit`, alle anderen Apps grün, Build `--all --scorm`. Commit `feat: Themenkiste K10 Tiere`.
