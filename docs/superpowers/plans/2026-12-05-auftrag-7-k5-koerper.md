# Auftrag 7 – Themenkiste K5 Mein Körper Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k5_koerper.html` – Körperteile und Sinne (*Das ist die Nase. Ich habe zwei Augen.* → *Mein Knie tut weh.*) mit der gemeinsamen Kisten-Logik.

**Architecture:** Inhaltskiste auf `apps/_kiste/`. Neu in der Grammatik: Artikel `mein` (mein/meine/mein, Akkusativ meinen, Mehrzahl meine) für Nominalgruppen; *weh* als feste Karte mit Rolle `verb2` (wehtun: Satzende). Grundwortschatz + *tut tun weh zehn*; *sagen* ohne Bild (Lesetext „Simon sagt …“). Keine Szene (`ohneModes: ["liesmach"]`), „Simon sagt“ ist Lesetext.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1, B2 Zeile K5, T12, T13, Anhang 1. Kern: `main` @ bc2e00f.

## Global Constraints

- Datei `k5_koerper.html`, Kennung `k5`, Regal „themen“, `wortarten: ["nomen", "verb"]`.
- Wortschatz N1: der Kopf, das Auge, das Ohr, die Nase, der Mund, die Hand, der Arm, das Bein, der Fuß, der Bauch, die Haare, der Zahn, der Finger, der Körper, der Hals, waschen, sehen, riechen, schmecken, fühlen; N2 zusätzlich der Zeh, das Knie, der Ellenbogen, die Schulter, der Rücken, das Gesicht, die Lippe, die Zunge, die Stirn, die Wange, das Herz, die Haut, der Daumen, der Knochen, bewegen.
- Satzmuster N1 *Das ist die Nase. Ich habe zwei Augen. Ich sehe mit den Augen. Mein Bauch tut weh.* → N2 *Heute tut mein Knie weh. Jetzt wasche ich meine Hände. Mit den Ohren höre ich die Musik.*
- Lesetexte N1 „Simon sagt …“, „Das bin ich“; N2 „Beim Turnen“, „Unsere Sinne“.
- Satzbau N1 3 Karten, N2 4 Karten; keine neuen Bilder; Fehlercodes nur aus Anhang 1; K0–K3, W1, W5 bleiben grün.

## Review Focus

1. `mein` dekliniert richtig in allen Kasus/Genera („meinen Kopf“, „meine Hände“, „mein Knie“) – Grammatik- und Referenztest Task 1.
2. *weh* steht immer am Satzende; „Mein Knie weh tut.“ → Fehler, „Heute tut weh mein Knie.“ → Fehler (Subjekt-Regel) – Test Task 1.
3. Zahl passt: *zwei* nur bei paarigen Körperteilen, *zehn* bei Fingern/Zehen; nie „zwei Nasen“ – Test Task 2.
4. Sinn passt zum Organ (sehen–Augen, riechen–Nase, schmecken–Zunge, fühlen–Hände, hören–Ohren) – Test Task 2.
5. Ähnliche Bilder (Kopf/Gesicht/Stirn/Haar, Mund/Lippe, Hand/Finger/Daumen/fühlen, Arm/Ellenbogen/Haut, Bein/Knie, Fuß/Zeh, Auge/sehen) nie Ablenker füreinander – Test Task 1.

---

### Task 1: Grammatik `mein`, Wortliste
**Files:** `core/grammatik.js` (ART.mein), `tests/grammatik.test.js`, `tests/kisten.test.js` (REF_ART mein), `tools/kiste_pruefen.js` (GWS), `daten/woerter.json` (sagen ohne Bild k5, verwechselbar).
- [ ] Tests RED → GREEN; Commit `feat(k5): Artikel mein, Wortliste Körper`.

### Task 2: Inhalt K5 und App
**Files:** `daten/kisten/k5.json`, `apps/k5_koerper/manifest.json`, `tests/kisten.test.js` (K5-Bedingungen).
- [ ] Test `k5: Zahl passt zum Körperteil, Sinn passt zum Organ, weh am Ende` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k5_koerper`, Build, Textliste gelesen. Commit `feat: Themenkiste K5 Mein Körper (Inhalt)`.

### Task 3: E2E, Abnahme, README
**Files:** `tests/e2e_k5.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] `./test.sh k5_koerper --shots --webkit`, K0–K3/W1/W5 grün, Build `--all --scorm`. Commit `feat: Themenkiste K5 Mein Körper`.
