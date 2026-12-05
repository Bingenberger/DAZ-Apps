# Auftrag 0 – DaZ-Kern, Wortliste, BildWort, Komponenten, Demo-App · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Das Projekt `DAZ-Apps/` steht mit übernommenem Mathe-Kern (N1/N2), geprüfter Wortliste für Stufe 1, Grammatik- und Schreibprüfung, BildWort-Bildern mit Freigabe, den fünf Grundkomponenten und einer Demo-App, die alle Kernfunktionen (Profil, Rückmeldung, Hilfen, Speichern, Lehrkraftbereich, Export, SCORM, LearningView, Regal) zeigt.

**Architecture:** Kopie des Kerns aus `lernapps@d87fb1d` (nicht verlinkt), angepasst über möglichst kleine Eingriffe: Die internen Lernweg-Kürzel `F`/`S` bleiben im Code bestehen und bedeuten N1/N2; nur Beschriftungen, URL-Parameter und das Entfernen von `Fuchs` ändern sich. Neue reine Logikmodule (`woerter`, `grammatik`, `schreibcheck`) sind ohne Browser testbar; neue Komponenten folgen der Komponenten-Schnittstelle der Mathe-Apps. Bilder kommen über ein Entwicklungswerkzeug als WebP in `assets/bildwort/` und werden nur nach Freigabe eingebettet.

**Tech Stack:** Vanilla JS (ES2020), Python 3 (nur Standardbibliothek im Build; Werkzeug darf ImageMagick/`cwebp` aufrufen), Node 24 für Tests, Playwright (Pfade aus `tests/env.local.sh`).

**Spec:** `DAZ-Apps/DAZ-LERNAPPS.md` (vor allem T1–T16, B1, B4, D3). Vorbild-Code: `../lernapps/` (README dort beschreibt Kern, Build, Tests).

## Global Constraints

