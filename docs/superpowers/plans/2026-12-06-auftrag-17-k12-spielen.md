# Auftrag 17 – Themenkiste K12 Spielen und Freizeit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k12_spielen.html` – Spielzeug, Spielplatz, Sport (*Ich spiele mit dem Ball.* → *Am Nachmittag fahre ich Fahrrad.*) mit der gemeinsamen Kisten-Logik.

**Architecture:** Inhaltskiste auf `apps/_kiste/`, kein neuer Kern. Wortliste und Bilder seit 4122a31 (freigegeben 2026-12-06). Lies und mach mit Spielplatz-Szene: Orte Schaukel, Rutsche, Sandkasten; Dinge Ball, Puppe, Auto, Teddy, Würfel (*Setz den Teddy auf die Schaukel. Leg das Auto in den Sandkasten. Mal den Ball rot.*). Die Szene prüft nur den Ort, nicht die Präposition – daher je Ort genau eine Präposition (Schaukel/Rutsche: auf, Sandkasten: in). Slot-Listen kennen kein Niveau: N1-Vorlagen setzen nur N1-Wörter ein.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1, B2 Zeile K12 (Lesetexte „Auf dem Spielplatz“ / „Das Ballspiel“), Modus 3 Lies und mach, Inhaltliche Regeln, T12, T13, Anhang 1. Kern: `main` @ 747aff8.

## Global Constraints

- Datei `k12_spielen.html`, Kennung `k12`, Regal „themen“, `wortarten: ["nomen", "verb"]`, Lies und mach aktiv.
- Wortschatz N1 Ball, Puppe, Auto, Teddy, Würfel, Schaukel, Rutsche, spielen, malen (+ schwimmen, Turnschuh: Niveau 1 in der Wortliste); N2 zusätzlich Fahrrad, Roller, Sandkasten, Klettergerüst, Fußball, Spielplatz, verstecken, gewinnen, verlieren.
- Keine weiteren neuen Bilder; Fehlercodes nur aus Anhang 1; alle anderen Apps bleiben grün.
- Satzbau-Kartenzahl: N1 3 Karten, N2 4–6.

## Review Focus

1. Ähnliche Bilder (Spielplatz/Schaukel/Rutsche/Sandkasten, Schaukel/Klettergerüst, Ball/Fußball/spielen, Fahrrad/Roller) nie Ablenker füreinander, auch nicht in Lesetext-Fragen – Test Task 1.
2. N1-Vorlagen setzen keine N2-Wörter ein (Slot-Listen ohne Niveau) – Test Task 1.
3. Lies und mach: je Ort eine Präposition, „Leg … in den Sandkasten“ legt wirklich in den Sandkasten; Dinge nur Spielzeug – Test Task 1, E2E Task 2.
4. *fahre ich Fahrrad/Roller* ohne Artikel (art ohne, Nominalgruppe nie „ein Fahrrad“) – Referenzgrammatik Task 1.
5. Lesetexte: genau eine belegte Antwort je Frage (Wo ist Ben? – nicht zugleich im Sandkasten), Wort-Hilfe – `kiste_pruefen`, Lektüre.

---

### Task 1: Inhalt K12 und App
**Files:** `daten/kisten/k12.json`, `apps/k12_spielen/manifest.json`, `tests/kisten.test.js`.
- Vorlagen N1: `das_ist`, `spiele_mit` „Ich spiele mit dem Ball.“ (Ball, Puppe, Auto, Teddy, Würfel), `ich_habe` „Ich habe einen Teddy.“, `ich_male` „Ich male ein Auto.“; N2 `nachmittag_fahre` „Am Nachmittag fahre ich Fahrrad.“ (art ohne: Fahrrad, Roller), `fussball` „Nach der Schule spielen wir Fußball.“, `im_sandkasten` „Mira spielt gern im Sandkasten.“, `klettert` „Ben klettert schnell auf das Klettergerüst.“, `verstecke` „Ich verstecke mich hinter der Rutsche.“ (Rutsche, Schaukel), `habe_n2` „Ich habe einen Roller.“; Lies und mach `setz_auf`, `leg_in`, `mal_farbe`.
- [ ] Test `k12: sinnvolle Kombinationen, N1 nur N1-Wörter, Szene eine Präposition je Ort, ähnliche Bilder, Kartenzahl` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k12_spielen`, Build. Commit `feat: Themenkiste K12 Spielen und Freizeit (Inhalt)`.

### Task 2: E2E, Abnahme, README
**Files:** `tests/e2e_k12.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] E2E: Lücke „Ich spiele mit ___.“, Satzbau „Am Nachmittag fahre ich Fahrrad.“, Lies und mach (Legen auf die Spielplatz-Szene, Malen), beide Texte. `./test.sh k12_spielen --shots --webkit`, alle anderen Apps grün, Build `--all --scorm`. Commit `feat: Themenkiste K12 Spielen und Freizeit`.
