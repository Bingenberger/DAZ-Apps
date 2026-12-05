# Auftrag 1 – Themenkiste K2 Schulsachen mit gemeinsamer Kisten-Logik `apps/_kiste/` · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k2_schulsachen.html` – die erste Themenkiste mit allen 17 Übungs- und Spielformen aus B1, gebaut aus einer gemeinsamen App-Logik `apps/_kiste/` und der Inhaltsdatei `daten/kisten/k2.json`, sodass jede weitere Kiste nur noch Wortliste, Inhaltsdatei und Manifest braucht.

**Architecture:** `build.py` erkennt Kisten am Manifest-Feld `"logik": "_kiste"`: Es verschmilzt `apps/_kiste/manifest.base.json` (Übungen, Fehlercodes, Kompetenzen, Einstellungen) mit dem kurzen Kisten-Manifest, berechnet die Stufen aus den Wortpaketen der Inhaltsdatei, bettet `apps/_kiste/{app.js,app.css,texts.json}`, den Inhalt (`LA_DATA.kiste`), die Wörter und genau deren Bilder ein. Die Kisten-Logik besteht aus einem Wortvorrat-/Leitner-Teil (verallgemeinert aus `z0_demo`), einem Satz-Teil (Satzvorlagen über `core/grammatik.js`) und Übungsformen, die alle über `task.kind` verteilt werden – so kann eine Wiederholung am Rundenende in einer anderen Übungsform kommen (T6). Neu im Kern: Satzvorlagen (`LA.grammatik.satz`), Komponenten `scene` und `reader`, Phasen-Freischaltung nach Lernzyklus, Wortliste je Kind im Lehrkraftbereich, Protokollfelder `w`/`wh`.

**Tech Stack:** wie Auftrag 0 (Vanilla JS, Python-Build, Node-Tests, Playwright Chromium + WebKit über `tests/env.local.sh`).

**Spec:** `DAZ-LERNAPPS.md` – B1 (Kisten-Logik), B2 (K2), D3 (Didaktik), T2–T13, Anhang 1 und 2. Stand des Kerns: Auftrag 0 (`main` @ 4654d4b), Muster-App `apps/z0_demo`.

## Global Constraints

- Alle Global Constraints aus `docs/superpowers/plans/2026-12-05-auftrag-0-kern-wortliste.md` gelten weiter (eine Datei, offline, kein Netz, < 700 KB Ziel / 1 MB Obergrenze, nur freigegebene BildWort-Bilder, N1 = `F` lila, N2 = `S` grau, Runde 5/8, Artikelfarben + Symbole, orange statt rot, Ziehen nie einzige Bedienung, Anhang-2-Formulierungen, Kopfzeilen `übernommen aus`/`DaZ:`, Co-Authored-By-Zeile).
- Kiste: Wortpakete N1 zu 6, N2 zu 8 (Rest kleiner als eine Runde → zum vorigen Paket, wie z0), letzte Stufe „Alle Wörter“; N1 nur `niveau: 1`, N2 Niveau 1 und 2.
- Lernzyklus: Phase 1 Entdecken → 2 Erkennen → 3 Erinnern → 4 Anwenden, `vernetzen` danach; Phasen werden **je Stufe in dieser Reihenfolge freigeschaltet**, Lehrkraft-Einstellung `phasenFrei` gibt alles frei.
- Sätze nur aus Satzvorlagen + Wortliste über `LA.grammatik.satz` (T3.2), nie durch Verkettung in der App; Vorlagen tragen Bedingungen über `merkmale` (z. B. `tragbar` für „in den Ranzen legen“).
- Lesetexte: N1 3–6 Sätze, N2 40–120 Wörter, nur Wörter aus K2, K0/K1 und Funktionswörtern; alles andere in der Inhaltsdatei als `neu` mit Wort-Hilfe. Namen aus der Liste in B2.
- Protokoll: `w` (Wort-ID) bei Wortübungen, `wh` (Zahl der Wort-Hilfen) bei Texten; Wort-Hilfe zählt nicht als Hilfe.
- Abgewählte Wörter/Wortgruppen (Lehrkraft) erscheinen nirgends – weder als Lösung noch als Ablenker noch im Text-Bildvorrat.
- Partnerspiele 👥 und Wort-Blitz ⏱ wie Mathe: `partner: true`, `timed: true` (N1 aus).

## Review Focus

