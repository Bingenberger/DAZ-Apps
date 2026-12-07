# Auftrag 21 – Themenkiste K16 Stadt, Verkehr, Wege Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k16_stadt.html` – Stadt, Verkehr, Wege (*Die Ampel ist rot. Ich bleibe stehen.* → *Geh geradeaus und dann links.*) mit der gemeinsamen Kisten-Logik.

**Architecture:** Inhaltskiste auf `apps/_kiste/`, kein neuer Kern. Wortliste und Bilder seit d038d8f (freigegeben 2026-12-07; links/rechts/geradeaus als Pfeile). `wortarten: ["nomen", "funktion"]` (die drei Richtungen sind sich gegenseitig Ablenker, wie K1 hallo/tschüss), keine Szene. Fahrrad/Spielplatz erst in N2 (Niveau 2 der Wortliste, Freigabe 2026-12-07). Sätze erscheinen nur, wenn ihr Slot-Wort im Paket der Stufe steht.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1, B2 Zeile K16 (Lesetexte „Mein Schulweg“ / „Wege beschreiben“), Inhaltliche Regeln, T12, T13, Anhang 1. Kern: `main` @ cf55a08.

## Global Constraints

- Datei `k16_stadt.html`, Kennung `k16`, Regal „themen“, `ohneModes: ["liesmach"]`.
- Wortschatz N1 Auto, Bus, Straße, Ampel, Haus, Schule, Zug; N2 zusätzlich Fahrrad, Spielplatz, Polizei, Feuerwehr, Bäckerei, Supermarkt, Haltestelle, Zebrastreifen, links, rechts, geradeaus.
- Keine weiteren neuen Bilder; Fehlercodes nur aus Anhang 1; alle anderen Apps bleiben grün.
- Satzbau-Kartenzahl: N1 3, N2 4–6. Stimmt das? nur `das_ist`; keine Adverb-Karte; Lücke nie mit `art: ohne` oder Präposition (Lehren K14/K15).

## Review Focus

1. Präposition + Artikel verschmolzen (*zur Schule, zum Spielplatz, im Supermarkt*), *über die Straße / den Zebrastreifen* im Akkusativ – Referenz Task 1.
2. Richtungswort als Satzglied: *An der Ampel gehe ich links.* – Umstellung richtig (Mittelfeld frei) – Referenz Task 1, E2E Task 2.
3. Ähnliche Bilder (Bus/Haltestelle, Straße/geradeaus/Zebrastreifen, Bäckerei/Haus/Schule/Supermarkt, Haus/Schule) nie Ablenker füreinander; Polizei nie „eine Polizei“ – Test Task 1.
4. Jede Vorlage erscheint (Slot-Wort im Paket); Hör genau/Lies genau mit Richtungswort hat drei Bilder – Test Task 1.
5. Lesetexte: eine belegte Antwort je Frage, Wort-Hilfe, Weg stimmig – `kiste_pruefen`, Lektüre.

---

### Task 1: Inhalt K16 und App
**Files:** `daten/kisten/k16.json`, `apps/k16_stadt/manifest.json`, `tests/kisten.test.js`.
- Vorlagen N1 `das_ist` „Das ist der Bus.“, `ampel_rot` „Die Ampel ist rot.“, `ich_sehe` „Ich sehe den Zug.“, `gehe_zur` „Ich gehe zur Schule.“, `ist_lang` „Die Straße ist lang.“, `ist_gross` „Das Haus ist groß.“; N2 `ampel_bleibe` „An der Ampel bleibe ich stehen.“, `ueber_strasse` „Bei Grün gehe ich über die Straße.“, `gehe_richtung` „An der Ampel gehe ich links.“, `mit_fahre` „Mit dem Bus fahre ich zur Schule.“, `haltestelle_warte` „An der Haltestelle warte ich auf den Bus.“, `kaufe_brot` „In der Bäckerei kaufe ich Brot.“, `polizei_hilft` „Die Polizei hilft den Kindern auf der Straße.“, `feuer_rufen` „Bei Feuer rufen wir die Feuerwehr.“, `zum_spielplatz` „Nach der Schule gehe ich zum Spielplatz.“
- [ ] Test `k16: Verschmelzung, Richtungswort, jede Vorlage erscheint, ähnliche Bilder, Kartenzahl` RED, Inhalt, `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k16_stadt`, `node tools/kiste_pruefen.js`, Build. Commit `feat: Themenkiste K16 Stadt, Verkehr, Wege (Inhalt)`.

### Task 2: E2E, Abnahme, README
**Files:** `tests/e2e_k16.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] E2E: Bildkarten (Nomen und Richtungswort), Lücke „Ich sehe ___.“, Satzbau „An der Ampel gehe ich links.“ umgestellt, N1 „Die Ampel ist rot.“, kein Lies und mach, beide Texte. `./test.sh k16_stadt --shots --webkit`, alle anderen Apps grün, Build `--all --scorm`. Commit `feat: Themenkiste K16 Stadt, Verkehr, Wege`.
