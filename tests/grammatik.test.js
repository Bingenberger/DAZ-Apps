/* DaZ: neu – Tests des Grammatik-Moduls (DAZ-LERNAPPS.md T3.2, T13.2): node tests/grammatik.test.js */
'use strict';
const assert = require('assert');
const path = require('path');
globalThis.LA_DATA = { manifest: {}, texts: {}, assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'grammatik.js'].forEach(f => require(path.join(__dirname, '..', 'core', f)));
const G = globalThis.LA.grammatik;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };

const BALL = { wort: 'Ball', wortart: 'nomen', genus: 'm', plural: 'Bälle', plMuster: '¨e' };
const SCHERE = { wort: 'Schere', wortart: 'nomen', genus: 'f', plural: 'Scheren', plMuster: 'n' };
const KIND = { wort: 'Kind', wortart: 'nomen', genus: 'n', plural: 'Kinder', plMuster: 'er' };
const AUTO = { wort: 'Auto', wortart: 'nomen', genus: 'n', plural: 'Autos', plMuster: 's' };
const HEFT = { wort: 'Heft', wortart: 'nomen', genus: 'n', plural: 'Hefte', plMuster: 'e' };
const SPIELEN = { wort: 'spielen', wortart: 'verb', praesens: ['spiele', 'spielst', 'spielt', 'spielen', 'spielt', 'spielen'], partizip: 'gespielt', hilfsverb: 'haben' };
const LAUFEN = { wort: 'laufen', wortart: 'verb', praesens: ['laufe', 'läufst', 'läuft', 'laufen', 'lauft', 'laufen'], partizip: 'gelaufen', hilfsverb: 'sein' };

test('bildePlural: alle Muster', () => {
  const PL = [['Stift', 'e', 'Stifte'], ['Katze', 'n', 'Katzen'], ['Frau', 'en', 'Frauen'], ['Kind', 'er', 'Kinder'], ['Auto', 's', 'Autos'], ['Lehrer', '0', 'Lehrer'],
    ['Ball', '¨e', 'Bälle'], ['Haus', '¨er', 'Häuser'], ['Vater', '¨0', 'Väter'], ['Maus', '¨e', 'Mäuse'], ['Buch', '¨er', 'Bücher'], ['Apfel', '¨0', 'Äpfel'],
    ['Stuhl', '¨e', 'Stühle'], ['Mutter', '¨0', 'Mütter'], ['Bruder', '¨0', 'Brüder'], ['Zahn', '¨e', 'Zähne']];
  for (const [w, m, p] of PL) assert.strictEqual(G.bildePlural(w, m), p, w + ' ' + m);
});
test('artikel: Tabelle', () => {
  const ART = [['m', 'nom', 'best', 'der'], ['m', 'akk', 'best', 'den'], ['m', 'dat', 'best', 'dem'], ['f', 'dat', 'best', 'der'], ['n', 'akk', 'unbest', 'ein'],
    ['m', 'akk', 'unbest', 'einen'], ['pl', 'dat', 'best', 'den'], ['pl', 'nom', 'unbest', ''], ['f', 'akk', 'kein', 'keine'], ['m', 'dat', 'kein', 'keinem'],
    ['f', 'nom', 'best', 'die'], ['n', 'nom', 'best', 'das'], ['n', 'dat', 'unbest', 'einem'], ['f', 'dat', 'unbest', 'einer'], ['pl', 'akk', 'kein', 'keine'], ['pl', 'dat', 'kein', 'keinen']];
  for (const [g, k, a, r] of ART) assert.strictEqual(G.artikel(g, k, a), r, [g, k, a].join(' '));
});
test('adjEndung: schwach, gemischt, stark', () => {
  const T = [['m', 'nom', 'best', 'e'], ['m', 'akk', 'best', 'en'], ['f', 'nom', 'best', 'e'], ['n', 'nom', 'unbest', 'es'], ['m', 'nom', 'unbest', 'er'],
    ['m', 'akk', 'unbest', 'en'], ['f', 'dat', 'unbest', 'en'], ['pl', 'nom', 'best', 'en'], ['m', 'nom', 'ohne', 'er'], ['n', 'dat', 'ohne', 'em'], ['pl', 'nom', 'ohne', 'e']];
  for (const [g, k, a, r] of T) assert.strictEqual(G.adjEndung(g, k, a), r, [g, k, a].join(' '));
});
test('np: Nominalgruppen', () => {
  const NP = [[BALL, { kasus: 'akk', art: 'unbest', adj: 'rot' }, 'einen roten Ball'], [SCHERE, { kasus: 'dat' }, 'der Schere'],
    [KIND, { kasus: 'dat', zahl: 'pl' }, 'den Kindern'], [AUTO, { kasus: 'dat', zahl: 'pl' }, 'den Autos'], [HEFT, { art: 'unbest', adj: 'blau' }, 'ein blaues Heft'],
    [BALL, {}, 'der Ball'], [BALL, { zahl: 'pl' }, 'die Bälle'], [SCHERE, { art: 'kein', kasus: 'akk' }, 'keine Schere'], [BALL, { zahl: 'pl', art: 'unbest' }, 'Bälle']];
  for (const [e, o, r] of NP) assert.strictEqual(G.np(e, o), r, r);
});
test('konj und perfekt', () => {
  assert.deepStrictEqual([0, 1, 2, 3, 4, 5].map(p => G.konj(SPIELEN, p)), SPIELEN.praesens);
  assert.strictEqual(G.konj(LAUFEN, 2), 'läuft');
  assert.deepStrictEqual(G.perfekt(SPIELEN, 0), ['habe', 'gespielt']);
  assert.deepStrictEqual(G.perfekt(LAUFEN, 2), ['ist', 'gelaufen']);
  assert.deepStrictEqual(G.perfekt(LAUFEN, 3), ['sind', 'gelaufen']);
});