1. **Kleine Wortmenge nach Abwahl** (Lehrkraft wählt so viele Wörter ab, dass ein Paket weniger Wörter als eine Runde hat oder „Hör genau“ N2 keine 5 Ablenker findet): Runde läuft trotzdem ohne Absturz und ohne doppelte Lösung (kleinere Runde bzw. weniger Bilder) – Test in Task 4.
2. **Lernzyklus-Sperre und Vorgabe/Link** (`?modus=lueckensatz` aus dem Kursbaukasten oder LearningView auf eine noch gesperrte Phase): Vorgabe der Lehrkraft gewinnt, Übung startet – Test in Task 5.
3. **Wiederholung in anderer Übungsform, die im Nichtleser-Modus nicht erlaubt ist** (Hilfe in „Hör genau“ → Wiederholung als „Lies und zeig“ bei Nichtleser): Wiederholungsform wird nur aus den für das Kind sichtbaren Formen gewählt – Test in Task 6.
4. **Ohne Gerätestimme** bei Hör-Übungen (Hör-Memory, Ich sage – du zeigst, Hör genau Mehrzahl): Übung bleibt lösbar (Schrift statt Ton) oder ist ausgeblendet – Test in Task 10.
5. **Alter Speicherstand aus z0_demo/K2 ohne `leitner`/`phasen`** (oder mit Wort-IDs, die es nicht mehr gibt): wird beim Laden ergänzt bzw. ignoriert, nicht abgebrochen – Test in Task 4.

---

## Dateistruktur (Ergebnis von Auftrag 1)

```
apps/_kiste/            manifest.base.json app.js app.css texts.json tasks.test.js README.md   (Task 3–9)
apps/k2_schulsachen/    manifest.json                                                          (Task 10)
daten/kisten/k2.json    Pakete, Satzvorlagen, Aussagen, Lückensätze, Satzbau, Texte, Szene, Was-passt-nicht   (Task 2)
core/grammatik.js       + satz(vorlage, belegung)                                             (Task 2)
core/components/        scene.{js,css} reader.{js,css}                                        (Task 7)
core/engine.js shell.js teacher.js log.js   Phasen, w/wh, Wortliste je Kind, Wiederholungsform (Task 5, 6, 9)
build.py                Kisten-Build, Textliste/Vorlese-Liste                                 (Task 1, 10)
tools/kiste_pruefen.js  Prüfung der Inhaltsdatei (Build + Test)                               (Task 2)
tests/kisten.test.js tests/kiste_build_test.py tests/e2e_k2.js                              (Task 1, 2, 10)
```

---

### Task 1: Kisten-Build (`logik`, `inhalt`, Stufen aus Paketen)

**Files:** Modify `build.py`; Create `tests/kiste_build_test.py`, `tests/fixtures/kiste/{_kiste/…, kx/manifest.json, kx.json}`.

**Interfaces:**
- Kisten-Manifest: `{"id":"k2","file":"k2_schulsachen.html","logik":"_kiste","inhalt":"kisten/k2.json","title":"Schulsachen","subtitle":"…","regal":"themen","klassen":[1,2,3,4],"index":true,"bereich":"…"}`.
- `build.py`: `kisten_manifest(manifest) -> dict` – verschmilzt `apps/<logik>/manifest.base.json` (Basis) mit dem Kisten-Manifest (Kiste gewinnt bei Einzelfeldern), setzt `woerter: {"kisten":[id]}` und `levels` aus `LA`-gleicher Paketbildung (`paket_stufen(inhalt) -> [{"id":1,"title":"Wörter 1"},…,{"id":n+1,"title":"Alle Wörter"}]`; Zahl der Pakete = max(N1, N2)).
- Eingebettet: Code/CSS/Texte aus `apps/<logik>/`, `LA_DATA.kiste` = Inhaltsdatei, Wörter = alle Wörter der Kiste **plus** alle Wort-IDs, die die Inhaltsdatei nennt (Texte, Was passt nicht, Szene), Bilder genau dazu.

