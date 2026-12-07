# Auftrag 23 – W4 Wo ist die Katze? (Präpositionen) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/w4_praepositionen.html` – Ortsangaben verstehen und ausführen: Wo ist die Katze?, Leg es hin!, Sag, wo es ist, Wo? oder Wohin?, Versteckspiel (zu zweit), Zimmer nach Plan.

**Architecture:** Eigenständige Werkstatt wie W2/W3: `apps/w4_praepositionen/` mit `data.js` (`LA.w4`: Orte und Dinge mit Genus/Verb, Präpositionen je Ort, Andockgeometrie `dock(ort, praep, zweiter)`, Stufen, Sätze `wo/wohin`, Prüfung mit Codes), `app.js` (Übungen; Szene aus BildWort-Bildern: Möbel als Kulisse, Andockplätze als Ablagen über `LA.DropZones`), `texts.json`, `app.css`, `manifest.json`, `tasks.test.js` + `app.tests.js`. Keine neuen Bilder; Wand ist die Fläche oberhalb des Bodens (kein Bild), neues Wort `wand` (ohne Bild) in der Wortliste.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B3 W4, T12, T13, Anhang 1. Kern: `main` @ 6f946c6.

## Global Constraints

- Datei `w4_praepositionen.html`, Kennung `w4`, Regal „sprache“, Klassen 1–4.
- Stufen: S1 auf, unter, in · S2 + neben, hinter, vor · S3 + zwischen, über, an · S4 Wo? mit Artikel im Dativ · S5 Wohin? Akkusativ · S6 gemischt · S7 Profi. N1 (F): S1–S3 (Chunks *auf dem Tisch*), N2: alle.
- Orte (Bild): Tisch, Stuhl, Bett, Sofa, Schrank, Regal, Tasche, Wand (Fläche). Dinge: Katze, Hund, Teddy, Puppe (sitzt), Ball, Buch, Apfel, Heft (liegt), Bild (hängt; nur an der Wand / über Bett, Sofa, Tisch).
- Präpositionen je Ort nur, wo die Lage im Bild sichtbar und eindeutig ist (kein „im Schrank“, kein „unter dem Bett“).
- Übungen: 1 Wo ist die Katze? (R, 🔇, S1–S3) · 2 Leg es hin! (R, 🔇, S1–S3, S5) · 3 Sag, wo es ist (P; S1–S3 Chunk-Karten, S4/S6 Präposition + Artikel) · 4 Wo? oder Wohin? (P, N2, S4–S6) · 5 Versteckspiel 👥 (frei, S1–S3) · 6 Zimmer nach Plan (Profi, S7).
- Fehlercodes nur: PRAEP_FALSCH, PRAEP_SPIEGEL (vor/hinter, über/unter), WO_WOHIN, KASUS_DAT, KASUS_AKK.
- vor/hinter aus Betrachtersicht (Hinweis im README/Handbuch).

## Review Focus

1. Andockpunkte eindeutig: je Ort keine zwei Präpositionen an derselben Stelle; „hinter“ teilweise verdeckt, „vor“ überdeckt das Möbel – Test über alle Orte.
2. Verschmelzung im/ins/am/ans richtig; Artikel-Aufgaben nur mit nicht verschmelzenden Präpositionen – Test.
3. Wo?/Wohin?: *liegt auf dem* vs. *lege auf den*; falscher Fall → WO_WOHIN, falsches Genus → KASUS_DAT/KASUS_AKK – Test.
4. Spiegel-Fehler: vor↔hinter, über↔unter → PRAEP_SPIEGEL, sonst PRAEP_FALSCH – Test.
5. Jede Stufe hat genug Kombinationen für eine Runde (N1 und N2); Bild nur mit hängen – Test.

---

### Task 1: data.js und Wortliste
**Files:** `daten/woerter.json` (wand), `apps/w4_praepositionen/data.js`, `manifest.json` (Wörter), `tasks.test.js`.
- [ ] Tests (Orte/Dinge in der Wortliste mit Bild; Präpositionen je Ort; Andockpunkte eindeutig; Sätze mit Verschmelzung; Prüfung mit Codes; Stufen füllen Runden) RED → GREEN. Commit `feat(w4): Szenendaten, Sätze und Prüfung`.

### Task 2: App (Übungen, Szene, Texte, Gestaltung)
- [ ] Generator-Tests je Übung × Stufe × Lernweg (Lösung richtig, jede falsche Wahl mit Code), RED → GREEN; Build. Commit `feat: Präpositionen-Werkstatt W4 (Übungen)`.

### Task 3: E2E, README, Abnahme
- [ ] Je Übung und Stufe eine Runde N1/N2, Leg es hin per Tastatur, Versteckspiel zu zweit, Nichtleser, Layout vier Formate; `./test.sh w4_praepositionen --shots --webkit`, alle anderen Apps grün. Commit `feat: Präpositionen-Werkstatt W4`.