- Eine HTML-Datei pro App, offline per Doppelklick, **keine Netzwerkzugriffe** in `dist/` (Test `tests/check_dist.py`).
- Dateigröße je App: Ziel < 700 KB, Obergrenze **1 MB**. Bild: WebP, 128 px längere Seite, Ziel ≤ 4 KB, Obergrenze 8 KB je Bild, höchstens 400 KB Bilddaten je App.
- Bilder **nur** aus BildWort (symbole.urff.app, CC BY 4.0), eingebettet nur mit `approved: true`; Namensnennung „symbole.urff.app (CC BY 4.0)“ auf der Info-Seite.
- Speicherschlüssel `ggs-daz:v1:<appId>:<profilId>`; Export-Typ `ggs-daz-export`; `postMessage`-Typ `ggs-daz-result`; Aufnahmen-DB `ggs-daz-aufnahmen`.
- Lernwege: intern `F` = **N1 „Ankommen“ (lila Eule)**, `S` = **N2 „Ausbauen“ (graue Eule)**; kein `Fuchs`. URL `profil=n1|n2` (zusätzlich weiterhin `f|s`).
- Artikelfarben `--art-der:#2f6fb5; --art-die:#c7362f; --art-das:#2f8a4a; --art-pl:#e0a21b`, Symbole der ● die ▲ das ■ Mehrzahl ◆; Verb `--verb:#f2c94c`; Silben `--silbe-1:#2f6fb5; --silbe-2:#c7362f`.
- Rückmeldung wie Mathe: grün / orange „Schau noch einmal genau hin.“ / Hilfe 1 / Hilfe 2 + „Verstanden“; kein Rot als Fehlersignal (Rückmelderahmen orange), keine Fehlertöne.
- Vorlesetempo N1 0,85 · N2 0,95. N1: automatisches Vorlesen an, Runde 5; N2: Runde 8.
- Ziehen ist nie die einzige Bedienung: immer auch Antippen → Ziel antippen und Tastatur.
- Kindertexte: Du-Form, N1 höchstens ein Satz Anweisung, feste Formulierungen aus DAZ-LERNAPPS.md Anhang 2.
- Übernommene Dateien beginnen mit `/* übernommen aus lernapps@d87fb1d */` (Python: `# …`); geänderte zusätzlich mit einer Zeile `/* DaZ: <was geändert ist> */`.
- Commits mit Zeile `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Gerätestimme fehlt** (Headless-Chromium, manche Android-Geräte): N1 mit Nichtleser-Modus muss trotzdem bedienbar bleiben (Vorlese-Knöpfe ausgeblendet, Bilder und ✓-Symbole tragen die Aufgabe) – Test in Task 13.
2. **Gerätetastatur und Autokorrektur auf dem iPad:** Beim Merkwort darf keine Systemtastatur aufgehen und nichts automatisch korrigiert werden – Test in Task 10 (`inputmode="none"`, kein fokussierbares `input`).
3. **Umlaute, ß und Großschreibung bei der Eingabe** (Unicode-Normalform NFC/NFD, z. B. aus Kopieren): `Mäuse` in NFD gilt als richtig – Test in Task 5.
4. **Wort ohne freigegebenes Bild** (abgelehnt oder `bild: null`): Übungen mit Bildzwang wählen es nicht als Lösung oder Ablenker; Build meldet es, statt abzubrechen, wenn die App ohne das Wort auskommt – Tests in Task 4 und Task 6.
5. **Alter Speicherstand mit Lernweg `Fuchs`** (z. B. importierte Mathe-Profildatei): wird beim Laden auf `S` (N2) gesetzt, nicht verworfen – Test in Task 2.

---

## Dateistruktur (Ergebnis von Auftrag 0)

```
DAZ-Apps/
├── DAZ-LERNAPPS.md                    (vorhanden)
├── README.md                          Task 1 (wächst mit jeder Task)
├── build.py                           Task 1, 6
├── test.sh                            Task 1
├── core/                              Task 1 (Kopie), Task 2 (N1/N2), Task 3–5 (neue Module)
│   ├── woerter.js  grammatik.js  schreibcheck.js
│   └── components/ cover.* wordcard.* syllables.* dropzones.* keyboard.* sentencestrip.*
├── daten/
│   ├── woerter.json                   Task 4 (Schema, 20 Einträge), Task 7 (≈300 Einträge)
│   └── anlaute.json                   Task 7
├── assets/fonts/ assets/svg/          Task 1 (Kopie), Task 2 (Operator-Symbole)
├── assets/bildwort/                   Task 6 (manifest.json, *.webp, kontaktbogen.html)
├── tools/bildwort_holen.py            Task 6
├── tools/bildwort_freigeben.py        Task 6
├── apps/z0_demo/                      Task 13
├── tests/                             Task 1 (Kopie/Anpassung), je Task neue Tests
└── docs/kern_abgleich.md              Task 1
```

Nicht in Auftrag 0 (kommt mit K2): gemeinsame Kisten-Logik `apps/_kiste/`, Inhaltsdateien `daten/kisten/`, Build-Felder `logik`/`inhalt`, Komponenten `scene`, `reader`, `dialog`, Handbuch-Texte.

---

### Task 1: Projekt anlegen und Kern übernehmen

**Files:**
- Create: `DAZ-Apps/.gitignore`, `README.md`, `docs/kern_abgleich.md`, `test.sh`
- Copy from `../lernapps/` (Stand `d87fb1d`): `build.py`, `handbuch.py`, `core/*.js`, `core/core.css`, `core/texts.json`, `core/template.html`, `core/index_template.html`, `core/baukasten/`, `core/components/cover.{js,css}`, `assets/fonts/`, `assets/svg/` (ohne `fuchs*.svg`), `tests/{core.test.js,learningview.test.js,preset.test.js,check_dist.py,e2e_lib.js,env.local.sh}`, `.github/workflows/pages.yml`
- Modify: `core/storage.js`, `core/profiles.js`, `core/recorder.js`, `core/embed.js` (Schlüssel/Typen), `build.py` (Pfade, `WEB`, Größen), `core/hefte.json` → `{}`

**Interfaces:**
- Produces: `python3 build.py <app> [--scorm]`, `./test.sh [app] [--shots] [--webkit]` wie in lernapps; `LA.storage` mit Präfix `ggs-daz:v1:`.

- [ ] **Step 1:** `git init` in `DAZ-Apps/`, Dateien kopieren, Kopfzeilen nach Global Constraints setzen. `.gitignore`: `__pycache__/`, `tests/screenshots/`, `dist/texte/`.
- [ ] **Step 2: Failing test** – in `tests/core.test.js` die Erwartungen ändern:
```js
test('storage: DaZ-Präfix', () => {
  LA.storage.init('z0', false);
  assert.strictEqual(LA.storage.key('p1'), 'ggs-daz:v1:z0:p1');
});
test('export: DaZ-Typ', () => { assert.strictEqual(LA.profiles.exportData().type, 'ggs-daz-export'); });
```
(Namen von `key`/`exportData` an die tatsächlichen Funktionen in `storage.js`/`profiles.js` anpassen; die Assertion bleibt.) Alle bestehenden Tests, die `ggs-lernapps` erwarten, auf `ggs-daz` umstellen.
- [ ] **Step 3:** `node tests/core.test.js` → FAIL (Präfix noch `ggs-lernapps`).
- [ ] **Step 4:** Präfix, Export-Typ, `postMessage`-Typ und IndexedDB-Name ersetzen. In `build.py`: `WEB = "https://bingenberger.github.io/daz_lernapps/"` (Platzhalter, in README vermerkt), `SIZE_TARGET, SIZE_LIMIT = 700 * 1024, 1024 * 1024`, Mathe-spezifische Pflichtfelder bleiben vorerst (Task 2 ändert sie).
- [ ] **Step 5:** `node tests/core.test.js && node tests/learningview.test.js && node tests/preset.test.js` → alle grün. Tests, die feste Mathe-Apps brauchen, sind in diesen drei Dateien nicht enthalten (geprüft: nur `baukasten.test.js` und die `e2e_*`-Dateien hängen an Mathe-Apps; sie werden in Task 13 neu auf `z0_demo` geschrieben).
- [ ] **Step 6:** `docs/kern_abgleich.md` anlegen: Tabelle „Datei · übernommen aus · DaZ-Änderung“, eine Zeile je kopierter Datei. README: Zweck, Bauen, Testen, Verweis auf DAZ-LERNAPPS.md.
- [ ] **Step 7: Commit** `chore: Projekt DAZ-Apps mit Kern aus lernapps@d87fb1d`

### Task 2: Lernwege N1/N2, Vorlesen nach Niveau, Lehrkraft-Verweise

**Files:**
- Modify: `core/profiles.js`, `core/embed.js`, `core/preset.js`, `core/link.js`, `core/learningview.js`, `core/lvui.js`, `core/shell.js`, `core/feedback.js`, `core/speech.js`, `core/teacher.js`, `core/log.js`, `core/texts.json`, `core/core.css`, `build.py` (`check_manifest`, `LP_ALL`)
- Create: `assets/svg/icons/{hoeren,zeigen,lesen,schreiben,ziehen,sprechen,langsam}.svg`
- Test: `tests/core.test.js`

**Interfaces:**
- Produces:
  - `LA.LP_LABEL = { F: 'N1 – Ankommen (lila Eule)', S: 'N2 – Ausbauen (graue Eule)' }`; alle Listen von Lernwegen sind `['F', 'S']`.
  - URL/Preset: `profil` akzeptiert `n1→F`, `n2→S`, `f→F`, `s→S`, `standard→S`; `fuchs` wird ignoriert.
  - Gespeicherter Lernweg `Fuchs` wird beim Laden zu `S`.
  - `LA.speech.rate(lp) → 0.85 | 0.95`; `LA.speech.speak(text, {lp?, rate?})`; `LA.speech.speakSlow(silben: string[])` spricht Silben mit 350 ms Pause.
  - Manifest-Pflichtfelder: `id, file, title, klassen, bereich, components, modes, levels, settings, errorCodes, competences`; `competences[].weiter: string[]` (App-IDs) statt `hefte`.
  - Lehrkraftbereich zeigt bei Förderbedarf „Weiter üben in: <Titel>“ aus `weiter` (Titel aus `LA_DATA.related`, die der Build aus `weiter` füllt).

- [ ] **Step 1: Failing tests** in `tests/core.test.js`:
```js
test('embed: profil=n1/n2', () => {
  assert.strictEqual(LA.embed.parse('?profil=n1').profil, 'F');
  assert.strictEqual(LA.embed.parse('?profil=N2').profil, 'S');
  assert.strictEqual(LA.embed.parse('?profil=fuchs').profil, undefined);
});
test('profiles: Fuchs wird N2', () => {
  const p = LA.profiles.migrate({ v: 1, profiles: [{ id: 'a', name: 'Mira', lp: 'Fuchs' }] });
  assert.strictEqual(p.profiles[0].lp, 'S');
});
test('speech: Tempo nach Niveau', () => {
  assert.strictEqual(LA.speech.rate('F'), 0.85);
  assert.strictEqual(LA.speech.rate('S'), 0.95);
});
```
(Funktionsnamen `parse`/`migrate` an die vorhandenen anpassen.)
- [ ] **Step 2:** `node tests/core.test.js` → FAIL.
- [ ] **Step 3:** Umsetzen. Jede Stelle mit `'Fuchs'` (siehe `grep -n "Fuchs" core/*.js`) entfernen oder auf `['F','S']` reduzieren; `feedback.mascotName`: `F → eule-lila`, sonst `eule-grau`. Beschriftungen aus `LA.LP_LABEL`. Texte in `core/texts.json`: alle Vorkommen von „Fuchs“, „Forscher“, „Heft“ ersetzen oder entfernen. Operator-Symbole als einfache eigene SVG (24×24, `currentColor`).
- [ ] **Step 4:** `node tests/core.test.js && node tests/learningview.test.js && node tests/preset.test.js` → grün; `grep -rn "Fuchs\|hefte\.list" core/ build.py` → keine Treffer außer in Kommentaren zur Migration.
- [ ] **Step 5: Commit** `feat(kern): Lernwege N1/N2, Vorlesetempo, Weiter-üben-Verweise`

### Task 3: Grammatik (`core/grammatik.js`)

**Files:**
- Create: `core/grammatik.js`, `tests/grammatik.test.js`

**Interfaces:**
- Produces (`LA.grammatik`):
  - `bildePlural(wort: string, muster: string) → string` – Umlaut auf den letzten umlautfähigen Vokal des Stamms (`a→ä, o→ö, u→ü, au→äu`).
  - `artikel(genus: 'm'|'f'|'n'|'pl', kasus: 'nom'|'akk'|'dat', art: 'best'|'unbest'|'kein') → string` (`unbest` + `pl` → `''`).
  - `adjEndung(genus, kasus, art) → 'e'|'en'|'er'|'es'|'em'` (schwache/gemischte/starke Deklination; `art:'ohne'` = stark).
  - `np(eintrag: Wortlisten-Eintrag, {kasus='nom', art='best', zahl='sg', adj?: string}) → string` (Eintrag statt ID, damit das Modul nicht von der Wortliste abhängt) – z. B. `np(BALL,{kasus:'akk',art:'unbest',adj:'rot'})` → `'einen roten Ball'`; Dativ Plural hängt `-n` an, wenn der Plural nicht auf `-n`/`-s` endet.
  - `konj(eintrag, person: 0..5) → string` aus `praesens`; `perfekt(eintrag, person) → [hilfsverbForm, partizip]` (Hilfsverbformen fest im Modul).
  - `stellungen(karten: Karte[], typ: 'aussage'|'jn'|'w'|'ns') → number[][]` und `pruefeStellung(karten, order: number[], typ) → {ok: boolean, errorCode?: string}`.
  - `Karte = {text: string, rolle: 'subj'|'verb'|'verb2'|'obj'|'adv'|'zeit'|'ort'|'frage'|'konj'}` – `verb` = finites Verb, `verb2` = Infinitiv/Partizip/Präfix (Satzklammer).
- Stellungsregeln: Aussage = ein beliebiges Nicht-Verb-Satzglied im Vorfeld, `verb` an Index 1, `verb2` (falls vorhanden) am Ende, übrige Satzglieder im Mittelfeld in der Reihenfolge der Vorlage **oder** mit `zeit` vor `obj`/`ort` (zulässige Mittelfeld-Varianten: Vorlagenreihenfolge und „Zeit vor Rest“). `jn`: `verb` an Index 0. `w`: `frage` an 0, `verb` an 1. `ns`: `konj` an 0, `subj` an 1, `verb` am Ende (nach `verb2`).
- Fehlercodes (Reihenfolge der Prüfung): `FRAGE_STELLUNG` (Fragetyp, Verb/Fragewort falsch), `NS_VERB` (ns, Verb nicht am Ende), `KLAMMER_OFFEN` (`verb2` nicht am Ende), `V_ENDE_HS` (Aussage, Verb am Ende), `INVERSION_FEHLT` (Vorfeld ≠ subj und subj direkt vor verb, z. B. `Heute Ali spielt …`), `V2_FEHLT` (sonst Verb nicht an Index 1).

- [ ] **Step 1: Failing tests** `tests/grammatik.test.js` mit Tabellen:
```js
const PL = [['Stift','e','Stifte'],['Katze','n','Katzen'],['Frau','en','Frauen'],['Kind','er','Kinder'],['Auto','s','Autos'],['Lehrer','0','Lehrer'],
  ['Ball','¨e','Bälle'],['Haus','¨er','Häuser'],['Vater','¨0','Väter'],['Maus','¨e','Mäuse'],['Buch','¨er','Bücher']];
const ART = [['m','nom','best','der'],['m','akk','best','den'],['m','dat','best','dem'],['f','dat','best','der'],['n','akk','unbest','ein'],
  ['m','akk','unbest','einen'],['pl','dat','best','den'],['pl','nom','unbest',''],['f','akk','kein','keine'],['m','dat','kein','keinem']];
// Einträge als Konstanten in der Testdatei, z. B. BALL = {wort:'Ball', wortart:'nomen', genus:'m', plural:'Bälle', plMuster:'¨e'}
const NP = [[BALL,{kasus:'akk',art:'unbest',adj:'rot'},'einen roten Ball'],[SCHERE,{kasus:'dat'},'der Schere'],
  [KIND,{kasus:'dat',zahl:'pl'},'den Kindern'],[AUTO,{kasus:'dat',zahl:'pl'},'den Autos'],[HEFT,{art:'unbest',adj:'blau'},'ein blaues Heft']];
// Satzstellung: Karten [Ali|subj, spielt|verb, heute|zeit, Fußball|obj]
//  ok: [0,1,2,3] [2,1,0,3] [3,1,0,2]   falsch: [0,2,1,3]→V2_FEHLT  [2,0,1,3]→INVERSION_FEHLT  [0,2,3,1]→V_ENDE_HS
// Klammer: [Ali|subj, will|verb, Fußball|obj, spielen|verb2]  [0,1,3,2]→KLAMMER_OFFEN
// ns: [weil|konj, ich|subj, krank|adv, bin|verb]  ok [0,1,2,3]  [0,1,3,2]→NS_VERB
// jn: [Spielt|verb, Ali|subj, Fußball|obj] ok [0,1,2]  [1,0,2]→FRAGE_STELLUNG
```
Dazu ein Test mit **mindestens 100 Sätzen** (aus 25 Kartensätzen × 4 Stellungen erzeugt, Erwartung je Zeile in der Tabelle).
- [ ] **Step 2:** `node tests/grammatik.test.js` → FAIL.
- [ ] **Step 3:** Umsetzen; Artikel- und Endungstabellen als Konstanten-Objekte; keine Abhängigkeit von anderen neuen Modulen.
- [ ] **Step 4:** `node tests/grammatik.test.js` → grün.
- [ ] **Step 5: Commit** `feat: Grammatik-Modul (Plural, Artikel, Deklination, Konjugation, Satzstellung)`

### Task 4: Wortliste – Schema, Prüfung, Zugriff (`core/woerter.js`)

**Files:**
- Create: `daten/woerter.json` (20 Beispieleinträge aus K2, darunter `stift`, `schere`, `heft`, `lineal`, `spielen`, `rot`, dazu ein Eintrag mit `bild: null`), `core/woerter.js`, `tests/woerter.test.js`

**Interfaces:**
- Consumes: `LA.grammatik.bildePlural(wort, muster)` (Task 3).
- Eintragsschema genau wie DAZ-LERNAPPS.md B4, plus `merkmale: string[]` (Werte: `belebt, essbar, trinkbar, tragbar, kleidung, koerper, ort, moebel, fahrzeug, schulsache, person`) und `verwechselbar: string[]` (Wort-IDs). Nomen-`genus`: `m|f|n`, `plMuster`: `e | en | n | er | s | 0 | ¨e | ¨er | ¨0 | x` (`x` = Ausnahme, `plural` gilt wie eingetragen), `nurEinzahl`/`nurMehrzahl` boolean. Verben: `praesens` (6 Formen), `partizip`, `hilfsverb: haben|sein`, `trennbar: false | "<Präfix>"`.
- Produces (`LA.woerter`):
  - `init(data: object)`; `get(id) → Eintrag`; `label(id) → "der Stift"` (Nomen mit Artikel, sonst `wort`)
  - `liste({kisten?: string[], niveau?: 1|2, wortart?: string, ohneGruppen?: string[], mitBild?: boolean}) → string[]` (niveau 1 = nur `niveau: 1`; niveau 2 = beide)
  - `pakete(ids: string[], groesse: 6|8) → string[][]` (sortiert nach `haeufigkeit`, dann Reihenfolge in der Liste)
  - `ablenker(id, n, rng, {pool?: string[]}) → string[]` (gleiche Wortart, nicht in `verwechselbar` der Lösung oder umgekehrt, anderes `bild`, nie die Lösung)
- Tests (Node): `tests/woerter.test.js` exportiert außerdem `pruefeEintrag(id, e, bildManifest) → string[]` (Fehlerliste), das Task 7 und der Build nutzen.

- [ ] **Step 1: Failing test** `tests/woerter.test.js`:
```js
test('Schema: alle Einträge gültig', () => { for (const [id, e] of Object.entries(W)) assert.deepStrictEqual(pruefeEintrag(id, e, BM), [], id); });
test('Silben ergeben das Wort', () => assert.deepStrictEqual(pruefeEintrag('x', {...W.schere, silben: ['Sche','r']}, BM), ['silben ≠ wort']));
test('Mehrzahl passt zum Muster', () => assert.deepStrictEqual(pruefeEintrag('x', {...W.stift, plural: 'Stiften'}, BM), ['plural ≠ Muster e']));
test('label', () => { assert.strictEqual(LA.woerter.label('schere'), 'die Schere'); assert.strictEqual(LA.woerter.label('rot'), 'rot'); });
test('liste mitBild lässt bild:null weg', () => assert.ok(!LA.woerter.liste({ mitBild: true }).some(id => W[id].bild === null)));
test('pakete', () => assert.deepStrictEqual(LA.woerter.pakete(ids13, 6).map(p => p.length), [6, 6, 1]));
test('ablenker: 10 000 Ziehungen ohne Lösung, ohne verwechselbare, gleiche Wortart', () => { /* Schleife mit rng = LA.rng.mulberry32(7) */ });
```
`pruefeEintrag` prüft: Pflichtfelder je Wortart; `silben.join('') === wort` (bei Nomen auch `plSilben.join('') === plural`); `plural === bildePlural(wort, plMuster)` außer `x`; `bild` ist `null` oder steht in `assets/bildwort/manifest.json` (bis Task 6 eine leere Datei `{}`, dann meldet der Test „Bild fehlt“ – in diesem Task gegen eine Test-Attrappe `BM` prüfen); Verb hat 6 Präsensformen.
- [ ] **Step 2:** `node tests/woerter.test.js` → FAIL.
- [ ] **Step 3:** `core/woerter.js` und `pruefeEintrag` umsetzen; `pruefeEintrag` nutzt `LA.grammatik.bildePlural` (Task 3).
- [ ] **Step 4:** `node tests/woerter.test.js` → grün.
- [ ] **Step 5: Commit** `feat: Wortliste mit Schema-Prüfung und Zugriff`

### Task 5: Schreibprüfung (`core/schreibcheck.js`)

**Files:**
- Create: `core/schreibcheck.js`, `tests/schreibcheck.test.js`

**Interfaces:**
- Produces: `LA.schreibcheck.pruefe(eingabe: string, ziel: string) → {ok: boolean, codes: string[], stellen: number[], lautgetreu: boolean}`. `stellen` = Indizes in `eingabe`, die von `ziel` abweichen (aus Levenshtein-Ausrichtung; fehlende Buchstaben markieren den Index, an dem sie fehlen). Beide Zeichenketten werden vorher mit `normalize('NFC')` und `trim()` behandelt.
- `lautgetreu` = gleich nach Lautnormalisierung (klein; `v→f`, `ph→f`, `dt|d|t` am Wort-/Silbenende → `t`, `b`→`p` und `g`→`k` am Ende, `ä→e`, `äu|eu→oi`, `ie|ih|ieh→i`, Vokal + `h` → Vokal, Doppelkonsonant → einfach, `ck→k`, `tz→z`, `ß|ss→s`, `er` am Ende → `a`, Anlaut `st|sp` → `scht|schp`).

- [ ] **Step 1: Failing test** mit Tabelle `[eingabe, ziel, ok, codes (enthält), lautgetreu, stellen]`:
```js
['Stift','Stift',true,[],true,[]],
['Hunt','Hund',false,['RS_AUSLAUT'],true,[3]],
['fater','Vater',false,['RS_GROSS','RS_LAUTGETREU'],true,null],
['schule','Schule',false,['RS_GROSS'],true,[0]],
['Kinda','Kinder',false,['RS_LAUTGETREU'],true,null],
['Fahrat','Fahrrad',false,['RS_DOPPEL','RS_AUSLAUT'],true,null],
['Bal','Ball',false,['RS_DOPPEL'],true,null],
['Schuhle','Schule',false,['RS_DEHNUNG'],true,null],
['Schtift','Stift',false,['RS_SP_ST'],true,null],
['Apel','Apfel',false,['RS_LAUT_FEHLT'],false,null],
['Hnud','Hund',false,['RS_DREHER'],false,null],
['Mause','Mäuse',false,['RS_UMLAUT'],false,null],
['Mäuse','Mäuse',true,[],true,[]],   // NFD-Eingabe
```
(`null` = Stellen nicht geprüft.)
- [ ] **Step 2:** `node tests/schreibcheck.test.js` → FAIL.
- [ ] **Step 3:** Umsetzen. Codes werden unabhängig voneinander erkannt (mehrere möglich); `RS_LAUTGETREU` immer dann, wenn `lautgetreu` und nicht `ok` und der Unterschied nicht nur Groß/klein ist.
- [ ] **Step 4:** → grün.
- [ ] **Step 5: Commit** `feat: Schreibprüfung mit Rechtschreib-Fehlercodes`

### Task 6: BildWort-Werkzeug, Freigabe und Build-Einbettung

**Files:**
- Create: `tools/bildwort_holen.py`, `tools/bildwort_freigeben.py`, `assets/bildwort/manifest.json` (`{}`), `tests/bildwort_test.py`
- Modify: `build.py` (Bilder aus Wortliste einbetten), `core/base.js` (`LA.symbol` liest weiter `LA.data.symbole`, nur Kommentar), Info-Seite in `core/shell.js` (Namensnennung)

**Interfaces:**
- `python3 tools/bildwort_holen.py [--neu] [--nur id,id]`: liest alle `bild`-IDs aus `daten/woerter.json` und `daten/anlaute.json`; holt `https://symbole.urff.app/api/v1/symbols/<id>` (User-Agent `daz-lernapps-build`), nimmt `transparentPngUrl`, sonst `svgUrl`, sonst `imageUrl`; wandelt mit `convert -background none -density 192 <in> -resize 128x128 -strip -quality 80 <id>.webp` (bei > 8 KB erneut mit `-quality 60`; dann Meldung, nicht übernommen). Manifesteintrag wie lernapps (`id, revision, word, label, license, licenseUrl, attribution, source, imageUrl, file, changes, approved:false`). Existiert die ID nicht, Meldung „nicht gefunden: <id>“ mit den ersten drei Treffern aus `lookup?q=<wort>`.
- Schreibt `assets/bildwort/kontaktbogen.html`: je Kiste eine Tabelle Bild · Artikel+Wort (Artikelfarbe) · Mehrzahl · Silben · 🔊 (Web Speech) · ID; oben Anleitung „Bitte melden: abgelehnte IDs, falsche Artikel/Mehrzahl/Silben, falsch ausgesprochene Wörter“.
- `python3 tools/bildwort_freigeben.py --alle [--ausser id,id] --datum 2026-12-xx` setzt `approved: true` und `"freigabe": "<datum> (Kontaktbogen)"`; `--ablehnen id,id` setzt `approved: false, "abgelehnt": "<datum>"`.
- Build: Manifest-Feld `woerter: string[]` (oder `{"kisten": [...], "max": n}`) → eingebettet werden `LA_DATA.woerter` (nur diese Einträge) und `LA_DATA.symbole[bildId]` für freigegebene Bilder (`mime image/webp`). Nicht freigegebenes Bild: `HINWEIS`, Eintrag bekommt `bild: null`. Abbruch bei Bild > 8 KB oder Summe > 400 KB.