const K = (text, rolle) => ({ text, rolle });
test('Satzstellung: Beispiele aus dem Plan', () => {
  const s = [K('Ali', 'subj'), K('spielt', 'verb'), K('heute', 'zeit'), K('Fußball', 'obj')];
  for (const o of [[0, 1, 2, 3], [2, 1, 0, 3], [3, 1, 0, 2]]) assert.deepStrictEqual(G.pruefeStellung(s, o, 'aussage'), { ok: true }, o.join());
  assert.strictEqual(G.pruefeStellung(s, [0, 2, 1, 3], 'aussage').errorCode, 'V2_FEHLT');
  assert.strictEqual(G.pruefeStellung(s, [2, 0, 1, 3], 'aussage').errorCode, 'INVERSION_FEHLT');
  assert.strictEqual(G.pruefeStellung(s, [0, 2, 3, 1], 'aussage').errorCode, 'V_ENDE_HS');
  const kl = [K('Ali', 'subj'), K('will', 'verb'), K('Fußball', 'obj'), K('spielen', 'verb2')];
  assert.deepStrictEqual(G.pruefeStellung(kl, [0, 1, 2, 3], 'aussage'), { ok: true });
  assert.strictEqual(G.pruefeStellung(kl, [0, 1, 3, 2], 'aussage').errorCode, 'KLAMMER_OFFEN');
  const ns = [K('weil', 'konj'), K('ich', 'subj'), K('krank', 'adv'), K('bin', 'verb')];
  assert.deepStrictEqual(G.pruefeStellung(ns, [0, 1, 2, 3], 'ns'), { ok: true });
  assert.strictEqual(G.pruefeStellung(ns, [0, 1, 3, 2], 'ns').errorCode, 'NS_VERB');
  const jn = [K('Spielt', 'verb'), K('Ali', 'subj'), K('Fußball', 'obj')];
  assert.deepStrictEqual(G.pruefeStellung(jn, [0, 1, 2], 'jn'), { ok: true });
  assert.strictEqual(G.pruefeStellung(jn, [1, 0, 2], 'jn').errorCode, 'FRAGE_STELLUNG');
  const w = [K('Wo', 'frage'), K('wohnt', 'verb'), K('Lea', 'subj')];
  assert.deepStrictEqual(G.pruefeStellung(w, [0, 1, 2], 'w'), { ok: true });
  assert.strictEqual(G.pruefeStellung(w, [2, 1, 0], 'w').errorCode, 'FRAGE_STELLUNG');
});
test('stellungen: zulässige Reihenfolgen', () => {
  const s = [K('Ali', 'subj'), K('spielt', 'verb'), K('heute', 'zeit'), K('Fußball', 'obj')];
  const st = G.stellungen(s, 'aussage').map(o => o.join(''));
  assert.deepStrictEqual(st.sort(), ['0123', '2103', '3102']);   // Vorfeld frei; Mittelfeld in Vorlagenreihenfolge oder Zeit vor Rest; Subjekt vorn oder direkt nach dem Verb (K3)
  for (const o of G.stellungen(s, 'aussage')) assert.ok(G.pruefeStellung(s, o, 'aussage').ok);
});
test('Satzstellung: 100+ Sätze', () => {
  const SUBJ = ['Ali', 'Lea', 'Mira', 'Jonas', 'Elif'], VERB = [['spielt', 'Fußball'], ['malt', 'ein Haus'], ['liest', 'ein Buch'], ['isst', 'einen Apfel'], ['trinkt', 'Milch']];
  const ZEIT = ['heute', 'morgen', 'jetzt', 'am Montag', 'oft'];
  let rows = 0;
  for (let i = 0; i < 25; i++) {
    const [v, o] = VERB[i % 5];
    const s = [K(SUBJ[Math.floor(i / 5)], 'subj'), K(v, 'verb'), K(ZEIT[(i + 2) % 5], 'zeit'), K(o, 'obj')];
    const cases = [[[0, 1, 2, 3], null], [[2, 1, 0, 3], null], [[0, 2, 1, 3], 'V2_FEHLT'], [[2, 0, 1, 3], 'INVERSION_FEHLT'], [[0, 2, 3, 1], 'V_ENDE_HS']];
    for (const [ord, code] of cases) {
      const r = G.pruefeStellung(s, ord, 'aussage');
      if (code) assert.strictEqual(r.errorCode, code, s.map(k => k.text).join(' ') + ' ' + ord.join());
      else assert.deepStrictEqual(r, { ok: true }, ord.join());
      rows++;
    }
  }
  assert.ok(rows >= 100);
});

