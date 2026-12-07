/* DaZ: neu – Tests der Adjektiv-Werkstatt W7 (DAZ-LERNAPPS.md B3 W7, T13): node apps/w7_adjektive/tasks.test.js
   Daten (Farben, Gegensatz-Paare, Steigerung, Merkmale der Rätsel-Nomen, Endungen) und Prüfung; Übungen je Stufe × Lernweg (app.tests.js). */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const alle = JSON.parse(fs.readFileSync(path.join(root, 'daten', 'woerter.json'), 'utf8'));
const manifest = require('./manifest.json');
const woerter = Object.fromEntries(manifest.woerter.map(id => [id, Object.assign({}, alle[id])]));
globalThis.LA_DATA = { manifest, woerter, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), fs.existsSync(path.join(__dirname, 'texts.json')) ? require('./texts.json') : {}), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'grammatik.js', 'woerter.js', 'schreibcheck.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require('./data.js');
const LA = globalThis.LA, W7 = LA.w7;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const CODES = /^(ADJ_GEGENSATZ|ADJ_STEIG|ADJ_ENDUNG|ADJ_ART_KONGR|WORT_VERWECHSELT)$/;

test('Wortliste: alle Adjektive und Nomen mit Bild; Farben, Paare, Merkmale nur aus dem Manifest', () => {
  for (const id of manifest.woerter) assert.ok(alle[id] && alle[id].bild, id);
  const ids = new Set(manifest.woerter);
  for (const f of W7.FARBEN) assert.ok(ids.has(f) && W7.FARBE_HEX[f], f);
  for (const [a, b] of W7.PAARE) assert.ok(ids.has(a) && ids.has(b), a + b);
  for (const [nom, mm] of Object.entries(W7.MERKMALE)) { assert.ok(ids.has(nom), nom); for (const x of mm) assert.ok(ids.has(x) && alle[x].wortart === 'adjektiv', nom + ':' + x); }
  for (const nom of W7.MAL_NOMEN) assert.ok(ids.has(nom) && alle[nom].wortart === 'nomen', nom);
  assert.deepStrictEqual(W7.FARBEN_N1, ['rot', 'blau', 'gelb', 'gruen', 'schwarz', 'weiss']);
});
test('Gegensätze: Paare symmetrisch, jedes Wort in genau einem Paar; N1-Paare nur Niveau 1 (≥ 5)', () => {
  const alleW = W7.PAARE.flat();
  assert.strictEqual(new Set(alleW).size, alleW.length);
  for (const [a, b] of W7.PAARE) { assert.strictEqual(W7.gegenteil(a), b); assert.strictEqual(W7.gegenteil(b), a); }
  assert.strictEqual(W7.gegenteil('rot'), null);
  const n1 = W7.paare('F');
  assert.ok(n1.length >= 5 && n1.every(([a, b]) => alle[a].niveau === 1 && alle[b].niveau === 1), JSON.stringify(n1));
  assert.ok(W7.paare('S').length >= 12);
});
test('Steigerung: groß – größer – am größten, kalt – kälter – am kältesten, leise – leiser – am leisesten, sauer – saurer – am sauersten; Komparativ wie Wortliste', () => {
  assert.deepStrictEqual(W7.steigerung('gross'), ['groß', 'größer', 'am größten']);
  assert.deepStrictEqual(W7.steigerung('kalt'), ['kalt', 'kälter', 'am kältesten']);
  assert.deepStrictEqual(W7.steigerung('leise'), ['leise', 'leiser', 'am leisesten']);
  assert.deepStrictEqual(W7.steigerung('sauer'), ['sauer', 'saurer', 'am sauersten']);
  assert.deepStrictEqual(W7.steigerung('neu'), ['neu', 'neuer', 'am neuesten']);
  assert.deepStrictEqual(W7.steigerung('duenn'), ['dünn', 'dünner', 'am dünnsten']);
  for (const id of W7.STEIGBAR) assert.strictEqual(W7.steigerung(id)[1], alle[id].komparativ, id);
});
test('Steigerung: Fehlformen nie richtig, verschieden, zwei je Stufe („am größer“, „am größesten“, „großer“, „mehr groß“)', () => {
  for (const id of W7.STEIGBAR) for (const st of [1, 2]) {
    const f = W7.steigFehler(id, st), richtig = W7.steigerung(id)[st];
    assert.strictEqual(f.length, 2, id + st);
    assert.ok(f.every(x => x !== richtig) && f[0] !== f[1], id + st + ': ' + f);
  }
  assert.ok(W7.steigFehler('gross', 2).includes('am größer'));
  assert.ok(W7.steigFehler('gross', 1).includes('großer'));
  assert.ok(!W7.steigFehler('neu', 2).includes('am neusten') && !W7.steigFehler('frueh', 2).includes('am frühsten'), 'Nebenformen sind richtig');
});
test('Rätsel-Merkmale: Rätsel mit zwei Merkmalen, je ≥ 9 (ohne relative Wörter); Ablenker erfüllen nie beide Merkmale', () => {
  const rng = LA.rng.mulberry32(3);
  const r = W7.raetsel(rng, 'S');
  assert.ok(r.merkmale.length === 2 && W7.MERKMALE[r.nomen].includes(r.merkmale[0]) && W7.MERKMALE[r.nomen].includes(r.merkmale[1]));
  assert.ok(W7.raetselNomen('S').length >= 9 && W7.raetselNomen('F').length >= 6);
  for (let i = 0; i < 300; i++) {
    const x = W7.raetsel(rng, 'S'), abl = W7.ablenkerNomen(x.nomen, x.merkmale, 2, rng);
    assert.strictEqual(abl.length, 2);
    for (const a of abl) assert.ok(!x.merkmale.every(m => W7.MERKMALE[a].includes(m)), x.nomen + ' ' + x.merkmale + ' / ' + a);
  }
});
test('Endungen: Das ist der rote Ball / Ich sehe einen roten Ball; falsche Endung eines anderen Genus/Artikels → ADJ_ART_KONGR, sonst ADJ_ENDUNG', () => {
  assert.strictEqual(W7.adjNp('ball', 'rot', 'nom', 'best'), 'der rote Ball');
  assert.strictEqual(W7.adjNp('ball', 'rot', 'akk', 'unbest'), 'einen roten Ball');
  assert.strictEqual(W7.adjNp('tasse', 'weiss', 'nom', 'unbest'), 'eine weiße Tasse');
  assert.strictEqual(W7.adjNp('auto', 'blau', 'akk', 'unbest'), 'ein blaues Auto');
  assert.deepStrictEqual(W7.pruefeEndung('e', 'ball', 'nom', 'best'), { ok: true });
  assert.strictEqual(W7.pruefeEndung('er', 'ball', 'nom', 'best').errorCode, 'ADJ_ART_KONGR');
  assert.strictEqual(W7.pruefeEndung('en', 'ball', 'nom', 'best').errorCode, 'ADJ_ENDUNG');
  assert.strictEqual(W7.pruefeEndung('es', 'ball', 'nom', 'unbest').errorCode, 'ADJ_ART_KONGR');
  assert.strictEqual(W7.pruefeEndung('em', 'auto', 'akk', 'unbest').errorCode, 'ADJ_ENDUNG');
  assert.ok(!W7.END_FARBEN.includes('lila') && !W7.END_FARBEN.includes('rosa'));
});

if (fs.existsSync(path.join(__dirname, 'app.js'))) require('./app.tests.js')(test, { LA, W7, alle, manifest, CODES, assert });
console.log(n + ' Tests bestanden (w7_adjektive).');