- [ ] **Step 1:** Failing tests in `tests/kiste_build_test.py` (unittest, temporäre Projektkopie wie `bildwort_test.py`): (a) Fixture-Kiste `kx` baut, `LA_DATA.manifest.modes` kommt aus der Basis, `LA_DATA.kiste.id == "kx"`; (b) `levels` = Pakete + „Alle Wörter“; (c) ein Wort, das nur ein Lesetext nennt, ist samt Bild eingebettet; (d) fehlende Inhaltsdatei → Abbruch mit Meldung `Inhalt fehlt: kisten/kx.json`; (e) `--all` baut Kisten mit.
- [ ] **Step 2:** `python3 tests/kiste_build_test.py` → FAIL.
- [ ] **Step 3:** Umsetzen in `build.py` (Funktionen `kisten_manifest`, `paket_stufen`, `inhalt_woerter`); Regal und Baukasten lesen das verschmolzene Manifest.
- [ ] **Step 4:** Tests grün, `./test.sh z0_demo` grün.
- [ ] **Step 5:** Commit `feat(build): Themenkisten aus gemeinsamer Logik und Inhaltsdatei`.

### Task 2: Satzvorlagen und Inhaltsdatei K2

**Files:** Modify `core/grammatik.js`, `tests/grammatik.test.js`; Create `daten/kisten/k2.json`, `tools/kiste_pruefen.js`, `tests/kisten.test.js`; Modify `daten/woerter.json` (fehlende Wörter für Texte/Szene, nur mit vorhandenen freigegebenen Bildern oder `bild: null`).

**Interfaces:**
- `LA.grammatik.satz(vorlage, belegung, woerter) -> { text, karten:[{text, rolle}], typ }`. Vorlage: `{ id, typ:'aussage'|'jn'|'w', teile:[{rolle, text}|{rolle, slot, kasus, art, zahl?, person?}], slots:{ name:{wortart, merkmale?:[…], ohne?:[…]} } }`; `text` mit großem Anfangsbuchstaben und Satzzeichen; ein Teil ist genau eine Satzstreifen-Karte (Satzglied). `LA.grammatik.belegungen(vorlage, ids, woerter) -> [belegung]` liefert alle zulässigen Belegungen (Bedingungen über `merkmale`).
- `daten/kisten/k2.json`:
  - `pakete: { N1:[[ids…]…], N2:[[…]…] }` – ausdrücklich, nach Häufigkeit (Kern-Nomen zuerst), Prüfung: jedes Nomen mit Bild der Kiste genau einmal je Niveau.
  - `vorlagen:[…]` mindestens: `das_ist` (*Das ist {n:nom,unbest}.*), `ich_brauche` (*Ich brauche {n:akk,unbest}.*), `ich_habe`, `wo_ist` (*Wo ist {n:nom,best}?*), `liegt_auf` (*{n:nom,best} liegt auf dem Tisch.*), `kann_ich` (*Kann ich bitte {n:akk,best} haben?*, N2), `liegt_im` (*{n:nom,best} liegt im Mäppchen.*, N2, Bedingung `tragbar`), `zwei` (*Zwei {n:nom,pl} liegen auf dem Heft.*, N2).
  - `aussagen` für „Stimmt das?“ = Vorlagen-IDs mit Bildbezug (Bild zeigt das Ding / ein anderes / Einzahl vs. Mehrzahl).
  - `luecken` = Vorlagen-IDs; Lücke ist immer die Nominalgruppe.
  - `satzbau` = Vorlagen-IDs je Niveau (N1 3 Karten, N2 4–6, auch Fragen).
  - `texte: { N1:[{id,titel,saetze:[…],fragen:[{frage, art:'bild'|'auswahl'|'rf'|'reihe', antworten, richtig, stelle:[satzIndex]}], neu:{wort:id}}], N2:[…] }` – N1 „Was ist im Ranzen?“, N2 „Ein Morgen in der Klasse“, je Niveau zwei Texte (zweiter Text: N1 „Mira sucht den Kleber“, N2 „Die neue Schülerin“).
  - `szene: { orte:[{id:'tisch'|'regal'|'ranzen'|'maeppchen'|'box', bild, x, y, w, h, praep:'auf'|'in'}], dinge:[ids] }` und `anweisungen` (Vorlagen *Leg {n:akk,best} {ort}.* / *Mal {n:akk,best} blau.*, N2).
  - `passtNicht:[{woerter:[4 ids], aus:id, grund:'kein_schulsache'|'anderer_artikel'}]` (Ablenker aus K5/K6/K7).
  - `gruppen: {}` (K2 hat keine abwählbaren Gruppen; Schema vorhanden).
- `tools/kiste_pruefen.js`: `pruefeKiste(kiste, woerter) -> [Fehlermeldung]`, genutzt von `build.py` (Abbruch) und Test.

