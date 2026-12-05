# Auftrag 4 – Themenkiste K1 Ich und du Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k1_ich_und_du.html` – Begrüßen, sich vorstellen, Gefühle (*Hallo. Ich heiße … Wie heißt du? Ich bin froh.* → *Ich bin traurig, weil …*) mit der gemeinsamen Kisten-Logik.

**Architecture:** K1 ist die erste Kiste mit Adjektiven und Funktionswörtern in den Wortpaketen (`wortarten: ["nomen", "verb", "adjektiv", "funktion"]`). Grammatik: Verbformen ich/du/sie-Mehrzahl, Nicht-Nomen im Slot (Wort selbst), Satzzeichen an einer Karte, fester Hauptsatz vor einem weil-Nebensatz (`vor`). Kisten-Logik: Lückensatz für Adjektive/Funktionswörter, Hör-Memory ohne Bild-Doppelgänger.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E.

**Spec:** `DAZ-LERNAPPS.md` – B1, B2 Zeile K1, T12, T13, Anhang 1. Kern: `main` @ c7e6cbd.

## Global Constraints

- Datei `k1_ich_und_du.html`, Kennung `k1`, Regal „themen“.
- Wortschatz N1: Hallo, Tschüss, Danke, Bitte, ja, nein, der Name, das Kind, der Junge, das Mädchen, die Frau, der Mann, froh, traurig, wütend, heißen, wohnen, lachen; N2 zusätzlich müde, ängstlich, aufgeregt, stolz, glücklich, der Freund, die Freundin, sich entschuldigen, weinen, streiten, helfen, das Gefühl, die Angst, die Sprache, das Land (ich/du ohne Bild außerhalb der Pakete).
- Satzmuster *Ich heiße … Ich bin … Wie heißt du?* → *Ich bin traurig, weil …*; Lesetexte N1 Steckbrief eines Kindes, N2 Brief eines neuen Kindes.
- Keine neuen Bilder; Fehlercodes nur aus Anhang 1; K0, K2, W1 bleiben grün.
- „Lies und mach“ (Szene) entfällt (`ohneModes`).

## Review Focus

1. Zwei Wörter mit demselben Bild (ängstlich / die Angst) in einer Stufe: Hör-Memory zeigt nie zwei gleiche Bilder für verschiedene Wörter; Hör genau nie beide als Wahl – Test in Task 2.
2. weil-Sätze im Satzstreifen: Hauptsatz steht fest davor, Verb am Ende geprüft (`NS_VERB`) – Tests in Task 1 und 2.
3. Lückensatz mit Adjektiv/Funktionswort: N1 drei Karten gleicher Wortart, anderes Wort → `WORT_VERWECHSELT` – Test in Task 2.
4. Satzanfang klein geschriebener Funktionswörter („hallo“ → „Hallo, Lea!“) – Test in Task 1.
5. K0/K2 unverändert – `./test.sh` für K0, K2.

---

### Task 1: Grammatik – Verbformen, Nicht-Nomen, Satzzeichen, Hauptsatz vor Nebensatz
**Files:** `core/grammatik.js`, `tests/grammatik.test.js`, `tests/kisten.test.js` (Referenzgrammatik).
**Interfaces:** Verb-Slot `form: 'ich' | 'du' | '3' | '3pl' | 'imp'`; Slot-Wort ohne `wortart: 'nomen'` → Text = `wort`; Teil `zeichen` (z. B. `","`) hängt an die Karte; Vorlage `vor` (Text mit `{n}` = Wort des Slots n) steht vor dem Satz, Satz klein angehängt: „Ich bin traurig, weil mein Freund nicht kommt.“
- [ ] Tests: „Ich heiße Lea.“, „Wie heißt du?“, „Die Kinder streiten.“, „Ich bin froh.“, „Hallo, Lea!“, „Ich bin müde, weil ich viel spiele.“ (Karten nur Nebensatz, `pruefeStellung(…, 'ns')`).
- [ ] Commit `feat(grammatik): Verbformen ich/du, Adjektive, Hauptsatz vor weil`.

### Task 2: Kisten-Logik – Lückensatz mit Adjektiv/Funktionswort, weil-Sätze, Memory ohne Bild-Doppelgänger
**Files:** `apps/_kiste/{app.js, app.css, texts.json, verben.test.js}`, `tools/kiste_pruefen.js`.
**Interfaces:** `lueckeWort` (Verb + Adjektiv + Funktionswort), `data.vor` in Satzübungen (über dem Satzstreifen / vor der Satzzeile), Hör-Memory wählt Wörter mit verschiedenen Bildern; `kiste_pruefen`: zwei Wörter mit gleichem Bild nicht im selben Paket.
- [ ] Tests in `verben.test.js` (Test-Kiste um Adjektive erweitert), Commit `feat(kiste): Adjektive und Funktionswörter`.

### Task 3: Inhalt K1 und App
**Files:** `daten/kisten/k1.json`, `apps/k1_ich_und_du/manifest.json`, `tests/kisten.test.js`.
- [ ] `node apps/_kiste/tasks.test.js k1_ich_und_du`, `node tests/kisten.test.js` grün; Textliste gelesen. Commit `feat: Themenkiste K1 Ich und du (Inhalt)`.

### Task 4: E2E, Abnahme, README
**Files:** `tests/e2e_k1.js`, `apps/_kiste/README.md`, `README.md`.
- [ ] `./test.sh k1_ich_und_du --shots --webkit`, K0/K2/W1 grün, Build `--all --scorm`. Commit `feat: Themenkiste K1 Ich und du`.
