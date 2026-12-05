# Auftrag 3 – Themenkiste K0 Arbeitsanweisungen Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `dist/k0_arbeitsanweisungen.html` – Arbeitsanweisungen verstehen (*Lies. Kreuze an. Unterstreiche das Wort.*) mit der gemeinsamen Kisten-Logik, dazu die neue Übung „Mini-Aufgaben“ (Anweisung lesen/hören und auf einem Mini-Arbeitsblatt ausführen).

**Architecture:** K0 ist die erste Kiste, deren Kernwortschatz Verben sind. Die Kisten-Logik (`apps/_kiste/`) wird dafür verallgemeinert: Wortpakete dürfen Verben mit Bild enthalten (`kiste.wortarten`), Satzvorlagen bekommen Verb-Slots (3. Person oder Imperativ, trennbares Präfix als rechte Satzklammer), Lückensatz kann ein Verb erfragen. Kisten-Manifeste können Übungen weglassen (`ohneModes`) oder hinzufügen (`zusatzModes`). Die Übung „Mini-Aufgaben“ (`blatt`) lebt in `apps/_kiste/` und ist nur in Kisten mit `blatt`-Inhalt aktiv.

**Tech Stack:** Vanilla JS, `build.py`, Node-Tests, Playwright E2E (Chromium + WebKit).

**Spec:** `DAZ-LERNAPPS.md` – B1 (Kisten-Logik, Abnahme), B2 Zeile K0, D3.2, D3.4, T12, T13, T15 „Neue Themenkiste“, Anhang 1/2. Kern: `main` @ 3cd7af0.

## Global Constraints

- Datei `k0_arbeitsanweisungen.html`, Kennung `k0`, Regal „themen“, Klassen 1–4.
- Wortschatz N1: lesen, schreiben, malen, schneiden, kleben, zeigen, hören, ankreuzen, einkreisen (+ sprechen, zählen, rechnen, das Bild, das Wort, der Satz, die Aufgabe, die Seite, die Zeile, die Frage, die Antwort); N2 zusätzlich unterstreichen, verbinden, ergänzen, ordnen, vergleichen, erklären, abschreiben, ausmalen, die Lücke, die Tabelle, die Reihenfolge, der Text, das Beispiel, die Linie (B2 + `daten/woerter.json`).
- Satzmuster N1 *Lies. Kreuze an.* → N2 *Unterstreiche alle Nomen. Verbinde das Wort mit dem Bild.* Lesetexte: „Lies und mach mit echten Mini-Aufgaben (Mathe- und Deutsch-Anweisungen)“, N1 3–6 Sätze, N2 40–120 Wörter, Namen aus der Liste B2.
- Alle Bilder aus K0–K7 sind freigegeben; **keine neuen Bilder** (nachsprechen ohne Bild bleibt außerhalb der Pakete).
- Fehlercodes nur aus Anhang 1; Anweisungen nach Anhang 2; keine Rotfärbung, keine Fehlertöne.
- K2 und W1 bleiben unverändert grün (`./test.sh k2_schulsachen --webkit`, `./test.sh w1_artikel --webkit`).
- Commits enden mit `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`; geänderte übernommene Dateien `/* DaZ: … */`, danach `python3 tools/kern_abgleich.py`.

## Review Focus

1. **Nomen-Übungen in Stufen mit wenigen Nomen** (Der, die oder das?, Eins oder viele?, Was ist das? in einem Paket mit 2 Nomen und 4 Verben): Runde ohne doppelte Lösung, aufgefüllt aus den Nomen der ganzen Kiste – Test in Task 3.
2. **Trennbare Verben im Satz** (*Kreuze das Bild an.*): Präfix immer am Satzende, Satzstreifen prüft die Klammer, Lückensatz erfragt nur den Verbstamm – Tests in Task 2 und Task 3.
3. **Mini-Aufgaben ohne Stimme / Nichtleser**: Nichtleser hören die Anweisung (🔇), ohne Gerätestimme ist die Übung für Nichtleser ausgeblendet; mit Stimme lösbar ohne Lesen – E2E in Task 6.
4. **K2 unverändert**: Verallgemeinerung bricht keine K2-Übung (Wortpakete nur Nomen, Satzvorlagen ohne Verb-Slots) – `./test.sh k2_schulsachen --webkit` in Task 3 und 6.
5. **Wörter abwählen in K0** (alle Verben eines Pakets abgewählt): Mini-Aufgaben und Satzübungen fallen auf die übrigen Wörter zurück – Test in Task 4.