- [ ] **Step 1:** Failing tests: `tests/grammatik.test.js` + `satz()` – je Vorlage der K2 1 000 Belegungen gegen eine **unabhängige Referenz** (eigene Tabellen im Test für Artikel Nom/Akk und Mehrzahl, Verb 3sg/3pl) auf Artikel, Endung, Verbform, großen Anfang, Satzzeichen; Bedingungen: `liegt_im` nie mit `tisch/stuhl/tafel/regal`. `tests/kisten.test.js`: `pruefeKiste(k2)` leer; Lesetext-Test (Satzzahl N1 3–6, Wortzahl N2 40–120, jede Frage hat `stelle` und die Antwort steht dort, unbekannte Wörter nur mit `neu`); Pakete vollständig; Namen aus der Liste.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3:** `satz`, `belegungen`, `k2.json`, `kiste_pruefen.js` umsetzen; Texte selbst schreiben.
- [ ] **Step 4:** grün; `node tests/woerter.test.js` grün.
- [ ] **Step 5:** Commit `feat(inhalt): Satzvorlagen und Inhaltsdatei K2`.

### Task 3: Grundgerüst `apps/_kiste/` – Wortvorrat, Pakete, Leitner, Verteilung nach `kind`

**Files:** Create `apps/_kiste/{manifest.base.json, app.js, app.css, texts.json, tasks.test.js}`.

**Interfaces:**
- `manifest.base.json` Übungen (id · Titel · phase · rp · nichtleser · profiles · Besonderes):
  `entdecken` Bildkarten entdecken · 1 · R · true · F,S · `free:true` · `hoeren` Hör genau · 2 · R · true · `memory` Hör-Memory · 2 · R · true · `free:true, partner:true` · `zeigen` Ich sage – du zeigst · 2 · R/P · true · `free:true, partner:true` · `lesen` Lies und zeig · 2 · R · false · `wasistdas` Was ist das? · 3 · P · true · `artikel` Der, die oder das? · 3 · P · true · `einsviele` Eins oder viele? · 2 · R/P · true · `silben` Silben und Laute · 3 · P · true · F; S nur mit `unlock:"silbenN2"` · `merkwort` Merkwort · 3 · P · false · `stimmt` Stimmt das? · 2 · R · false · `liesmach` Lies und mach · 4 · R · false · S; F mit `unlock:"liesmachN1"` · `luecke` Lückensatz · 4 · P · false · `saetze` Sätze bauen · 4 · P · false · `text` Kleiner Text · 4 · R · false · `passtnicht` Was passt nicht? · vernetzen · R · false · S; F mit `unlock:"passtnichtN1"` · `blitz` Wort-Blitz · 3 · R · false · S · `timed:true`.
  Kompetenzen (Lehrplanbereich): `wortschatz` (Sprechen und Zuhören: hoeren, zeigen, wasistdas, einsviele, blitz) · `artikel` (Sprache untersuchen: artikel, einsviele) · `lesen` (Lesen: lesen, stimmt, liesmach, text) · `schreiben` (Schreiben: silben, merkwort) · `saetze` (Sprache untersuchen: luecke, saetze) · `vernetzen` (passtnicht); `weiter` auf W1, W2, W5, W8, W9.
  Einstellungen: `silben` (Bögen/Farben/aus), `tastatur` (anlaut/abc), `gross` (aus/an), `phasenFrei`, `silbenN2`, `liesmachN1`, `passtnichtN1`, `woerterAus` (Liste), `gruppenAus` (Liste).
- `app.js` exportiert `LA.app = { kiste: K, modes:{…} }` mit `K.pool(lp, {bild, nurBuchstaben})`, `K.pakete(lp)`, `K.stufe(level, lp)`, `K.reihenfolge(ids, L, rng)`, `K.naechstes(kind, level, lp, rng)`, `K.ablenker(id, n, rng, lp)` (aus `LA.woerter.ablenker`, ohne `verwechselbar`, ohne abgewählte Wörter), `K.erlaubt(id)`; alle Modi teilen `render/input/check/applyHint` über `FORMEN[task.kind]`.

- [ ] **Step 1:** Failing `apps/_kiste/tasks.test.js` (lädt K2 wie `z0_demo/tasks.test.js`): Pakete = `kiste.pakete`; abgewählte Wörter (`woerterAus`) fehlen überall; Leitner-Gewichtung 60/40 ab 6 Karten; mit nur 3 erlaubten Wörtern in einem Paket läuft eine N2-Runde (Rundengröße = min(8, Wörter)) ohne doppelte Lösung; alter Speicherstand ohne `leitner` und mit unbekannter Wort-ID → kein Fehler.
- [ ] **Step 2:** FAIL. **Step 3:** Grundgerüst; `z0_demo` bleibt unverändert. **Step 4:** grün.
- [ ] **Step 5:** Commit `feat(kiste): Grundgerüst der Kisten-Logik`.