- [ ] **Step 1: Failing test** `tests/bildwort_test.py` (unittest, ohne Netz): Build mit Testmanifest (zwei Wörter, ein Bild freigegeben, eins nicht) → im erzeugten HTML genau ein `data:image/webp;base64`; das nicht freigegebene Wort hat `"bild": null`; Bild-Attrappe von 9 KB → `SystemExit`.
- [ ] **Step 2:** `python3 tests/bildwort_test.py` → FAIL.
- [ ] **Step 3:** Werkzeuge und Build-Änderung umsetzen. Info-Seite: „Bilder: symbole.urff.app (CC BY 4.0)“ und je Bild eine Zeile mit Änderungen, wie lernapps es für `symbole` schon tut.
- [ ] **Step 4:** `python3 tests/bildwort_test.py` → grün; `python3 tools/bildwort_holen.py --nur stift,schere` holt zwei Bilder, beide ≤ 8 KB (`ls -l assets/bildwort/*.webp`).
- [ ] **Step 5: Commit** `feat: BildWort-Werkzeug, Kontaktbogen, Freigabe, Einbettung als WebP`

### Task 7: Wortliste Stufe 1 und Anlauttabelle (Inhalt)

**Files:**
- Modify: `daten/woerter.json` (≈ 300 Einträge)
- Create: `daten/anlaute.json`, `dist/texte/woerterliste.txt` (vom Test erzeugt)
- Test: `tests/woerter.test.js` (läuft jetzt gegen die echte Liste)