---

### Task 1: Imperativ in der Wortliste

**Files:** Modify `daten/woerter.json`, `tools/woerter_pruefen.js`, `tests/woerter.test.js`.

**Interfaces:** Produces Feld `imperativ` (du-Form ohne Satzzeichen, klein, trennbares Präfix hinten): lesen „lies“, schreiben „schreibe“, malen „male“, schneiden „schneide“, kleben „klebe“, zeigen „zeige“, hören „höre“, ankreuzen „kreuze an“, einkreisen „kreise ein“, sprechen „sprich“, zählen „zähle“, rechnen „rechne“, unterstreichen „unterstreiche“, verbinden „verbinde“, ergänzen „ergänze“, ordnen „ordne“, vergleichen „vergleiche“, erklären „erkläre“, abschreiben „schreibe ab“, ausmalen „male aus“, nachsprechen „sprich nach“.

- [ ] **Step 1:** Failing tests: `test('Imperativ: alle Verben von K0, Präfix hinten, Form aus Stamm+e oder du-Stamm')` – jedes K0-Verb hat `imperativ`; `[kopf, präfix] = imperativ.split(' ')`; `präfix === (trennbar || undefined)`; `kopf ∈ {stamm(inf ohne Präfix)+'e', du.replace(/st$/,''), du.replace(/t$/,'')}` (du = `praesens[1]` ohne Präfix). `pruefeEintrag` meldet `imperativ: Präfix fehlt` bei `{...W.ankreuzen, imperativ: 'kreuze'}`.
- [ ] **Step 2–4:** FAIL → Daten und Prüfung → `node tests/woerter.test.js` PASS.
- [ ] **Step 5:** Commit `feat(woerter): Imperativ der Anweisungsverben`.

### Task 2: Verb-Slots und Aufforderungssätze in der Grammatik

**Files:** Modify `core/grammatik.js`, `tests/grammatik.test.js`.

**Interfaces:**
- Vorlagen-Teil `{ rolle: 'verb', slot, form: '3' | 'imp', nach? }`: Slot mit `wortart: 'verb'`; `form '3'` → `praesens[2]` (bzw. `[5]` bei Mehrzahl des Slots `nach`), `form 'imp'` → Kopf von `imperativ`. Trennbares Verb: Kopf ohne Präfix (3. Person: `praesens` hat das Präfix nicht – „kreuzt“), Präfix als zusätzliche Karte `{ rolle: 'verb2', text: präfix }` am Satzende.
- `stellungen(karten, 'imp')` = `[v, …Mittelfeld, verb2?]`; `pruefeStellung` für `imp`: Verb nicht vorn → `V2_FEHLT`, Präfix nicht am Ende → `KLAMMER_OFFEN`.
- [ ] **Step 1:** Failing tests: `satz({typ:'imp', teile:[{rolle:'verb',slot:'v',form:'imp'},{rolle:'obj',slot:'n',kasus:'akk',art:'best'}], slots:{v:{wortart:'verb'}, n:{wortart:'nomen'}}}, {v:'ankreuzen', n:'bild'})` → Text „Kreuze das Bild an.“, Karten `['kreuze','das Bild','an']`, Rollen `['verb','obj','verb2']`; mit `v:'lesen', n:'satz'` → „Lies den Satz.“; Aussage `das Kind` + Verb-Slot `form:'3'` mit `v:'schneiden'` → „Das Kind schneidet.“, mit `v:'einkreisen'` + Objekt → „Das Kind kreist das Wort ein.“; `pruefeStellung(karten, [0,1,2], 'imp')` ok, `[1,0,2]` → `V2_FEHLT`, `[0,2,1]` → `KLAMMER_OFFEN`; `belegungen` mit Verb-Slot liefert nur Verben.
- [ ] **Step 2–4:** FAIL → umsetzen → `node tests/grammatik.test.js` PASS; `node tests/core.test.js`, `node apps/_kiste/tasks.test.js k2_schulsachen` PASS.
- [ ] **Step 5:** Commit `feat(grammatik): Verb-Slots und Aufforderungssätze`.

