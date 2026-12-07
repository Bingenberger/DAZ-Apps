/* DaZ: neu – Tests der Mehrzahl-Werkstatt W2 (DAZ-LERNAPPS.md B3 W2, T13): node apps/w2_mehrzahl/tasks.test.js
   Abnahme: jedes Nomen der Wortliste hat genau ein Pluralmuster oder ist nur Einzahl/nur Mehrzahl, plural == bildePlural; Wortvorrat; Häuser und Stufen;
   Mehrzahl bauen mit Codes; Zählform; Muster-Regeln; Übungen je Stufe × Lernweg (Lösung richtig, Fehlercodes aus Anhang 1). */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const alle = JSON.parse(fs.readFileSync(path.join(root, 'daten', 'woerter.json'), 'utf8'));
const manifest = require('./manifest.json');
const woerter = Object.fromEntries(manifest.woerter.map(id => [id, Object.assign({}, alle[id], { bild: alle[id].bild || null })]));
globalThis.LA_DATA = { manifest, woerter, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), fs.existsSync(path.join(__dirname, 'texts.json')) ? require('./texts.json') : {}), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'grammatik.js', 'woerter.js', 'schreibcheck.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require('./data.js');
const LA = globalThis.LA, W2 = LA.w2, G = LA.grammatik;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const CODES = /^(PL_ENDUNG|PL_UMLAUT|PL_S_UEBER|PL_DOPPELT|ART_PL|WORT_VERWECHSELT|RS_GROSS)$/;
const kisten = fs.readdirSync(path.join(root, 'daten', 'kisten')).map(f => JSON.parse(fs.readFileSync(path.join(root, 'daten', 'kisten', f), 'utf8')));