/* ---------- Satzvorlagen (T3.2) ---------- */
const W = { ball: BALL, schere: SCHERE, kind: KIND, heft: HEFT, auto: AUTO, spielen: SPIELEN,
  liegen: { wort: 'liegen', wortart: 'verb', praesens: ['liege', 'liegst', 'liegt', 'liegen', 'liegt', 'liegen'], partizip: 'gelegen', hilfsverb: 'haben' },
  tisch: { wort: 'Tisch', wortart: 'nomen', genus: 'm', plural: 'Tische', merkmale: ['moebel'] },
  ranzen: { wort: 'Ranzen', wortart: 'nomen', genus: 'm', plural: 'Ranzen', merkmale: ['tragbar'] } };
['ball', 'schere', 'heft', 'auto'].forEach(id => { W[id] = Object.assign({ merkmale: ['tragbar'] }, W[id]); });
W.kind = Object.assign({ merkmale: ['belebt'] }, KIND);
const BRAUCHE = { id: 'ich_brauche', typ: 'aussage', teile: [{ rolle: 'subj', text: 'ich' }, { rolle: 'verb', text: 'brauche' }, { rolle: 'obj', slot: 'n', kasus: 'akk', art: 'unbest' }],
  slots: { n: { wortart: 'nomen', merkmale: ['tragbar'] } } };