**Inhalt (Vorgaben):**
- Kisten K0–K7 nach DAZ-LERNAPPS.md B2: je Kiste N1 20–25 und N2 15–25 Einträge; Beispielwörter aus B2 sind Pflicht. Dazu für W1/W3/W5/W8: 40 Verben (Präsens, Partizip, Hilfsverb, trennbar), 20 Adjektive, Funktionswörter `ich du er sie es wir ihr` und Präpositionen `in auf unter neben hinter vor zwischen über an` (`wortart: 'funktion'`, `bild` nur wenn BildWort eines hat, z. B. `neben`, `hinter`, `zwischen`).
- Wortgruppen: `schwein`, `alkohol`, `feste_religioes` (in K0–K7 nur `schwein` relevant).
- `haeufigkeit` 1 für die ersten 6 Wörter jeder Kiste (Paket 1 in N1).
- `anlaute.json`: `{ "A": "apfel", "B": "ball", … }` für alle 26 Buchstaben plus `Ä Ö Ü Sch Ch Ei Au Eu` – Wörter mit eindeutigem, hörbarem Anlaut und vorhandenem BildWort-Bild (bei X/Y: Wort mit Laut im Wort, im Kontaktbogen markiert).

- [ ] **Step 1:** Liste erstellen; für jedes `bild` mit `python3 tools/bildwort_holen.py` die ID prüfen (fehlende IDs korrigieren oder `bild: null`).
- [ ] **Step 2:** `node tests/woerter.test.js` → grün (Schema, Silben, Plural, Verbformen, jedes `bild` im Manifest). Der Test schreibt `dist/texte/woerterliste.txt` (eine Zeile je Eintrag: `der Stift – die Stifte – Stift – K2 – N1`).
- [ ] **Step 3:** `python3 tools/bildwort_holen.py` → Kontaktbogen.
- [ ] **Step 4: Commit** `feat(daten): Wortliste Stufe 1 (K0–K7, Werkstätten), Anlauttabelle`
- [ ] **Step 5: FREIGABE-HALT.** Den Nutzer bitten, `assets/bildwort/kontaktbogen.html` und `dist/texte/woerterliste.txt` zu prüfen. Erst nach Antwort `tools/bildwort_freigeben.py` ausführen, Korrekturen in `woerter.json` übernehmen, Tests erneut grün, Commit `chore: Bildfreigabe <datum>`. Tasks 8–12 dürfen während des Wartens weiterlaufen (sie testen mit Attrappenbildern); Task 13 braucht die Freigabe.

