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
  assert.deepStrictEqual(st.sort(), ['0123', '2103', '3102', '3120']);   // Vorfeld frei; Mittelfeld in Vorlagenreihenfolge oder Zeit vor Rest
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

console.log(n + ' Tests bestanden (Grammatik).');