### Task 3: Kisten-Logik für Kisten mit Verben

**Files:** Modify `apps/_kiste/{data.js, app.js, texts.json}`, `tools/kiste_pruefen.js`, `tools/kiste_texte.js`, `build.py`, `core/components/wordcard.js`, `apps/_kiste/tasks.test.js`, `tests/kisten.test.js`, `tests/kiste_build_test.py`.

**Interfaces:**
- `kiste.wortarten` (Voreinstellung `['nomen']`); `LA.kisteInhalt.woerterDerKiste(kiste, woerter)` = Wörter der Kiste mit diesen Wortarten (ersetzt `nomenDerKiste` in Pakete-Prüfung; `kiste: true` in Slots bleibt „Nomen der Kiste“, neu `kiste: 'verben'` = Verben der Kiste).
- `K.naechstes`: Stufe mit weniger passenden Wörtern als die Rundengröße → aufgefüllt aus dem passenden Vorrat der Kiste (Stufenwörter zuerst).
- Manifest der Kiste: `ohneModes: [ids]`, `zusatzModes: [mode-Objekte]` → `build.py load_manifest` verschmilzt (`modes = base − ohne + zusatz`, Kompetenzen ohne entfernte Modi).
- Sätze bauen: Prompt `p.saetze.imp` „Leg die Anweisung.“, Hilfe `h1.saetze.imp` „Das Verb steht vorn.“
- Lückensatz mit Verb im Slot `n`: Lösung = Verbkarte (*Kreuze*); N1 drei Karten (Imperativ anderer Verben mit gleichem Präfix bzw. ohne Präfix + Infinitiv des Verbs), N2 tippen; Prüfung: anderes Verb → `WORT_VERWECHSELT`, Infinitiv → `KONJ_INF`, sonst Schreibcheck.
- Wortkarte: Verb mit `imperativ` hat eine Rückseite „Anweisung: Lies.“ (Bild einmal).
- [ ] **Step 1:** Failing tests (`apps/_kiste/tasks.test.js` mit einer Test-Kiste in `apps/_kiste/testdaten.js`, die Verben in den Paketen hat): Pakete-Prüfung akzeptiert Verben bei `wortarten:['nomen','verb']`, lehnt sie ohne ab; `artikel` in einer Stufe mit 2 Nomen: 400 Runden à 5 ohne doppelte Lösung; Lückensatz mit Verb-Slot: Lösung „Kreuze“, Satz „___ das Bild an.“, `check('kreuzen')` → `KONJ_INF`, `check('Kreise')` → `WORT_VERWECHSELT`; `saetze` mit `imp` → Prompt „Leg die Anweisung.“; `tests/kiste_build_test.py`: `ohneModes`/`zusatzModes` wirken.
- [ ] **Step 2–4:** FAIL → umsetzen → alle genannten Tests PASS, `./test.sh k2_schulsachen --webkit` PASS (Review Focus 4).
- [ ] **Step 5:** Commit `feat(kiste): Verben in Wortpaketen und Sätzen`.

### Task 4: Übung „Mini-Aufgaben“ (`blatt`)

**Files:** Modify `apps/_kiste/{app.js, app.css, texts.json, tasks.test.js}`.