### Task 8: Komponenten Wortkarte und Silben

**Files:**
- Create: `core/components/wordcard.{js,css}`, `core/components/syllables.{js,css}`, `tests/e2e_komponenten.js` (Testseite `tests/lib/komponenten.html`, die Kern + Komponenten direkt aus `core/` lädt)

**Interfaces:**
- `LA.Silben.render(silben: string[], modus: 'boegen'|'farben'|'aus') → HTMLElement` (Bögen als SVG-Unterstrich je Silbe; Farben über `--silbe-1/2` im Wechsel).
- `new LA.WordCard(host, {id, silben='boegen', rueckseite=true, zeigeWort=true, onTap?})` → Methoden `flip()`, `setValue(id)`, `getValue() → id`, `cover(on: boolean)`, `highlight(teil: 'artikel'|'wort'|null)`, `destroy()`. Vorderseite: Bild (`LA.symbol`), Artikel in Artikelfarbe + Symbol, Wort in Silben, 🔊 (spricht `label(id)`), 🐢 (`speakSlow`). Rückseite: Dreifach-Bild, `die <Plural>`, Beispielsatz. Ohne Bild: großes Wort statt Bild. `aria-label` = `label(id)`.

- [ ] **Step 1: Failing E2E test** (`node tests/e2e_komponenten.js`): Karte `schere` zeigt Text „die“ mit Klasse `art-f` und Symbol ▲, Silben „Sche|re“ als zwei Elemente, nach `flip()` Text „die Scheren“ und 3 Bilder; `aria-label` = „die Schere“; Karte ohne Bild zeigt das Wort in ≥ 36 px.
- [ ] **Step 2:** → FAIL. **Step 3:** umsetzen. **Step 4:** → grün, Bildschirmfotos `tests/screenshots/komponenten_*` in 1024×768 und 768×1024 ansehen.
- [ ] **Step 5: Commit** `feat(komponenten): Wortkarte und Silbendarstellung`