### Task 4: Wortübungen – Hör genau, Lies und zeig, Was ist das?, Der/die/das, Eins oder viele?, Merkwort, Silben und Laute, Wort-Blitz

**Files:** Modify `apps/_kiste/{app.js, app.css, texts.json, tasks.test.js}`.

**Interfaces (je `kind`: Lösung · Fehlercode · H1 · H2):**
- `hoeren` wie z0; N2 zusätzlich Mehrzahl-Aufgaben (*die Stifte* → Dreifach-Bild vs. Einzelbild), Anteil 30 %.
- `lesen`: Wort mit Artikel geschrieben (N1 Silbenbögen) → Bild aus 3/6 · `WORT_VERWECHSELT` · 2 Bilder + Silben vorlesen · Lösung.
- `wasistdas` (Abdeck-Prinzip): Bild → N1 drei Wortkarten mit Artikel, N2 Tastatur (`schreibcheck`; nur das Nomen, Artikel als Knopf der/die/das davor) · `WORT_VERWECHSELT` / `ART_GENUS` / `RS_*` · N1 2 Karten, N2 Anlaut + Silbenzahl · Lösung. Nichtleser-Variante: Bild → „Sag das Wort.“ → Aufdecken → ☺ / nochmal (Selbsteinschätzung, `obs:['SELBST']`, zählt nicht als Fehler).
- `artikel` wie z0; N2 zusätzlich Aufgaben `ein/eine` (zwei Garagen *ein*/*eine*, `ART_UNBEST`), Anteil 30 %.
- `einsviele`: N1 Wort hören/lesen (*die Stifte*) → Einzel- oder Dreifach-Bild · `ART_PL` bzw. `WORT_VERWECHSELT`; N2 Mehrzahl bilden: Auswahl aus 3 Formen (richtige + zwei aus `PL_*`-Fehlermustern: falsche Endung, fehlender Umlaut, -s), auf Stufe „Alle Wörter“ Tastatur · Code aus Fehlermuster.
- `merkwort` wie z0 (Tastatur nach Einstellung `tastatur`, `gross`).
- `silben`: drei Unterformen im Wechsel – Silbenzahl tippen (1–4), Anlaut hören → Buchstabe aus 3, Wort aus Silbenkarten legen (`sentencestrip`-ähnlich mit `dropzones`) · `RS_LAUT_FEHLT` / `WORT_VERWECHSELT`.
- `blitz`: Bild 1 s, dann Wort aus 4 (N2, `timed`) · `WORT_VERWECHSELT`.
- Alle: Protokollfeld `w = task.data.id`; Lob „Richtig! Das ist {label}.“.

- [ ] **Step 1:** Failing tests (je Modus × Stufe × Lernweg 10 000 Aufgaben): Lösung im Paket; Ablenker gleiche Wortart, ohne Bild-Doppel, ohne `verwechselbar`; Mehrzahl-Aufgaben nur Nomen mit Mehrzahl; Prüffunktionen: `einsviele N2 'Stifte'` ok, `'Stiften'` → `PL_ENDUNG`, `artikel unbest 'stift','eine'` → `ART_UNBEST`, `wasistdas N2 'schere','schere'` → `RS_GROSS`; Nichtleser-Selbsteinschätzung erzeugt keinen Fehler.
- [ ] **Step 2:** FAIL. **Step 3:** umsetzen (Code aus `z0_demo` übernehmen und auf `FORMEN` verteilen). **Step 4:** grün.
- [ ] **Step 5:** Commit `feat(kiste): Wortübungen`.

### Task 5: Lernzyklus-Freischaltung im Kern

**Files:** Modify `core/engine.js`, `core/shell.js`, `core/core.css`, `tests/core.test.js`, `core/texts.json`.

**Interfaces:** `LA.engine.phaseOpen(manifest, pdata, modeId, level, settings) -> boolean` – nur wenn `manifest.lernzyklus === true`: Phase 1 und `free`-Übungen immer offen; Phase p > 1 offen, wenn auf dieser Stufe in einer Übung der Phase p − 1 (bzw. für `vernetzen` Phase 4) mindestens eine Runde abgeschlossen ist (`pdata.rounds` je Modus/Stufe aus dem Protokoll) **oder** Phase 1 auf dieser Stufe geöffnet wurde (für Phase 2: `pdata.entdeckt[level]`); `settings.app.phasenFrei` → immer offen. Shell: gesperrte Kacheln grau mit Schloss und Text „Erst: <Titel der vorigen Phase>“; Vorgabe/Link (`lock`, `modus`, Preset `modi`) hebt die Sperre auf.

- [ ] **Step 1:** Failing tests in `core.test.js`: Phasenfolge 1→2→3→4→vernetzen je Stufe; `phasenFrei`; Manifest ohne `lernzyklus` unverändert (Mathe-Verhalten); Preset mit gesperrtem Modus startet.
- [ ] **Step 2:** FAIL. **Step 3:** umsetzen. **Step 4:** alle Kern- und z0-Tests grün.
- [ ] **Step 5:** Commit `feat(kern): Lernzyklus-Freischaltung der Übungen`.

### Task 6: Wiederholung in anderer Übungsform, Protokoll `w`/`wh`

**Files:** Modify `core/engine.js`, `core/shell.js`, `apps/_kiste/app.js`, `tests/core.test.js`, `apps/_kiste/tasks.test.js`.

**Interfaces:** Engine übernimmt `task.w` als `entry.w` und `task.wh` (vom Modus hochgezählt) als `entry.wh`. Kisten-`variant(task, rng, lp)` liefert eine Aufgabe zum **selben Wort** in einer anderen Form aus `ALT[kind]` (z. B. hoeren → lesen | wasistdas, artikel → einsviele | wasistdas, merkwort → wasistdas), nur aus den für das Kind sichtbaren Übungen (`LA.engine.modesFor` + Nichtleser-Filter + Phase); sonst dieselbe Form. Shell rendert nach `task.kind`, nicht nach Modus (bei Kisten bereits über `FORMEN`).

- [ ] **Step 1:** Failing tests: Wort mit Hilfe 2 in `hoeren` kommt am Rundenende als `lesen` oder `wasistdas` wieder; bei Nichtleser nur `wasistdas`; `entry.w` gesetzt; Mathe-Modi ohne `w` unverändert.
- [ ] **Step 2:** FAIL. **Step 3:** umsetzen. **Step 4:** grün.
- [ ] **Step 5:** Commit `feat(kiste): Wiederholung in anderer Übungsform, Wort im Protokoll`.

### Task 7: Komponenten `scene` und `reader`

**Files:** Create `core/components/{scene,reader}.{js,css}`; Modify `tests/lib/komponenten.html`, `tests/e2e_komponenten.js`.

**Interfaces:**
- `new LA.Scene(host, { orte:[{id,bild,x,y,w,h,label}], dinge:[{id,bild,label}], onChange })` – Szene im Seitenverhältnis 4:3 mit Andockplätzen; nutzt `LA.DropZones` (Ziehen, Antippen → Ort antippen, Tastatur); `getValue() -> {ding: ort|null}`, `setValue`, `faerben(id, farbe)` für „Mal … blau“, `highlight(id)`, `lock`, `destroy`.
- `new LA.Reader(host, { saetze:[…], neu:{wort:id}, silben, onWortHilfe(id), onSatz(i) })` – Text satzweise, Vorlesen ganz / Satz für Satz mit Hervorhebung, unbekannte Wörter antippbar → kleine Wortkarte (Bild + Artikel) und `onWortHilfe`; `markStelle([i])`, `destroy`. Schrift 24 px (N1 28 px), Zeilenabstand 1,6, linksbündig.

- [ ] **Step 1:** Failing E2E-Abschnitte in `e2e_komponenten.js` (Chromium + WebKit): Ding per Ziehen, per Antippen und per Tastatur auf einen Ort; Wort-Hilfe öffnet Karte und ruft `onWortHilfe`; Satz-Vorlesen hebt den Satz hervor (nachgebildete Sprachausgabe).
- [ ] **Step 2:** FAIL. **Step 3:** umsetzen. **Step 4:** grün in beiden Browsern.
- [ ] **Step 5:** Commit `feat(komponenten): Szene und Leseansicht`.

### Task 8: Satz- und Textübungen – Stimmt das?, Lückensatz, Sätze bauen, Lies und mach, Kleiner Text, Was passt nicht?

**Files:** Modify `apps/_kiste/{app.js, app.css, texts.json, tasks.test.js}`.

**Interfaces:**
- `stimmt`: Bild (bzw. Dreifach-Bild) + Satz aus `aussagen` → ja/nein, 50 % stimmt · Fehler `LV_LOKAL` · H1 Satz vorlesen, Schlüsselwort hervorheben · H2 Lösung + richtiger Satz.
- `luecke`: Satz mit Lücke an der Nominalgruppe → N1 Bild-/Wortkarten (3), N2 Tastatur für „Artikel + Nomen“ (Artikel als Knopf, Nomen getippt) · `WORT_VERWECHSELT` / `ART_GENUS` / `KASUS_AKK` (Nominativ statt Akkusativ) / `RS_*` · H1 Satzmuster sichtbar · H2 Lösung.
- `saetze`: `LA.SentenceStrip` mit Karten aus `satz()`; N1 3 Karten, N2 4–6 und Fragen; Prüfung `LA.grammatik.pruefeStellung` · `V2_FEHLT` u. a. · H1 Verbplatz hervorheben · H2 Lösung legen.
- `liesmach`: Anweisung lesen → in der Szene ausführen; Prüfung des Ergebnisses (Ding am richtigen Ort / gefärbt) · `PRAEP_FALSCH` / `WORT_VERWECHSELT` · H1 Anweisung vorlesen, Ort hervorheben · H2 Lösung zeigen.
- `text`: `LA.Reader` mit Kistentext; Fragen nacheinander als Aufgaben derselben Runde (Runde = Fragen eines Textes); N1 Bildantworten, N2 Auswahl/richtig-falsch/Reihenfolge · `LV_LOKAL` / `LV_GLOBAL` / `LV_REIHE` / `LV_SCHLUSS` · H1 Antwortstelle markieren · H2 Lösung; `wh` zählt Wort-Hilfen.
- `passtnicht`: 4 Wörter (Bild + Wort), eines antippen, dann Begründung aus 2 wählen (*Das ist keine Schulsache.* / *Das hat einen anderen Artikel.*) · `WORTFELD_FREMD` · H1 die Gruppe benennen · H2 Lösung.

- [ ] **Step 1:** Failing tests (10 000 Aufgaben je Modus × Stufe × Lernweg; bei `text` je Text alle Fragen): jeder angezeigte Satz kommt aus `satz()` (Test vergleicht mit Neuberechnung), „Stimmt das?“ ist ausgewogen (45–55 %), Lückensatz-Prüfung `'den Spitzer'` ok, `'der Spitzer'` in Akkusativ-Vorlage → `KASUS_AKK`, `saetze` Lösung jeder Aufgabe besteht `pruefeStellung`, `liesmach` jede Anweisung ausführbar (Ding tragbar, Ort vorhanden), `passtnicht` Lösung ist eindeutig.
- [ ] **Step 2:** FAIL. **Step 3:** umsetzen. **Step 4:** grün.
- [ ] **Step 5:** Commit `feat(kiste): Satz- und Textübungen`.

### Task 9: Freie Formen und Lehrkraftbereich – Bildkarten entdecken, Hör-Memory, Ich sage – du zeigst, Wortliste je Kind, Abwahl

**Files:** Modify `apps/_kiste/{app.js, app.css, texts.json}`, `core/teacher.js`, `core/log.js`, `tests/core.test.js`.

**Interfaces:**
- `entdecken` (free): Wortkarten des Pakets blättern, antippen → Wort mit Artikel, umdrehen → Mehrzahl, 🐢; mit Einstellung `aufnahme` Nachsprechen über `LA.recorder`; setzt `pdata.entdeckt[level] = true`.
- `memory` (free, 👥 optional): 4 (N1) / 6 (N2) / 8 (Stufe „Alle“) Paare; N1 Bild–Bild mit Ton beim Aufdecken, N2 Bild–Wort; ohne Stimme: Bild–Bild mit Wort unter dem Bild. Ende: Sterne nach Zügen; Protokoll je gefundenem Paar `{w, ok}` als Beobachtung (keine Einstufung).
- `zeigen` (free, 👥): Kind A sieht verdeckt ein Bild (Abdecktuch „Nur Kind A schaut.“), Knopf „Fertig gesagt“, Kind B tippt aus 4/6; Ergebnis zählt für beide Kinder als Runde, Wechsel nach jeder Aufgabe; ohne Stimme ebenso (Sprechen ist Kindersache).
- `LA.log.wortStats(pdata) -> [{w, erkannt, abgerufen, geschrieben}]` (rezeptiv = Formen hoeren/lesen/einsviele N1/stimmt/blitz; abgerufen = wasistdas/artikel/einsviele N2/luecke; geschrieben = merkwort/wasistdas N2; je „sicher“, wenn die letzten 2 Versuche ohne Hilfe richtig).
- Lehrkraftbereich (Tab „Auswertung“, nur wenn `manifest.lernzyklus`): Tabelle „Wörter“ (Wort mit Artikel · erkennt · ruft ab · schreibt: ✓ / ~ / leer); Tab „Einstellungen“: Wörter abwählen (Liste mit Kontrollkästchen), Wortgruppen abwählen (wenn die Kiste `gruppen` hat); CSV-Export um Spalte „Wörter sicher (erkennen/abrufen/schreiben)“ als Zähler erweitert.

- [ ] **Step 1:** Failing tests: `wortStats` aus einem Protokoll mit `w`; CSV-Zähler; abgewählte Wörter stehen in `settings.app.woerterAus` und fehlen danach in `K.pool`.
- [ ] **Step 2:** FAIL. **Step 3:** umsetzen. **Step 4:** grün.
- [ ] **Step 5:** Commit `feat(kiste): freie Formen, Wortliste je Kind, Wörter abwählen`.

### Task 10: K2 bauen, Textlisten, E2E und Abnahme

**Files:** Create `apps/k2_schulsachen/manifest.json`, `apps/_kiste/README.md`, `tests/e2e_k2.js`; Modify `build.py` (Text- und Vorlese-Liste), `test.sh` (Kisten-Tests), `README.md`, `docs/kern_abgleich.md` (Generator), `tests/e2e_learningview.js`/`tests/e2e_baukasten.js` nur falls nötig.

**Interfaces:** Build schreibt `dist/texte/k2_textliste.txt` (alle Sätze aller Vorlagen und Belegungen, Lesetexte, Fragen – Stichprobe ≥ 200 Sätze, alle Texte vollständig) und `dist/texte/k2_vorlesen.txt` (jedes Wort mit Artikel, Mehrzahl, jeder Satz). `./test.sh k2_schulsachen` führt zusätzlich `node apps/_kiste/tasks.test.js`, `node tests/kisten.test.js`, `python3 tests/kiste_build_test.py` aus (Kisten haben keine eigene `tasks.test.js`: test.sh nimmt `apps/_kiste/tasks.test.js`, wenn das Manifest `logik` hat).

- [ ] **Step 1:** Failing `tests/e2e_k2.js` (Chromium + `--webkit`, Netz blockiert, nachgebildete Sprachausgabe): Phasen-Sperre und -Freigabe auf Stufe 1 (entdecken → hoeren → wasistdas → luecke); je Übung eine Runde (richtig / falsch / H1 / H2) für alle Rundenübungen N1 und N2; Wiederholung am Rundenende in anderer Form; Memory zu Ende spielen; Ich sage – du zeigst eine Runde; Lies und mach per Antippen; Kleiner Text mit Wort-Hilfe (`wh` im Protokoll); Nichtleser N1 ohne Stimme: nur 🔇-Übungen sichtbar und lösbar; Lehrkraft: Wortliste des Kindes, Wort abwählen → erscheint nicht mehr; Export/Import; Info-Seite; Bildschirmfotos in 4 Formaten ohne Überlappung; `dist/k2_schulsachen.html` < 1 MB (Ziel 700 KB).
- [ ] **Step 2:** `./test.sh k2_schulsachen` → FAIL.
- [ ] **Step 3:** Manifest, Text-/Vorlese-Liste, Korrekturen aus den Bildschirmfotos.
- [ ] **Step 4:** `./test.sh k2_schulsachen --shots --webkit`, `./test.sh z0_demo --webkit`, `node tests/e2e_learningview.js --webkit`, `node tests/e2e_baukasten.js --webkit`, `node tests/e2e_regal.js --webkit`, `node tests/e2e_komponenten.js --webkit`, `python3 build.py --all --scorm` → grün; Bildschirmfotos ansehen und nachbessern; Abnahme B1 + T12 im README der Kiste abhaken.
- [ ] **Step 5:** Commit `feat: Themenkiste K2 Schulsachen`.

---

## Reihenfolge

Task 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8 → 9 → 10. Kein Freigabe-Halt: alle K2-Wörter und -Bilder sind seit 2026-12-05 freigegeben; braucht ein Lesetext ein Wort ohne freigegebenes Bild, bekommt es `bild: null` (Wort-Hilfe dann nur mit Artikel und Vorlesen).