test('satz: Akkusativ, großer Anfang, Satzzeichen, Karten = Satzglieder', () => {
  const s = G.satz(BRAUCHE, { n: 'ball' }, W);
  assert.strictEqual(s.text, 'Ich brauche einen Ball.');
  assert.deepStrictEqual(s.karten, [{ text: 'ich', rolle: 'subj' }, { text: 'brauche', rolle: 'verb' }, { text: 'einen Ball', rolle: 'obj', slot: 'n' }]);
  assert.strictEqual(G.satz(BRAUCHE, { n: 'schere' }, W).text, 'Ich brauche eine Schere.');
  assert.strictEqual(G.satz(BRAUCHE, { n: 'heft' }, W).text, 'Ich brauche ein Heft.');
});
test('satz: Verb richtet sich nach der Zahl, Zahlwort ohne Artikel, Präposition mit Verschmelzung, Wahlwort', () => {
  const ZWEI = { id: 'zwei', typ: 'aussage', ende: '.', teile: [{ rolle: 'subj', slot: 'n', kasus: 'nom', art: 'ohne', zahl: 'pl', zahlwort: 'zwei' },
    { rolle: 'verb', verb: 'liegen', nach: 'n' }, { rolle: 'ort', slot: 'o', praep: 'auf', kasus: 'dat', art: 'best' }],
    slots: { n: { wortart: 'nomen', merkmale: ['tragbar'] }, o: { wortart: 'nomen', nur: ['tisch', 'heft'] } } };
  assert.strictEqual(G.satz(ZWEI, { n: 'ball', o: 'tisch' }, W).text, 'Zwei Bälle liegen auf dem Tisch.');
  const LIEGT = Object.assign({}, ZWEI, { teile: [{ rolle: 'subj', slot: 'n', kasus: 'nom', art: 'best' }, { rolle: 'verb', verb: 'liegen', nach: 'n' }, { rolle: 'ort', slot: 'o', praep: 'in', kasus: 'dat', art: 'best' }],
    slots: { n: { wortart: 'nomen', merkmale: ['tragbar'] }, o: { wortart: 'nomen', nur: ['ranzen', 'heft'] } } });
  assert.strictEqual(G.satz(LIEGT, { n: 'schere', o: 'ranzen' }, W).text, 'Die Schere liegt im Ranzen.');
  const LEG = { id: 'leg', typ: 'imp', ende: '.', teile: [{ rolle: 'verb', text: 'leg' }, { rolle: 'obj', slot: 'n', kasus: 'akk', art: 'best' }, { rolle: 'ort', slot: 'o', praep: 'in', kasus: 'akk', art: 'best' }],
    slots: { n: { wortart: 'nomen', merkmale: ['tragbar'] }, o: { wortart: 'nomen', nur: ['ranzen', 'heft'] } } };
  assert.strictEqual(G.satz(LEG, { n: 'heft', o: 'ranzen' }, W).text, 'Leg das Heft in den Ranzen.');
  assert.strictEqual(G.satz(LEG, { n: 'ball', o: 'heft' }, W).text, 'Leg den Ball ins Heft.');
  const MAL = { id: 'mal', typ: 'imp', ende: '.', teile: [{ rolle: 'verb', text: 'mal' }, { rolle: 'obj', slot: 'n', kasus: 'akk', art: 'best' }, { rolle: 'adv', slot: 'f' }],
    slots: { n: { wortart: 'nomen', merkmale: ['tragbar'] }, f: { werte: ['blau', 'rot'] } } };
  assert.strictEqual(G.satz(MAL, { n: 'auto', f: 'rot' }, W).text, 'Mal das Auto rot.');
  const WO = { id: 'wo', typ: 'w', ende: '?', teile: [{ rolle: 'frage', text: 'wo' }, { rolle: 'verb', text: 'ist' }, { rolle: 'subj', slot: 'n', kasus: 'nom', art: 'best' }], slots: { n: { wortart: 'nomen' } } };
  assert.strictEqual(G.satz(WO, { n: 'kind' }, W).text, 'Wo ist das Kind?');
});
test('Verb-Slots: Imperativ mit Präfix am Ende, 3. Person', () => {
  const W = { ankreuzen: { wort: 'ankreuzen', wortart: 'verb', praesens: ['kreuze', 'kreuzt', 'kreuzt', 'kreuzen', 'kreuzt', 'kreuzen'], trennbar: 'an', imperativ: 'kreuze an' },
    einkreisen: { wort: 'einkreisen', wortart: 'verb', praesens: ['kreise', 'kreist', 'kreist', 'kreisen', 'kreist', 'kreisen'], trennbar: 'ein', imperativ: 'kreise ein' },
    lesen: { wort: 'lesen', wortart: 'verb', praesens: ['lese', 'liest', 'liest', 'lesen', 'lest', 'lesen'], trennbar: false, imperativ: 'lies' },
    schneiden: { wort: 'schneiden', wortart: 'verb', praesens: ['schneide', 'schneidest', 'schneidet', 'schneiden', 'schneidet', 'schneiden'], trennbar: false, imperativ: 'schneide' },
    bild: { wort: 'Bild', wortart: 'nomen', genus: 'n', plural: 'Bilder' }, satz: { wort: 'Satz', wortart: 'nomen', genus: 'm', plural: 'Sätze' }, wort: { wort: 'Wort', wortart: 'nomen', genus: 'n', plural: 'Wörter' } };
  const imp = { id: 'i', typ: 'imp', teile: [{ rolle: 'verb', slot: 'v', form: 'imp' }, { rolle: 'obj', slot: 'n', kasus: 'akk', art: 'best' }], slots: { v: { wortart: 'verb' }, n: { wortart: 'nomen' } } };
  const s1 = G.satz(imp, { v: 'ankreuzen', n: 'bild' }, W);
  assert.strictEqual(s1.text, 'Kreuze das Bild an.');
  assert.deepStrictEqual(s1.karten.map(k => k.text), ['kreuze', 'das Bild', 'an']);
  assert.deepStrictEqual(s1.karten.map(k => k.rolle), ['verb', 'obj', 'verb2']);
  assert.strictEqual(s1.karten[0].slot, 'v');
  assert.strictEqual(G.satz(imp, { v: 'lesen', n: 'satz' }, W).text, 'Lies den Satz.');
  const aus = { id: 'a', typ: 'aussage', teile: [{ rolle: 'subj', text: 'das Kind' }, { rolle: 'verb', slot: 'v', form: '3' }], slots: { v: { wortart: 'verb' } } };
  assert.strictEqual(G.satz(aus, { v: 'schneiden' }, W).text, 'Das Kind schneidet.');
  const aus2 = { id: 'b', typ: 'aussage', teile: [{ rolle: 'subj', text: 'das Kind' }, { rolle: 'verb', slot: 'v', form: '3' }, { rolle: 'obj', slot: 'n', kasus: 'akk', art: 'best' }], slots: { v: { wortart: 'verb' }, n: { wortart: 'nomen' } } };
  assert.strictEqual(G.satz(aus2, { v: 'einkreisen', n: 'wort' }, W).text, 'Das Kind kreist das Wort ein.');
  const k = s1.karten;
  assert.deepStrictEqual(G.pruefeStellung(k, [0, 1, 2], 'imp'), { ok: true });
  assert.strictEqual(G.pruefeStellung(k, [1, 0, 2], 'imp').errorCode, 'V2_FEHLT');
  assert.strictEqual(G.pruefeStellung(k, [0, 2, 1], 'imp').errorCode, 'KLAMMER_OFFEN');
  assert.deepStrictEqual(G.stellungen(k, 'imp'), [[0, 1, 2]]);
  const b = G.belegungen(imp, Object.keys(W), W);
  assert.ok(b.length === 4 * 3 && b.every(x => W[x.v].wortart === 'verb' && W[x.n].wortart === 'nomen'));
});
test('K1: Verbformen ich/du/3pl, Adjektiv und Funktionswort im Slot, Satzzeichen an der Karte, Hauptsatz vor weil', () => {
  const W = { heissen: { wort: 'heißen', wortart: 'verb', praesens: ['heiße', 'heißt', 'heißt', 'heißen', 'heißt', 'heißen'], trennbar: false },
    streiten: { wort: 'streiten', wortart: 'verb', praesens: ['streite', 'streitest', 'streitet', 'streiten', 'streitet', 'streiten'], trennbar: false },
    froh: { wort: 'froh', wortart: 'adjektiv' }, muede: { wort: 'müde', wortart: 'adjektiv' }, hallo: { wort: 'hallo', wortart: 'funktion' } };
  const ich = { id: 'a', typ: 'aussage', teile: [{ rolle: 'subj', text: 'ich' }, { rolle: 'verb', slot: 'n', form: 'ich' }, { rolle: 'obj', slot: 'x' }], slots: { n: { wortart: 'verb' }, x: { werte: ['Lea'] } } };
  assert.strictEqual(G.satz(ich, { n: 'heissen', x: 'Lea' }, W).text, 'Ich heiße Lea.');
  const wie = { id: 'w', typ: 'w', teile: [{ rolle: 'frage', text: 'wie' }, { rolle: 'verb', slot: 'n', form: 'du' }, { rolle: 'subj', text: 'du' }], slots: { n: { wortart: 'verb' } } };
  assert.strictEqual(G.satz(wie, { n: 'heissen' }, W).text, 'Wie heißt du?');
  const pl = { id: 'p', typ: 'aussage', teile: [{ rolle: 'subj', text: 'die Kinder' }, { rolle: 'verb', slot: 'n', form: '3pl' }], slots: { n: { wortart: 'verb' } } };
  assert.strictEqual(G.satz(pl, { n: 'streiten' }, W).text, 'Die Kinder streiten.');
  const bin = { id: 'b', typ: 'aussage', teile: [{ rolle: 'subj', text: 'ich' }, { rolle: 'verb', text: 'bin' }, { rolle: 'obj', slot: 'n' }], slots: { n: { wortart: 'adjektiv' } } };
  const s = G.satz(bin, { n: 'froh' }, W);
  assert.strictEqual(s.text, 'Ich bin froh.');
  assert.deepStrictEqual(s.karten.map(k => k.text), ['ich', 'bin', 'froh']);
  const gruss = { id: 'g', typ: 'aussage', ende: '!', teile: [{ rolle: 'adv', slot: 'n', zeichen: ',' }, { rolle: 'subj', slot: 'x' }], slots: { n: { wortart: 'funktion' }, x: { werte: ['Lea'] } } };
  const g = G.satz(gruss, { n: 'hallo', x: 'Lea' }, W);
  assert.strictEqual(g.text, 'Hallo, Lea!');
  assert.strictEqual(g.karten[0].text, 'hallo,');
  const weil = { id: 'weil', typ: 'ns', vor: 'ich bin {n},', teile: [{ rolle: 'konj', text: 'weil' }, { rolle: 'subj', text: 'ich' }, { rolle: 'adv', text: 'viel' }, { rolle: 'verb', text: 'spiele' }], slots: { n: { wortart: 'adjektiv', nur: ['muede'] } } };
  const w = G.satz(weil, { n: 'muede' }, W);
  assert.strictEqual(w.text, 'Ich bin müde, weil ich viel spiele.');
  assert.strictEqual(w.vor, 'Ich bin müde,');
  assert.deepStrictEqual(w.karten.map(k => k.text), ['weil', 'ich', 'viel', 'spiele']);
  assert.ok(G.pruefeStellung(w.karten, [0, 1, 2, 3], 'ns').ok);
  assert.strictEqual(G.pruefeStellung(w.karten, [0, 1, 3, 2], 'ns').errorCode, 'NS_VERB');
  assert.deepStrictEqual(G.belegungen(weil, Object.keys(W), W), [{ n: 'muede' }]);
});