### Task 9: Komponente Ziehen und Ablegen (`dropzones`)

**Files:**
- Create: `core/components/dropzones.{js,css}`; Test erweitert `tests/e2e_komponenten.js`

**Interfaces:**
- `new LA.DropZones(host, {items: [{id, el}], zones: [{id, el, max?: number}], onDrop?(itemId, zoneId), onChange?(state)})`; `getValue() → {[itemId]: zoneId|null}`, `setValue(state)`, `lock()`, `highlight(zoneId)`, `animateTo(itemId, zoneId) → Promise`, `destroy()`.
- Bedienung: Pointer-Ziehen (mit `setPointerCapture`, `touch-action:none` auf Items); Antippen eines Items wählt es aus (Rahmen), Antippen einer Zone legt es ab; Tastatur: Tab auf Item, Enter/Leertaste wählt, Pfeiltasten wechseln Zone, Enter legt ab, Escape bricht ab. Zone mit `max` erreicht → Ablage abgelehnt, Item springt zurück.

- [ ] **Step 1: Failing tests:** dieselbe Ablage (Item `stift` → Zone `der`) gelingt per Ziehen, per Antippen-Antippen und per Tastatur, jeweils `getValue()` = `{stift:'der'}`; Multitouch: zwei Items gleichzeitig ziehen ohne Fehler; Seite scrollt beim Ziehen nicht (`window.scrollY` unverändert).
- [ ] **Step 2–4:** FAIL → umsetzen → grün (Chromium und `--webkit`).
- [ ] **Step 5: Commit** `feat(komponenten): Ziehen und Ablegen mit Antippen- und Tastatur-Alternative`

