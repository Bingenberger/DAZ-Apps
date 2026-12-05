# Auftrag 9 – Themenkiste K6 Kleidung Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k6_kleidung.html` – Kleidung (*Ich trage eine Hose.* → *Heute ziehe ich eine Mütze an.*) mit der gemeinsamen Kisten-Logik.

**Architecture:** Inhaltskiste auf `apps/_kiste/`, kein neuer Kern. Trennbare Verben *an-/ausziehen* als feste Karten `ziehe` (verb) + `an`/`aus` (verb2, Satzende) wie *weh* in K5. *trage/trägt* in Texten über die Kiste (tragen ist K6-Wort). Keine Szene (`ohneModes: ["liesmach"]`).

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1 (Satzbau N1 3 Karten, N2 4–6), B2 Zeile K6, T12, T13, Anhang 1. Kern: `main` @ 33b66cf.

## Global Constraints

- Datei `k6_kleidung.html`, Kennung `k6`, Regal „themen“, `wortarten: ["nomen", "verb"]`.
- Wortschatz: alle Wörter der Wortliste mit Kiste k6 (N1 15 Nomen + anziehen, ausziehen, tragen; N2 dazu Schal, Handschuh, Rock, Stiefel, Mantel, Regenjacke, Gürtel, Knopf, Reißverschluss, Größe, Badehose, Badeanzug, Kapuze, Ärmel, passen). *Kleidung* ohne Mehrzahl.
- Satzmuster N1 *Das ist die Hose. Ich trage eine Hose. Ich trage Schuhe. Ich ziehe die Jacke an. Ich ziehe die Schuhe aus.* → N2 *Heute ziehe ich eine Mütze an. Heute trage ich einen Schal. Jetzt ziehe ich die Stiefel aus. Die Jacke passt.* („Im Winter“ fehlt in der Wortliste: *heute* statt *im Winter*.)
- Lesetexte N1 „Was ziehe ich an?“; N2 „Der verlorene Handschuh“.
- Keine neuen Bilder; Fehlercodes nur aus Anhang 1; K0–K5, W1, W3, W5 bleiben grün.

## Review Focus

1. *an/aus* steht immer am Satzende (verb2); „Ich ziehe an die Jacke.“ → Fehler – Test Task 1.
2. Mehrzahl-Kleidung (Schuhe, Socken, Stiefel, Handschuhe, Sandalen, Turnschuhe) nie mit *eine*/Einzahl in „Ich trage …“ (nie „Ich trage einen Schuh.“ als Muster) – Test Task 1.
3. *anziehen/ausziehen* nur mit Kleidung, nicht mit Brille/Knopf/Ärmel/Reißverschluss/Größe – Test Task 1.
4. Ähnliche Bilder (Hose/Strumpfhose/Badehose, Pullover/T-Shirt/Hemd, Jacke/Mantel/Regenjacke/Kapuze, Kleid/Rock, Schuh/Turnschuh/Stiefel/Sandale, Mütze/Kapuze, anziehen/ausziehen) nie Ablenker füreinander – Test Task 1.
5. Lesetexte nur mit erlaubten Wörtern, Bildfragen ohne ähnliche Antwortbilder – vorhandene Tests.

---

### Task 1: Inhalt K6 und App
**Files:** `daten/kisten/k6.json`, `daten/woerter.json` (verwechselbar), `apps/k6_kleidung/manifest.json`, `tests/kisten.test.js` (K6-Bedingungen).
- [ ] Test `k6: an/aus am Satzende, Mehrzahl-Kleidung, anziehen nur Kleidung, ähnliche Bilder` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k6_kleidung`, Build. Commit `feat: Themenkiste K6 Kleidung (Inhalt)`.

### Task 2: E2E, Abnahme, README
**Files:** `tests/e2e_k6.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] `./test.sh k6_kleidung --shots --webkit`, alle anderen Apps grün, Build `--all --scorm`. Commit `feat: Themenkiste K6 Kleidung`.