test('Final K1: weil-Satz – Pronomen-Subjekt direkt nach weil; Nominal-Subjekt darf im Mittelfeld wandern', () => {
  const k = t => t.split('|').map(x => { const [rolle, text] = x.split(':'); return { rolle, text }; });
  const a = k('konj:weil|subj:ich|adv:wenig|verb:schlafe');
  assert.ok(G.pruefeStellung(a, [0, 1, 2, 3], 'ns').ok);
  assert.ok(!G.pruefeStellung(a, [0, 2, 1, 3], 'ns').ok, 'weil wenig ich schlafe');
  const b = k('konj:weil|adv:heute|subj:mein Geburtstag|verb:ist');
  assert.ok(G.pruefeStellung(b, [0, 1, 2, 3], 'ns').ok);
  assert.ok(G.pruefeStellung(b, [0, 2, 1, 3], 'ns').ok, 'weil mein Geburtstag heute ist');
});

test('belegungen: Bedingungen über merkmale, nur, ohne, Mehrzahl; verschiedene Wörter je Slot', () => {
  const ids = Object.keys(W);
  assert.deepStrictEqual(G.belegungen(BRAUCHE, ids, W).map(b => b.n).sort(), ['auto', 'ball', 'heft', 'ranzen', 'schere']);
  const ZWEI = { teile: [{ rolle: 'subj', slot: 'n', kasus: 'nom', art: 'ohne', zahl: 'pl' }, { rolle: 'ort', slot: 'o', praep: 'auf', kasus: 'dat', art: 'best' }],
    slots: { n: { wortart: 'nomen', merkmale: ['tragbar'], ohne: ['ranzen'] }, o: { wortart: 'nomen', nur: ['tisch', 'heft'] } } };
  const bs = G.belegungen(ZWEI, ids, W);
  assert.ok(bs.every(b => b.n !== b.o && b.n !== 'ranzen'));
  assert.strictEqual(bs.length, 4 * 2 - 1);                           // heft auf heft fällt weg
  const PL = { teile: [{ rolle: 'subj', slot: 'n', kasus: 'nom', art: 'best', zahl: 'pl' }], slots: { n: { wortart: 'nomen' } } };
  const W2 = Object.assign({}, W, { geld: { wort: 'Geld', wortart: 'nomen', genus: 'n', nurEinzahl: true } });
  assert.ok(!G.belegungen(PL, Object.keys(W2), W2).some(b => b.n === 'geld'), 'Mehrzahl nur bei Nomen mit Mehrzahl');
  const F = { teile: [{ rolle: 'adv', slot: 'f' }], slots: { f: { werte: ['blau', 'rot'] } } };
  assert.deepStrictEqual(G.belegungen(F, ids, W), [{ f: 'blau' }, { f: 'rot' }]);
});
test('Satzstellung: Subjekt nicht vorn → direkt nach dem Verb (K3: „In der zweiten Stunde haben Sport wir.“ ist falsch)', () => {
  const s = [K('in der zweiten Stunde', 'zeit'), K('haben', 'verb'), K('wir', 'subj'), K('Sport', 'obj')];
  assert.deepStrictEqual(G.pruefeStellung(s, [0, 1, 2, 3], 'aussage'), { ok: true });
  assert.deepStrictEqual(G.pruefeStellung(s, [2, 1, 0, 3], 'aussage'), { ok: true });
  assert.strictEqual(G.pruefeStellung(s, [0, 1, 3, 2], 'aussage').errorCode, 'INVERSION_FEHLT');
  const w = [K('wo', 'frage'), K('ist', 'verb'), K('die Lehrerin', 'subj'), K('jetzt', 'zeit')];
  assert.deepStrictEqual(G.pruefeStellung(w, [0, 1, 2, 3], 'w'), { ok: true });
  assert.strictEqual(G.pruefeStellung(w, [0, 1, 3, 2], 'w').errorCode, 'FRAGE_STELLUNG');
  const jn = [K('hast', 'verb'), K('du', 'subj'), K('einen Stift', 'obj')];
  assert.strictEqual(G.pruefeStellung(jn, [0, 2, 1], 'jn').errorCode, 'FRAGE_STELLUNG');
  const kl = [K('ein Bild', 'obj'), K('will', 'verb'), K('Lea', 'subj'), K('malen', 'verb2')];
  assert.deepStrictEqual(G.pruefeStellung(kl, [0, 1, 2, 3], 'aussage'), { ok: true }, 'Ein Bild will Lea malen.');
});
test('K5: Artikel mein in Nominativ, Akkusativ, Dativ und Mehrzahl; weh (verb2) am Satzende', () => {
  const E = (wort, genus, plural) => ({ wort, genus, plural, wortart: 'nomen' });
  assert.strictEqual(G.np(E('Kopf', 'm', 'Köpfe'), { kasus: 'nom', art: 'mein' }), 'mein Kopf');
  assert.strictEqual(G.np(E('Kopf', 'm', 'Köpfe'), { kasus: 'akk', art: 'mein' }), 'meinen Kopf');
  assert.strictEqual(G.np(E('Nase', 'f', 'Nasen'), { kasus: 'nom', art: 'mein' }), 'meine Nase');
  assert.strictEqual(G.np(E('Knie', 'n', 'Knie'), { kasus: 'nom', art: 'mein' }), 'mein Knie');
  assert.strictEqual(G.np(E('Hand', 'f', 'Hände'), { kasus: 'akk', art: 'mein', zahl: 'pl' }), 'meine Hände');
  assert.strictEqual(G.np(E('Arm', 'm', 'Arme'), { kasus: 'dat', art: 'mein' }), 'meinem Arm');
  const K = (text, rolle) => ({ text, rolle });
  const s = [K('mein Knie', 'subj'), K('tut', 'verb'), K('weh', 'verb2')];
  assert.deepStrictEqual(G.pruefeStellung(s, [0, 1, 2], 'aussage'), { ok: true });
  assert.ok(!G.pruefeStellung(s, [0, 2, 1], 'aussage').ok, 'Mein Knie weh tut.');
  const h = [K('heute', 'zeit'), K('tut', 'verb'), K('mein Knie', 'subj'), K('weh', 'verb2')];
  assert.deepStrictEqual(G.pruefeStellung(h, [0, 1, 2, 3], 'aussage'), { ok: true });
  assert.strictEqual(G.pruefeStellung(h, [0, 1, 3, 2], 'aussage').errorCode, 'KLAMMER_OFFEN', 'Heute tut weh mein Knie.');
});
test('grammatik: festes Adjektiv in der Nominalgruppe (K11)', () => {
  const W = { kreis: { wort: 'Kreis', wortart: 'nomen', genus: 'm', plural: 'Kreise' }, dreieck: { wort: 'Dreieck', wortart: 'nomen', genus: 'n', plural: 'Dreiecke' },
    ball: BALL, klein: { wort: 'klein', wortart: 'adjektiv' }, gross: { wort: 'groß', wortart: 'adjektiv' }, rot: { wort: 'rot', wortart: 'adjektiv' } };
  const das = { id: 'd', typ: 'aussage', teile: [{ rolle: 'subj', text: 'das' }, { rolle: 'verb', text: 'ist' }, { rolle: 'obj', slot: 'n', kasus: 'nom', art: 'unbest', adj: 'klein' }], slots: { n: { wortart: 'nomen' } } };
  assert.strictEqual(G.satz(das, { n: 'kreis' }, W).text, 'Das ist ein kleiner Kreis.');
  assert.strictEqual(G.satz(das, { n: 'dreieck' }, W).text, 'Das ist ein kleines Dreieck.');
  const male = { id: 'm', typ: 'aussage', teile: [{ rolle: 'subj', text: 'ich' }, { rolle: 'verb', text: 'male' }, { rolle: 'obj', slot: 'n', kasus: 'akk', art: 'unbest', adj: 'gross' }], slots: { n: { wortart: 'nomen' } } };
  const m = G.satz(male, { n: 'kreis' }, W);
  assert.strictEqual(m.text, 'Ich male einen großen Kreis.');
  assert.deepStrictEqual(m.karten.map(k => k.text), ['ich', 'male', 'einen großen Kreis']);
  const der = { id: 'r', typ: 'aussage', teile: [{ rolle: 'subj', slot: 'n', kasus: 'nom', art: 'best', adj: 'gross' }, { rolle: 'verb', text: 'ist' }, { rolle: 'obj', slot: 'f' }], slots: { n: { wortart: 'nomen' }, f: { wortart: 'adjektiv', nur: ['rot'] } } };
  assert.strictEqual(G.satz(der, { n: 'ball', f: 'rot' }, W).text, 'Der große Ball ist rot.');
  const pl = { id: 'p', typ: 'aussage', teile: [{ rolle: 'subj', text: 'hier' }, { rolle: 'verb', text: 'liegen' }, { rolle: 'obj', slot: 'n', art: 'ohne', zahl: 'pl', adj: 'rot' }], slots: { n: { wortart: 'nomen' } } };
  assert.strictEqual(G.satz(pl, { n: 'ball' }, W).text, 'Hier liegen rote Bälle.');
});
test('pluralFehler / pluralFehlformen (DaZ W2: gemeinsam für Kisten und Mehrzahl-Werkstatt)', () => {
  assert.strictEqual(G.pluralFehler('Bälle', BALL), null);
  assert.strictEqual(G.pluralFehler('Balle', BALL), 'PL_UMLAUT');
  assert.strictEqual(G.pluralFehler('Balls', BALL), 'PL_S_UEBER');
  assert.strictEqual(G.pluralFehler('Kinderen', KIND), 'PL_DOPPELT');
  assert.strictEqual(G.pluralFehler('Kindern', KIND), 'PL_DOPPELT');
  assert.strictEqual(G.pluralFehler('Scheres', SCHERE), 'PL_S_UEBER');
  assert.strictEqual(G.pluralFehler('Kinde', KIND), 'PL_ENDUNG');
  assert.strictEqual(G.pluralFehler('Heften', HEFT), 'PL_ENDUNG', 'Heft + -en: eine falsche Endung');
  assert.strictEqual(G.pluralFehler('Autoss', AUTO), 'PL_DOPPELT');
  assert.strictEqual(G.pluralFehler('Bällen', BALL), 'PL_ENDUNG', 'Final W2: Umlaut + eine Endung ist nicht doppelt');
  assert.strictEqual(G.pluralFehler('Äpfeln', { wort: 'Apfel', genus: 'm', plural: 'Äpfel', plMuster: '¨0' }), 'PL_ENDUNG');
  assert.strictEqual(G.pluralFehler('Mäusen', { wort: 'Maus', genus: 'f', plural: 'Mäuse', plMuster: '¨e' }), 'PL_ENDUNG');
  const BUS = { wort: 'Bus', genus: 'm', plural: 'Busse', plMuster: 'x' };
  for (let i = 0; i < 20; i++) assert.ok(!G.pluralFehlformen(BUS, { shuffle: a => a.slice().sort(() => (i % 3) - 1) }).includes('Busen'), 'Final W2: nie „Busen“');
  assert.strictEqual(G.pluralFehler('bälle', BALL), 'RS_GROSS');
  const rng = { shuffle: a => a.slice() };
  for (const e of [BALL, SCHERE, KIND, AUTO, HEFT, { wort: 'Lehrer', genus: 'm', plural: 'Lehrer', plMuster: '0' }, { wort: 'Knie', genus: 'n', plural: 'Knie', plMuster: '0' }]) {
    const f = G.pluralFehlformen(e, rng);
    assert.strictEqual(f.length, 2, e.wort + ': zwei Fehlformen ' + f);
    assert.ok(f.every(x => x !== e.plural && /^PL_/.test(G.pluralFehler(x, e))), e.wort + ': ' + f);
  }
});
console.log(n + ' Tests bestanden (Grammatik).');