### Task 10: Komponente Bildschirmtastatur (`keyboard`)

**Files:**
- Create: `core/components/keyboard.{js,css}`; Test erweitert `tests/e2e_komponenten.js`

**Interfaces:**
- `new LA.Keyboard(host, {layout: 'anlaut'|'abc'|'vorgabe', buchstaben?: string[], ablenker?: number, gross: 'auto'|'immer', maxLen=20, onInput?(text), onOk(text)})`; Eigenschaft `text`; `clear()`, `mark('ok'|'again'|'')`, `markStellen(indices: number[])` (orange unterstreichen), `lock()`, `destroy()`.
- `anlaut`: Tasten mit Buchstabe + kleinem Bild aus `LA_DATA.anlaute` (Build bettet `daten/anlaute.json` und dessen Bilder ein, wenn das Manifest die Komponente `keyboard` nennt). `abc`: QWERTZ ohne Bilder, Zeile mit `ä ö ü ß`. `vorgabe`: nur Buchstaben des Zielworts + `ablenker` zufällige, gemischt. Taste ⇧ für Großbuchstaben; `gross:'auto'` = erster Buchstabe groß vorbelegt, wenn das Zielwort ein Nomen ist (die App setzt das über `buchstaben`/Option `ersterGross: true`). Löschtaste ⌫, OK-Taste ✓.
- Kein `input`/`textarea` im DOM; Anzeigefeld ist ein `div` mit `role="textbox" aria-readonly="true"` und `inputmode="none"`. Physische Tastatur (PC/Tafel) tippt mit (keydown-Buchstaben, Backspace, Enter).

- [ ] **Step 1: Failing tests:** Tippen „S“,„t“,„i“,„f“,„t“, ✓ → `onOk('Stift')`; ⌫ löscht; physische Tasten ergeben denselben Text; im DOM gibt es kein fokussierbares Texteingabefeld (`page.$$('input,textarea')` leer); `vorgabe` mit `buchstaben: [...'Hund']`, `ablenker: 2` zeigt genau 6 Buchstabentasten; Tastenfläche ≥ 48×48 px in 768×1024.
- [ ] **Step 2–4:** FAIL → umsetzen → grün.
- [ ] **Step 5: Commit** `feat(komponenten): Bildschirmtastatur mit Anlauttabelle`

### Task 11: Komponente Satzstreifen (`sentencestrip`)

**Files:**
- Create: `core/components/sentencestrip.{js,css}`; Test erweitert `tests/e2e_komponenten.js`

**Interfaces:**
- Consumes: `LA.DropZones` (Task 9), `Karte` aus `LA.grammatik` (Task 3).
- `new LA.SentenceStrip(host, {karten: Karte[], satzzeichen?: '.'|'?'|'!', platz2=true, ende=false, onChange?(order)})`; `getValue() → number[]` (Kartenindizes in gelegter Reihenfolge, nur vollständige Reihe, sonst `null`); `setValue(order)`, `highlightPlatz(2|'ende')`, `wackeln(kartenIndex)`, `lock()`, `destroy()`.
- Darstellung: Kartenvorrat (gemischt, Reihenfolge per Seed) oben, Positionsleiste mit `karten.length` Plätzen unten; Platz 2 mit gelbem Rahmen und Ziffer „2“ (`platz2`), letzter Platz mit Markierung „Ende“ (`ende`); Verbkarten (`verb`, `verb2`) gelb oval, `frage` grün, `konj` grau, übrige weiß.

- [ ] **Step 1: Failing test:** Karten aus Task 3 (`Ali|spielt|heute|Fußball`) per Antippen in Reihenfolge `heute, spielt, Ali, Fußball` legen → `getValue()` = `[2,1,0,3]`; Karte `spielt` hat Klasse `kt-verb`; Platz 2 trägt Klasse `platz2`.
- [ ] **Step 2–4:** FAIL → umsetzen → grün.
- [ ] **Step 5: Commit** `feat(komponenten): Satzstreifen mit Platz 2 und Satzende`

### Task 12: Regal für DaZ

**Files:**
- Modify: `core/index_template.html`, `build.py` (`build_index`, `link_data`), `core/link.js`
- Create: `tests/e2e_regal.js` (neu nach Vorbild lernapps, gegen `z0_demo` und zwei Attrappen-Manifeste `tests/fixtures/regal/k2/manifest.json`, `w1/manifest.json` ohne gebaute Datei)

**Interfaces:**
- Manifest-Feld `regal: 'themen'|'sprache'` (Voreinstellung aus dem Kürzel: `k…` → themen, `w…` → sprache). Kinderansicht: erste Wahl **Niveau** (zwei große Knöpfe mit lila/grauer Eule und 🔊 „Ich lerne Deutsch neu.“ / „Ich kann schon Deutsch.“), gemerkt auf dem Gerät; dann Kacheln in zwei Bereichen „Themen“ und „Sprache“; Links tragen `?profil=n1|n2`. `index.html#kinder=n1` öffnet direkt. Lehrkraftansicht: Tabelle ohne Heftspalte, mit Spalten Bereich, Niveau, Wortanzahl; Klasse als Filter. Link-Generator bietet `profil` N1/N2 und `nichtleser`.