/* ---------- Abnahme und Wortvorrat ---------- */
test('Abnahme: jedes Nomen der Wortliste hat genau ein Pluralmuster oder ist nur Einzahl/nur Mehrzahl; plural == bildePlural(wort, muster)', () => {
  const MUSTER = ['e', 'en', 'n', 'er', 's', '0', '¨e', '¨er', '¨0', 'x'];
  for (const [id, e] of Object.entries(alle).filter(([, x]) => x.wortart === 'nomen')) {
    const markiert = !!e.nurEinzahl + !!e.nurMehrzahl;
    if (markiert) { assert.strictEqual(markiert, 1, id + ': nur Einzahl und nur Mehrzahl'); assert.ok(!e.plMuster || e.nurMehrzahl, id + ': nur Einzahl mit Muster'); continue; }
    assert.ok(MUSTER.includes(e.plMuster), id + ': Muster ' + e.plMuster);
    assert.ok(e.plural, id + ': Mehrzahl fehlt');
    if (e.plMuster !== 'x') assert.strictEqual(e.plural, G.bildePlural(e.wort, e.plMuster), id);
  }
});
test('Wortvorrat: Nomen mit Bild und Mehrzahl, nie Mehrfach-Bild oder ohne Mehrzahl einer Kiste, keine zwei Wörter mit gleichem Bild, ≥ 90 und ≤ 110 Wörter', () => {
  const raus = new Set(kisten.flatMap(k => (k.bildMehrere || []).concat(k.ohneMehrzahl || [])));
  const ids = manifest.woerter;
  assert.ok(ids.length >= 90 && ids.length <= 110, ids.length + ' Wörter (Dateigröße < 1 MB)');
  for (const id of ids) {
    const e = alle[id];
    assert.ok(e && e.wortart === 'nomen' && e.bild && e.plural && !e.nurEinzahl && !e.nurMehrzahl, id);
    assert.ok(!raus.has(id), id + ': Mehrfach-Bild oder ohne Mehrzahl in einer Kiste');
    assert.ok(e.plural !== e.wort || e.plMuster === '0', id);
  }
  const bilder = ids.map(id => alle[id].bild);
  assert.strictEqual(new Set(bilder).size, bilder.length, 'gleiches Bild doppelt');
  assert.ok(!ids.includes('morgen'), 'Morgen/Morgen (Tageszeit) verwirrt');
});
test('Häuser: jedes Wort genau ein Haus (Muster x: keins); jedes Haus hat N1-Wörter (Niveau 1), mindestens 6', () => {
  for (const id of manifest.woerter) {
    const hs = W2.haus(id);
    if (alle[id].plMuster === 'x') { assert.strictEqual(hs, null, id); continue; }
    assert.ok(W2.HAEUSER.includes(hs), id + ': ' + hs);
    assert.strictEqual(W2.bau(id, W2.endung(id), W2.mitUmlaut(id)), alle[id].plural, id + ': Bauen ergibt die Mehrzahl');
  }
  for (const hs of W2.HAEUSER) {
    const ws = manifest.woerter.filter(id => W2.haus(id) === hs);
    assert.ok(ws.length >= 6, hs + ': ' + ws.length);
    if (hs !== '0') assert.ok(ws.some(id => alle[id].niveau === 1), hs + ': ohne N1-Wort');
  }
});
test('Stufen: S2 nur -e/-(e)n ohne Umlaut, S3 + -er/-s, S4 + Umlaut, S5 alle; Muster x nur S1 und (mit Ausnahme) S5; jede Stufe füllt eine Runde N1 und N2', () => {
  const ids = manifest.woerter, n1 = ids.filter(id => alle[id].niveau === 1);
  assert.ok(ids.filter(id => W2.stufePasst(2, id)).every(id => ['e', 'n'].includes(W2.haus(id)) && !W2.mitUmlaut(id)));
  assert.ok(ids.filter(id => W2.stufePasst(3, id)).every(id => ['e', 'n', 'er', 's'].includes(W2.haus(id)) && !W2.mitUmlaut(id)));
  assert.ok(ids.filter(id => W2.mitUmlaut(id)).every(id => W2.stufePasst(4, id) && !W2.stufePasst(3, id)));
  assert.ok(!W2.stufePasst(4, 'lehrer') && W2.stufePasst(5, 'lehrer'), 'keine Endung ohne Umlaut erst in S5');
  assert.ok(W2.stufePasst(1, 'bus') && !W2.stufePasst(4, 'bus') && !W2.stufePasst(5, 'bus') && W2.stufePasst(5, 'bus', true));
  for (const lv of [1, 2, 3]) assert.ok(n1.filter(id => W2.stufePasst(lv, id)).length >= 8, 'N1 S' + lv);
  for (const lv of [1, 2, 3, 4, 5]) assert.ok(ids.filter(id => W2.stufePasst(lv, id)).length >= 8, 'N2 S' + lv);
});
test('Mehrzahl bauen und prüfen: Kinderen → PL_DOPPELT, Balle → PL_UMLAUT, Balls → PL_S_UEBER, Hunden → PL_ENDUNG; Umlaut nur, wo möglich', () => {
  assert.deepStrictEqual(W2.pruefeForm(W2.bau('ball', 'e', true), 'ball'), { ok: true });
  assert.strictEqual(W2.pruefeForm(W2.bau('kind', 'en', false), 'kind').errorCode, 'PL_ENDUNG');
  assert.strictEqual(W2.pruefeForm('Kinderen', 'kind').errorCode, 'PL_DOPPELT');
  assert.strictEqual(W2.pruefeForm(W2.bau('ball', 'e', false), 'ball').errorCode, 'PL_UMLAUT');
  assert.strictEqual(W2.pruefeForm(W2.bau('ball', 's', false), 'ball').errorCode, 'PL_S_UEBER');
  assert.strictEqual(W2.pruefeForm(W2.bau('hund', 'en', false), 'hund').errorCode, 'PL_ENDUNG');
  assert.strictEqual(W2.pruefeForm(W2.bau('hund', 'e', true), 'hund').errorCode, 'PL_UMLAUT', 'Umlaut zu viel');
  assert.ok(!W2.umlautMoeglich('stift') && W2.umlautMoeglich('ball') && W2.umlautMoeglich('maus'));
  for (const id of manifest.woerter) if (W2.mitUmlaut(id)) assert.ok(W2.umlautMoeglich(id), id);
});
test('Zählform: ein Apfel, drei Äpfel, zwei Lehrer, fünf Kinder', () => {
  assert.strictEqual(W2.zaehl(1, 'apfel'), 'ein Apfel');
  assert.strictEqual(W2.zaehl(3, 'apfel'), 'drei Äpfel');
  assert.strictEqual(W2.zaehl(2, 'lehrer'), 'zwei Lehrer');
  assert.strictEqual(W2.zaehl(5, 'kind'), 'fünf Kinder');
  assert.strictEqual(W2.zaehl(1, 'katze'), 'eine Katze');
});
test('Muster-Regeln: jede Regel hat ≥ 4 regelmäßige Wörter im Vorrat; Ausnahmen echt (Haus ≠ Regel)', () => {
  for (const r of W2.REGELN) {
    const ws = manifest.woerter.filter(id => { const v = W2.regelVon(id); return v && v.regel === r.id; });
    const regel = ws.filter(id => !W2.regelVon(id).ausnahme), aus = ws.filter(id => W2.regelVon(id).ausnahme);
    assert.ok(regel.length >= 4, r.id + ': ' + regel.join(','));
    for (const id of regel) assert.strictEqual(W2.haus(id), r.haus, id);
    for (const id of aus) assert.notStrictEqual(W2.haus(id), r.haus, id);
  }
  assert.deepStrictEqual(W2.regelVon('katze'), { regel: 'e_die', ausnahme: false });
  assert.deepStrictEqual(W2.regelVon('auto'), { regel: 'vokal', ausnahme: false });
});

if (fs.existsSync(path.join(__dirname, 'app.js'))) require('./app.tests.js')(test, { LA, W2, G, alle, manifest, CODES, assert });
console.log(n + ' Tests bestanden (w2_mehrzahl).');
