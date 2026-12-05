# Auftrag 2 – W1 Artikel-Werkstatt Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Werkstatt `dist/w1_artikel.html`: Artikel der/die/das, Mehrzahl-*die*, ein/eine, kein/keine, Komposita und Genus-Regeln in 7 Übungsformen und 7 Stufen, N1 und N2.

**Architecture:** Eigene App `apps/w1_artikel/` nach dem Muster von `apps/z0_demo` (app.js mit Modi, texts.json, app.css, tasks.test.js), Wörter als feste Liste im Manifest (B3, höchstens 80 mit Bild). Komposita-Daten (`teile`) kommen in die gemeinsame Wortliste. Garagen, Memory und Durchstreichen sind App-Code auf den vorhandenen Komponenten (`DropZones`, `WordCard`).

**Tech Stack:** Vanilla JS (Einzeldatei-Build `build.py`), Node-Tests, Playwright E2E (Chromium + WebKit).

**Spec:** `DAZ-LERNAPPS.md` – B3 (Werkstätten, W1), D3.3 (Artikel), D3.5, D3.8, T12, T13, T16 (Artikelfarben), Anhang 1 (Fehlercodes), Anhang 2. Kern: `main` @ efc49a6.

## Global Constraints

- Datei `w1_artikel.html`; Kennung `w1`; Regal-Bereich „Sprache“; Klassen 1–4.
- Höchstens 80 Wörter mit Bild aus den Kisten der Stufe 1 (K0–K7); Einstellung „nur Wörter aus Kiste …“ (B3).
- Artikelfarben (T16): der blau · die rot · das grün · Mehrzahl *die* gelb, **jeweils mit Symbol** (● ▲ ■ ◆); Farbe nie einzige Information.
- Stufen (B3): S1 *der/die* (zwei Garagen) · S2 *der/die/das* · S3 + Mehrzahl *die* · S4 *ein/eine* · S5 *kein/keine* · S6 Komposita · S7 Regeln (Profi).
- Diagnose: `ART_GENUS` (mit `data.richtung` „gewählt>richtig“), `ART_FEHLT`, `ART_PL`, `ART_UNBEST`, `KOMP_ERSTES`.
- Hilfen: H1 Wort mit Artikel vorlesen, Garage blinkt sanft. H2 Karte fährt in die richtige Garage, Satz „Das heißt: der Stift.“
- Anweisungen aus Anhang 2 („Zieh das Wort in die Garage.“ …), Lob „Richtig! Das ist der Stift.“; keine Rotfärbung als Fehlersignal, keine Fehlertöne.
- Abnahme: Garagen auch per Tastatur bedienbar · Farbe nie einzige Information · Komposita-Daten aus Wortliste korrekt (Test) · T12 · Datei < 1 MB (Ziel 700 KB).
- Commits enden mit `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; neue Dateien `/* DaZ: neu – … */`, geänderte übernommene `/* DaZ: … */`.

## Review Focus

1. **Kisten-Filter mit wenigen Wörtern** (Lehrkraft wählt „nur K0“: kaum Nomen mit *das*, keine Komposita): Stufen laufen ohne Absturz, fallen auf alle Wörter zurück, wo der Filter zu wenig übrig lässt – Test in Task 2 (`pool` mit Filter `k0`, alle Modi × Stufen erzeugen Aufgaben).
2. **Wörter ohne Genus / nur Mehrzahl** (*die Eltern*, *die Geschwister*): nie in Garagen der Einzahl, nie als ein/eine/kein-Aufgabe – Test in Task 2.
3. **Teile von Komposita ohne Bild** (*der Ranzen*): erscheinen nur als Text mit Artikel, nie als Bildwahl – Test in Task 4.
4. **Nichtleser ohne Gerätestimme** in den 🔇-Formen (Garagen-Spiel, Memory): Wort steht dann mit Bild geschrieben – Test in Task 7 (E2E).
5. **Ausnahmen der Regeln** (*der Junge*, *das Auge*, *der Knochen*, *der Cousin*): werden nie als Regelbeispiel gezeigt – Test in Task 5.

---

## Dateistruktur

```
apps/w1_artikel/
├── manifest.json     # Stufen S1–S7 (profiles), 7 Modi (levels, profiles), Wörter, Einstellungen, Fehlercodes, Kompetenzen
├── app.js            # Wortvorrat/Filter, Leitner, Garagen, Formen garagen · memory · luecke · paare · kein · komposita · regel
├── app.css, texts.json, README.md, tasks.test.js
daten/woerter.json    # + teile bei Komposita, + Teilwörter ohne Bild
tools/woerter_pruefen.js, tests/woerter.test.js   # Komposita-Prüfung
tests/e2e_w1.js
```

---

### Task 1: Komposita in der Wortliste

**Files:** Modify `daten/woerter.json`, `tools/woerter_pruefen.js`, `tests/woerter.test.js`.

**Interfaces:**
- Produces: Feld `teile: [idErst, idLetzt]` an Komposita; `pruefeEintrag` meldet `teile: unbekanntes Wort X`, `teile: Genus ≠ letztes Wort`, `teile: Wort endet nicht auf letztes Wort`.

- [ ] **Step 1:** Failing tests in `tests/woerter.test.js`:
  - `test('Komposita: Teile bekannt, Artikel vom letzten Wort, Wort endet auf das letzte Wort')` – für jeden Eintrag mit `teile`: beide IDs existieren, `genus === W[letzt].genus`, `wort.toLowerCase().endsWith(W[letzt].wort.toLowerCase())`; mindestens 10 Komposita, davon mindestens 8 mit `W[erst].genus !== genus`.
  - `test('Prüfung erkennt Kompositum mit falschem Genus')` – `pruefeEintrag('x', {...W.hausaufgabe, genus:'n'}, BM)` enthält `'teile: Genus ≠ letztes Wort'`.
- [ ] **Step 2:** `node tests/woerter.test.js` → FAIL.
- [ ] **Step 3:** `teile` setzen: hausaufgabe [haus, aufgabe], handschuh [hand, schuh], schulranzen [schule, ranzen], schulhof [schule, hof], stundenplan [stunde, plan], haustier [haus, tier], regenjacke [regen, jacke], strumpfhose [strumpf, hose], arbeitsblatt [arbeit, blatt], federmaeppchen [feder, maeppchen], bleistift [blei, stift]. Fehlende Teilwörter als Nomen ohne Bild (`bild: null`, `kisten: []`, `niveau: 2`) mit Genus, Mehrzahl, Silben: ranzen m, hof m, tier n, stunde f, plan m, regen m, strumpf m, arbeit f, feder f, maeppchen n, blei n. Prüfung in `pruefeEintrag`.
- [ ] **Step 4:** `node tests/woerter.test.js` → PASS; `python3 build.py --all` grün (Gegenleseliste).
- [ ] **Step 5:** Commit `feat(woerter): Komposita mit Teilen`.

### Task 2: Grundgerüst W1 und Garagen-Spiel

**Files:** Create `apps/w1_artikel/{manifest.json, app.js, app.css, texts.json, tasks.test.js}`.

**Interfaces:**
- Consumes: `LA.woerter.get/label/liste/ablenker`, `LA.engine.Leitner`, `LA.DropZones`, `LA.WordCard`, `LA.grammatik.artikel`.
- Produces: `LA.app = { modes, W1 }` mit `W1.pool(lp, level, filterFn?) → ids` (Kisten-Filter `settings.app.kiste`, Fallback auf alle Wörter bei < 4 Treffern), `W1.garagen(level) → ['m','f'] | ['m','f','n'] | ['m','f','n','pl'] | ['ein','eine'] | ['kein','keine']`, `W1.SYM = {m:'●', f:'▲', n:'■', pl:'◆'}`, Aufgabenschlüssel `garagen:<id>[:pl]`.
- Manifest: `levels` 1 „der, die“, 2 „der, die, das“, 3 „+ Mehrzahl“ (alle `profiles` F,S), 4 „ein, eine“, 5 „kein, keine“, 6 „Wörter zusammensetzen“, 7 „Regel-Detektiv“ (`profiles: ['S']`). Modi: `garagen` (Stufen 1–5, 🔇), `memory` (frei, zu zweit, 1–3, 🔇), `luecke` (1–5, nichtleser:false), `paare` (4, S), `kein` (5, S), `komposita` (6, S), `regel` (7, S). Wörter: 80 IDs mit Bild aus K0–K7 (alle Komposita mit Bild, alle Regelwörter auf -chen/-in/-ung, die Ausnahmen Junge, Name, Auge, Knie, Käse, Knochen, Cousin, Bein, sonst nach Häufigkeit und ausgewogen nach Genus) + die Teilwörter ohne Bild. Einstellungen `kiste` ('alle'|'k0'…'k7'), `farben` (true), `symbole` (true), `silben`.

- [ ] **Step 1:** Failing `apps/w1_artikel/tasks.test.js` (Testdaten wie `apps/z0_demo/tasks.test.js`):
  - je Stufe 1–5 × F/S 10 000 Garagen-Aufgaben: Lösung ∈ `W1.garagen(level)`; Stufe 1 nie Neutrum; Stufe 3 Anteil Mehrzahl 25–40 %; Mehrzahl nie bei `nurEinzahl`; Wörter ohne Genus nie in Stufe 1–2, 4, 5.
  - Prüfung: `check(stift,'f')` → `ART_GENUS`, `data.richtung 'f>m'`; Mehrzahlkarte in `m` → `ART_PL`; Stufe 4 `stift,'eine'` → `ART_UNBEST`.
  - Manifest: genau 80 Wörter mit Bild, alle aus K0–K7.
  - Review Focus 1: `settings.app.kiste='k0'` → alle Modi × Stufen erzeugen 200 Aufgaben ohne Fehler.
- [ ] **Step 2:** FAIL. **Step 3:** umsetzen. Garage: Dach + Artikelwort + Symbol, Farbe über Klasse `art-m|f|n|pl`, Einstellung `farben:false` → grau, `symbole:false` → ohne Symbol. H1 spricht `label(id)` und gibt der richtigen Garage `is-blink` (sanftes Pulsieren 2×). H2 `setValue` in die richtige Garage, Text `t('h2', {label})` = „Das heißt: der Stift.“ N1 3 Wörter Beispiel/Runde 5, N2 8 (Shell).
- [ ] **Step 4:** grün; `python3 build.py w1_artikel` baut.
- [ ] **Step 5:** Commit `feat(w1): Grundgerüst und Garagen-Spiel`.

### Task 3: Welcher Artikel fehlt?

**Files:** Modify `apps/w1_artikel/{app.js, texts.json, app.css, tasks.test.js}`.

**Interfaces:** Produces Modus `luecke`; Satz = Artikel-Lücke + Nomen + Prädikat nach Merkmal: `tragbar` „liegt auf dem Tisch.“, `essbar` „ist lecker.“, `kleidung` „ist neu.“, `person` „lacht.“, `koerper` „tut weh.“, `ort` „ist groß.“, sonst „ist hier.“ (Mehrzahl: „liegen auf dem Tisch.“ / „sind lecker.“ / „sind neu.“ / „lachen.“ / „tun weh.“ / „sind groß.“ / „sind hier.“). Stufe 4: „Das ist ___ Ball.“; Stufe 5: Bild durchgestrichen + „Das ist ___ Ball.“ Wahl als Karten: Stufe 1 der/die, 2 der/die/das, 3 + die (Mehrzahlsatz), 4 ein/eine, 5 kein/keine.

- [ ] **Step 1:** Failing tests: Satz beginnt groß mit dem richtigen Artikel nach Einsetzen (`Der Stift liegt auf dem Tisch.`, `Die Stifte liegen auf dem Tisch.`, `Das ist eine Schere.`, `Das ist kein Apfel.`); falscher Artikel → `ART_GENUS`/`ART_PL`/`ART_UNBEST`; Lob „Richtig! Der Stift liegt auf dem Tisch.“
- [ ] **Step 2:** FAIL. **Step 3:** umsetzen (Satz über `LA.grammatik.artikel`, Verb Einzahl/Mehrzahl aus Tabelle). H1: Wort mit Artikel vorlesen + Satzmuster „___ Stift → der Stift“. **Step 4:** grün. **Step 5:** Commit `feat(w1): Welcher Artikel fehlt?`.

### Task 4: N2-Formen: Ein, eine – der, die, das · Kein, keine · Wörter zusammensetzen

**Files:** Modify `apps/w1_artikel/*`.

**Interfaces:**
- `paare` (Stufe 4): zwei Sätze „Das ist ___ Ball. ___ Ball ist neu.“ (Prädikat wie Task 3), zwei Lücken nacheinander, Karten ein/eine/der/die/das; Lösung `[unbest, best]`; Fehler erste Lücke `ART_UNBEST`, zweite `ART_GENUS`.
- `kein` (Stufe 5): Bild mit Durchstreichung (`.kein-x`, Linie + Symbol ✕, nicht rot), „Das ist ___ Apfel.“, Karten ein/eine/kein/keine; jede falsche Karte `ART_UNBEST` mit `data.richtung` „gewählt>richtig“ (Anhang 1 hat keinen eigenen kein-Code).
- `komposita` (Stufe 6): „das Haus + die Aufgabe = ___ Hausaufgabe“, Teile mit Artikel (Bild nur, wenn vorhanden), Garagen der/die/das; Artikel des ersten Teils → `KOMP_ERSTES`, sonst `ART_GENUS`. H1 „Schau auf das letzte Wort: die Aufgabe.“
- [ ] **Step 1:** Failing tests: je Form 10 000 Aufgaben gültig; `komposita` nur Einträge mit `teile`; Teilwörter ohne Bild nie in Bildwahl (Review Focus 3); Prüfcodes wie oben.
- [ ] **Step 2–4:** FAIL → umsetzen → grün. **Step 5:** Commit `feat(w1): ein/eine, kein/keine, Komposita`.

### Task 5: Regel-Detektiv (Profi)

**Files:** Modify `apps/w1_artikel/*`.

**Interfaces:** `W1.REGELN = [{id:'chen', genus:'n', test: e => /chen$/.test(e.wort) && !e.ausnahmeChen}, {id:'in', genus:'f', test: Person auf -in mit genus f}, {id:'ung', genus:'f'}, {id:'e', genus:'f', meist:true}]`; Ausnahmen je Regel: Wörter, die auf die Endung enden, aber anderes Genus haben (aus den Daten ermittelt, z. B. *der Knochen*, *der Cousin*, *das Bein*, *der Junge*, *der Name*, *das Auge*, *das Knie*, *der Käse*). Unterformen im Wechsel: `wort` (Endung farbig markiert → Garage), `regel` („Wörter mit -ung haben …“ → der/die/das), `ausnahme` („der Junge – Regel oder Ausnahme?“ → Knöpfe Regel/Ausnahme).
- [ ] **Step 1:** Failing tests: `wort`-Aufgaben nie mit Ausnahmen (Review Focus 5); `ausnahme`-Aufgaben zu 50 % Ausnahmen; Regel `-in` erfasst *Lehrerin*, nicht *Cousin*, nicht *Bein*; Prüfcode `ART_GENUS`.
- [ ] **Step 2–4.** **Step 5:** Commit `feat(w1): Regel-Detektiv`.

### Task 6: Artikel-Memory, Einstellungen, Lehrkraftbereich

**Files:** Modify `apps/w1_artikel/*`.

**Interfaces:** `memory` frei: 8 Karten (Stufe 1 je 4 der/die; Stufe 2–3 2/3/3 der/die/das, Stufe 3 mit 2 Mehrzahlkarten), Paar = gleicher Artikel (Mehrzahl-*die* ≠ Einzahl-*die*); Antippen spricht Wort mit Artikel; ohne Stimme steht das Wort mit Artikel auf der Karte; zu zweit mit Punkten je Kind; Sterne nach Zügen; `markRound` nicht nötig (kein Lernzyklus). Einstellungen sichtbar in „Einstellungen dieser App“ über `settingsInfo` (kiste, farben, symbole, silben).
- [ ] **Step 1:** Failing tests: `W1.memoryKarten(level, lp, rng)` liefert 8 Karten, jede Karte hat mindestens einen Partner gleichen Artikels; Stufe 3 enthält genau 2 Mehrzahlkarten.
- [ ] **Step 2–4.** **Step 5:** Commit `feat(w1): Artikel-Memory und Einstellungen`.

### Task 7: E2E, Abnahme, README

**Files:** Create `tests/e2e_w1.js`, `apps/w1_artikel/README.md`; Modify `README.md`, `docs/kern_abgleich.md` (Generator).

- [ ] **Step 1:** Failing `tests/e2e_w1.js` (Chromium + `--webkit`, Netz blockiert, Sprachausgabe nachgebildet): je Modus × Stufe eine Runde N1 (Stufen 1–3) und N2 (1–7) mit richtig/falsch/H1/H2 (Garage blinkt, Karte fährt in die Garage, „Das heißt: …“); Garagen per Tastatur (Tab, Enter, Pfeile); Einstellung `farben:false` – Artikel und Symbol bleiben sichtbar; Kisten-Filter K6 → nur Kleidung; Memory zu Ende; Nichtleser ohne Stimme: Garagen-Spiel und Memory lösbar (Review Focus 4); Info-Seite; Layout in 4 Formaten (`--shots`); Datei < 1 MB.
- [ ] **Step 2:** `./test.sh w1_artikel` → FAIL. **Step 3:** Korrekturen aus den Bildschirmfotos. **Step 4:** `./test.sh w1_artikel --shots --webkit`, `./test.sh k2_schulsachen --webkit`, `./test.sh z0_demo --webkit`, `node tests/e2e_{learningview,baukasten,regal,komponenten}.js --webkit`, `python3 build.py --all --scorm` → grün; Abnahme (B3 W1 + T12) im README abhaken.
- [ ] **Step 5:** Commit `feat: Artikel-Werkstatt W1`.

## Reihenfolge

Task 1 → 7, kein Freigabe-Halt (alle Bilder aus K0–K7 freigegeben; Teilwörter ohne Bild).