- [ ] **Step 1: Failing E2E test:** Niveauwahl N1 → Link der Demo-Kachel endet auf `profil=n1`; Attrappe `k2` erscheint ausgegraut unter „Themen“, `w1` unter „Sprache“; Lehrkraftansicht hat keine Spalte „Heft“; keine Netzzugriffe.
- [ ] **Step 2–4:** FAIL → umsetzen → `python3 build.py --index && node tests/e2e_regal.js` grün.
- [ ] **Step 5: Commit** `feat(regal): DaZ-Regal mit Niveauwahl und Bereichen Themen/Sprache`

### Task 13: Demo-App `z0_demo` und Gesamttest

**Files:**
- Create: `apps/z0_demo/{manifest.json,texts.json,app.js,app.css,tasks.test.js,README.md}`, `tests/e2e_z0_demo.js`, `tests/e2e_learningview.js`, `tests/e2e_baukasten.js`, `tests/baukasten.test.js` (die drei letzten nach lernapps-Vorbild, Ziel-App `z0_demo`)
- Modify: `test.sh` (zusätzlich `node tests/woerter.test.js`, `node tests/grammatik.test.js`, `node tests/schreibcheck.test.js`)

**Interfaces:**
- Consumes: alles aus Tasks 2–11.
- Manifest: `"id":"z0","file":"z0_demo.html","title":"Demo: Schulsachen","index":true,"regal":"themen","klassen":[1,2,3,4],"bereich":"Sprechen und Zuhören · Schreiben · Sprache untersuchen","components":["cover","wordcard","syllables","dropzones","keyboard"],"woerter":{"kisten":["k2"],"max":20}`; Lernwege `["F","S"]`; Stufen = Wortpakete 1–3 + 4 „alle Wörter“.
- Modi (B1-Nummern in Klammern):
  - `hoeren` „Hör genau“ (2) – `answerType:'choice'` mit Bildknöpfen; 3 Bilder N1 / 6 N2; `nichtleser:true`; Fehler `WORT_VERWECHSELT`; H1: 2 Bilder + langsam vorlesen; H2: richtiges Bild hervorheben, `label` vorlesen.
  - `artikel` „Der, die oder das?“ (7) – `dropzones` mit drei Garagen; Antwort Genus; Fehler `ART_GENUS` mit Richtung im Protokoll (`err:['ART_GENUS'], data.richtung:'m>f'`); `nichtleser:true`.
  - `merkwort` „Merkwort“ (10) – Ablauf ansehen → Knopf „Ich habe es mir gemerkt“ → `cover(true)` → `keyboard` (N1 `vorgabe` mit 2 Ablenkern, N2 `abc`) → `schreibcheck.pruefe`; orange Stellen über `markStellen`; Fehlercodes `RS_*`; `nichtleser:false`.
- Lob nennt das Wort mit Artikel („Richtig! Das ist die Schere.“). Leitner je Wort (`LA.engine.Leitner`, Schlüssel = Wort-ID) speist die Auswahl: 60 % Fächer 1–2, 40 % Fächer 3–5, sobald ≥ 6 Karten im Kasten sind.

- [ ] **Step 1: Failing tests** `apps/z0_demo/tasks.test.js`: je Modus × Stufe × Lernweg 10 000 Aufgaben – Lösung im Paket der Stufe, Ablenker gleiche Wortart und ohne Bild-Doppel, keine Lösung zweimal pro Runde (Runde N1 5, N2 8), Artikel-Lösung = `genus` der Wortliste, Prüffunktion: `check(artikel-Aufgabe 'stift', 'f')` → `{ok:false, errorCode:'ART_GENUS'}`, `check(merkwort 'Hund', 'Hunt')` → `errorCode:'RS_AUSLAUT'`.
- [ ] **Step 2: Failing E2E** `tests/e2e_z0_demo.js` (Chromium + `--webkit`, Netz blockiert): je Modus eine Runde mit richtig/falsch/Hilfe 1/Hilfe 2; N1 liest automatisch vor (nachgebildete Sprachausgabe wie lernapps-Test); **ohne Stimme** und mit `?nichtleser=1&profil=n1` ist `hoeren` lösbar und `merkwort` ausgeblendet; Speichern/Neuladen; Lehrkraftbereich (Zahnrad 3 s + Rechenaufgabe) zeigt Einstufung und „Weiter üben in“; Export-Datei mit Typ `ggs-daz-export`; Import einer Datei mit `lp:'Fuchs'` ergibt N2; Info-Seite nennt „symbole.urff.app (CC BY 4.0)“; Bildschirmfotos in 4 Formaten ohne Überlappung.
- [ ] **Step 3:** `./test.sh z0_demo` → FAIL.
- [ ] **Step 4:** App umsetzen; Texte nur mit Formulierungen aus DAZ-LERNAPPS.md Anhang 2.
- [ ] **Step 5:** `./test.sh z0_demo --shots --webkit`, `node tests/e2e_learningview.js --webkit`, `node tests/e2e_baukasten.js`, `node tests/baukasten.test.js`, `python3 build.py --all --scorm` → alles grün; `ls -l dist/z0_demo.html` < 700 KB; Bildschirmfotos ansehen und nachbessern.
- [ ] **Step 6:** README-Abschnitt „Stand Auftrag 0“ mit offenen Punkten; `docs/kern_abgleich.md` vollständig.
- [ ] **Step 7: Commit** `feat: Demo-App z0 (Hör genau, Der/die/das, Merkwort) und Gesamttest`

---

## Reihenfolge

Task 1 → 2 → 3 → 4 → 5 → 6 → 7 (Freigabe-Halt; 8–12 laufen parallel weiter) → 8 → 9 → 10 → 11 → 12 → 13 (nach Freigabe).
