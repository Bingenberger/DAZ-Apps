# Auftrag 6 – Themenkiste K3 Schulhaus und Schultag Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k3_schulhaus.html` – Räume, Personen, Fächer und Pause (*Ich gehe auf die Toilette.* → *In der zweiten Stunde haben wir Sport.*) mit der gemeinsamen Kisten-Logik.

**Architecture:** Reine Inhaltskiste auf `apps/_kiste/` (keine neue Übungsform). Neu nur: Ordnungszahlen im Grundwortschatz von `tools/kiste_pruefen.js` (Stundenplan), *klingeln* als Wort ohne Bild, verwechselbare Bildpaare in `daten/woerter.json`. „Lies und mach“ in N2 als Schulhaus-Szene: Räume sind Orte, Personen werden hineingebracht (*Der Hausmeister geht in die Turnhalle.*).

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1, B2 Zeile K3, T12, T13, Anhang 1. Kern: `main` @ 5f169fe.

## Global Constraints

- Datei `k3_schulhaus.html`, Kennung `k3`, Regal „themen“, `wortarten: ["nomen", "verb"]`.
- Wortschatz N1: die Schule, die Klasse, die Toilette, die Turnhalle, der Schulhof, die Pause, die Lehrerin, der Lehrer, die Tür, das Fenster, Deutsch, Mathe, Sport, Musik, Kunst, gehen, lernen, fragen, sitzen, antworten; N2 zusätzlich das Sekretariat, der Hausmeister, die Mensa, die Bücherei, der Stundenplan, die Hausaufgabe, der Flur, die Treppe, die Schulleiterin, der Schüler, die Schülerin, die Garderobe, der Ausflug, aufpassen, melden; *klingeln* und *die Stunde* ohne Bild nur in Sätzen/Texten.
- Satzmuster N1 *Das ist die Turnhalle. Ich gehe auf die Toilette. Wir haben Sport. Wo ist die Klasse?* → N2 *In der zweiten Stunde haben wir Sport. Der Hausmeister geht in die Turnhalle. Ich melde mich.*
- Lesetexte: N1 „Wo ist die Turnhalle?“ (+ „Die Pause“), N2 „Leas Stundenplan“ (+ „Der Ausflug“).
- Keine neuen Bilder (alle K3-Bilder freigegeben); Fehlercodes nur aus Anhang 1; K0, K1, K2, W1, W5 bleiben grün.
- Gleiches Bild Lehrer/Lehrerin (`lehrkraft`) → verschiedene Pakete.

## Review Focus

1. Präposition passt zum Raum: *auf* die Toilette / den Schulhof, *in* die Klasse / Turnhalle / Mensa / Bücherei / das Sekretariat – nie „in den Schulhof“, „auf die Klasse“ – Test in Task 2 über alle Sätze der Geh-Vorlagen.
2. Fächer stehen in Sätzen ohne Artikel (*Wir haben Sport.*, *Ich lerne Deutsch.*), auf Bildkarten mit Artikel (T12) – Test in Task 2.
3. „Lies und mach“: jede Anweisung bringt eine Person der Szene in einen Ort der Szene; N1 ohne Anweisungen bietet die Übung nicht an (kein Absturz) – Test in Task 2, E2E Task 3.
4. Ähnliche Bilder (Schüler ↔ melden, Lehrer/Lehrerin ↔ lernen, Schulleiterin ↔ Sekretariat, Schule ↔ Schulhof) erscheinen nie als Ablenker füreinander – Test in Task 1.
5. Ordnungszahlen und Wörter ohne Bild (*zweiten Stunde*, *Es klingelt.*) bestehen die Wortprüfung, ohne dass beliebige Wörter durchgehen – Test in Task 1.

---

### Task 1: Wortliste und Prüfung
**Files:** `daten/woerter.json`, `tools/kiste_pruefen.js`, `tests/kisten.test.js`, `tests/woerter.test.js`.
**Interfaces:** `klingeln` (Verb, `bild: null`, `kisten: ["k3"]`, niveau 2, Präsens `klingle … klingelt`); `stunde.kisten` + `"k3"`; GRUNDWORTSCHATZ + `erste ersten zweite zweiten dritte dritten vierte vierten fünfte fünften`; `verwechselbar` gegenseitig: schueler↔melden, lehrer↔lernen, lehrerin↔lernen, schulleiterin↔sekretariat, schule↔schulhof.
- [ ] Tests: pruefeKiste nimmt „In der zweiten Stunde haben wir Sport.“ an, meldet „In der zehnten Stunde …“ als unbekanntes Wort; klingeln bekannt, ohne Bild, nicht in Paketen erlaubt; Paare gegenseitig verwechselbar. RED, dann GREEN.
- [ ] Commit `feat(k3): Wortliste und Prüfung für das Schulhaus`.

### Task 2: Inhalt K3 und App
**Files:** `daten/kisten/k3.json`, `apps/k3_schulhaus/manifest.json`, `tests/kisten.test.js` (K3-Bedingungen).
**Inhalt:** Pakete N1 3 / N2 4 (Lehrer und Lehrerin getrennt); Vorlagen `das_ist`, `ich_gehe_in`, `ich_gehe_auf`, `wir_haben` (Fach `art: "ohne"`), `ich_lerne`, `wo_ist`, N2 `stunde_1`/`stunde_2` (fester Teil *in der ersten/zweiten Stunde*), `person_geht_in`/`person_geht_auf` (Verb `gehen` nach Slot), `ich_melde`; Szene: Orte klasse, turnhalle, mensa, schulhof, toilette; Dinge Personen; `anweisungen` N1 `[]`, N2 Geh-Vorlagen; 4 Lesetexte mit Fragen (bild/auswahl, Ebenen lokal/schluss); „Was passt nicht?“ ≥ 6.
- [ ] Test `k3: Präposition passt zum Raum, Fächer ohne Artikel` (alle Belegungen der Geh-/Fach-Vorlagen); RED (Datei fehlt), dann Inhalt schreiben.
- [ ] `node tests/kisten.test.js`, `node apps/_kiste/tasks.test.js k3_schulhaus`, `python3 build.py k3_schulhaus` grün; Textliste `dist/texte/k3_textliste.txt` gelesen. Commit `feat: Themenkiste K3 Schulhaus und Schultag (Inhalt)`.

### Task 3: E2E, Abnahme, README
**Files:** `tests/e2e_k3.js` (nach `tests/e2e_k1.js`), `apps/_kiste/README.md` (Abnahme K3), `README.md` (Stand Auftrag 6).
- [ ] E2E: alle Übungen N1/N2 eine Runde (richtig/falsch/Hilfe 1/Hilfe 2), Lies und mach N2 (Person in Raum, falscher Raum → PRAEP_FALSCH), Satzstreifen *In der zweiten Stunde haben wir Sport.*, Nichtleser, Layout vier Formate.
- [ ] `./test.sh k3_schulhaus --shots --webkit`, K0/K1/K2/W1/W5 grün, Build `--all --scorm`. Commit `feat: Themenkiste K3 Schulhaus und Schultag`.