**Interfaces:**
- Inhalt `kiste.blatt = { dinge: [Nomen-IDs mit Bild], N1: [Vorlagen-IDs], N2: [Vorlagen-IDs] }`; Vorlagen vom Typ `imp` mit Verb-Slot `n` (das geübte Kisten-Wort) und Slot `d` (Ding, `nur: 'blatt'`).
- Aktionen = Verb-ID: `zeigen` (antippen), `ankreuzen` (✗ ins Kästchen), `einkreisen` (◯ ums Bild), `unterstreichen` (Linie unters Wort), `verbinden` (Wort links → Bild rechts), `ausmalen` (Bild farbig). Werkzeugleiste mit allen Aktionen des Lernwegs (Symbol + Infinitiv, z. B. „✗ ankreuzen“); Ablauf: Werkzeug wählen → Ziel antippen (verbinden: Wort, dann Bild). Antwort `{ aktion, ziel }`.
- Prüfung: falsches Werkzeug → `WORT_VERWECHSELT` mit `data.richtung` „gewählt>richtig“, falsches Ziel → `LV_WORT`. H1: Anweisung vorlesen, Werkzeug wackelt. H2: richtiges Werkzeug aktiv, Markierung am Ziel, „So heißt es: …“.
- Modus `blatt`: Phase 4, R, `profiles: ['F','S']`, `nichtleser: true` (nur mit Stimme: ohne Stimme ausgeblendet für Nichtleser), Titel „Mini-Aufgaben“, Icon „zeigen“; kommt über `zusatzModes`.
- [ ] **Step 1:** Failing tests: 10 000 Aufgaben je Lernweg: Aktion ∈ Aktionen des Lernwegs, Ziel ∈ angezeigte Dinge (3 in N1, 4 in N2), Satz grammatisch („Kreuze den Stift an.“, „Verbinde das Wort Heft mit dem Bild.“, „Zeige auf die Schere.“); Prüfcodes; Rückfall bei abgewählten Verben (Review Focus 5).
- [ ] **Step 2–4:** FAIL → umsetzen → PASS.
- [ ] **Step 5:** Commit `feat(kiste): Mini-Aufgaben`.

### Task 5: Inhalt K0 und App

**Files:** Create `daten/kisten/k0.json`, `apps/k0_arbeitsanweisungen/manifest.json`; Modify `tests/kisten.test.js`.

**Interfaces:** `k0.json`: `wortarten ['nomen','verb']`, Pakete N1 (3 Pakete, 20 Wörter) und N2 (4 Pakete, 34 Wörter) nach Häufigkeit; `klein` leer; Vorlagen: Aussagen „Das Kind liest.“ (Verb-Slot 3. Person), Aufforderungen „Lies den Satz.“, „Kreuze das Bild an.“, „Schreibe das Wort ab.“, „Unterstreiche alle Nomen.“, „Verbinde das Wort mit dem Bild.“, Mini-Aufgaben-Vorlagen; Felder `aussagen`, `luecken`, `satzbau`, `blatt`; zwei Lesetexte je Niveau („Mia macht ihre Aufgabe“ …, Mathe- und Deutsch-Anweisungen) mit Fragen; `passtNicht` (fremd: Wörter aus K2/K6; Begründung „Das ist keine Anweisung.“ bzw. für Nomen „anderer Artikel“). Manifest: `ohneModes: ['liesmach']` (keine Szene), `zusatzModes: [blatt]`.
- [ ] **Step 1:** Failing: `node apps/_kiste/tasks.test.js k0_arbeitsanweisungen` (Datei fehlt) und `tests/kisten.test.js` (K0 gültig, Texte nur erlaubte Wörter, alle Sätze grammatisch geprüft).
- [ ] **Step 2–4:** Inhalt schreiben → Tests PASS; `python3 build.py k0_arbeitsanweisungen` baut, `dist/texte/k0_textliste.txt` gelesen.
- [ ] **Step 5:** Commit `feat: Themenkiste K0 Arbeitsanweisungen (Inhalt)`.

### Task 6: E2E, Abnahme, README

**Files:** Create `tests/e2e_k0.js`; Modify `apps/_kiste/README.md`, `README.md`.

- [ ] **Step 1:** `tests/e2e_k0.js` (nach `tests/e2e_k2.js`): Lernzyklus, je Übung eine Runde N1 und N2 mit richtig/falsch/H1/H2, Mini-Aufgaben mit allen Werkzeugen (auch verbinden), Satzstreifen mit trennbarem Verb, Wortkarte mit Anweisung auf der Rückseite, Nichtleser mit/ohne Stimme, Wörter abwählen, Bildnachweis, Layout in 4 Formaten, Datei < 1 MB.
- [ ] **Step 2–4:** `./test.sh k0_arbeitsanweisungen --shots --webkit` → Korrekturen aus den Bildschirmfotos → PASS; `./test.sh k2_schulsachen --webkit`, `./test.sh w1_artikel --webkit`, übrige E2E, `python3 build.py --all --scorm` PASS. Abnahme B1 + T12 im README.
- [ ] **Step 5:** Commit `feat: Themenkiste K0 Arbeitsanweisungen`.
