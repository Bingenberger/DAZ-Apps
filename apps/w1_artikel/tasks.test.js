/* DaZ: neu – Generator- und Prüffunktions-Tests der Artikel-Werkstatt W1 (DAZ-LERNAPPS.md B3 W1, T13): node apps/w1_artikel/tasks.test.js
   Je Übung × Stufe × Lernweg viele Aufgaben: Lösung passt zur Wortliste, Fehlercodes nach Anhang 1, Kisten-Filter mit Rückfall. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const manifest = require('./manifest.json');
const alle = JSON.parse(fs.readFileSync(path.join(root, 'daten', 'woerter.json'), 'utf8'));
const woerter = Object.fromEntries(manifest.woerter.map(id => [id, Object.assign({}, alle[id], { bild: alle[id].bild || null })]));
globalThis.LA_DATA = { manifest, woerter, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'grammatik.js', 'woerter.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require('./app.js');
const LA = globalThis.LA;
const W1 = LA.app.W1;
const N = 10000;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const placeholder = s => /\{\w+\}/.test(s);
const LPS = ['F', 'S'];
const levelsOf = (modeId, lp) => LA.engine.levels(manifest, modeId, lp).map(l => l.id);
const setze = app => { LA.profiles.root = { settings: { app } }; };
const zuruecksetzen = () => { LA.profiles.root = null; };
const mode = id => LA.app.modes[id];

/* ---------- Wortauswahl ---------- */
test('Manifest: genau 80 Wörter mit Bild, alle aus den Kisten K0–K7', () => {
  const mitBild = manifest.woerter.filter(id => alle[id].bild);
  assert.strictEqual(mitBild.length, 80);
  for (const id of mitBild) assert.ok(alle[id].kisten.some(k => /^k[0-7]$/.test(k)), id + ' aus K0–K7');
  for (const id of manifest.woerter) assert.strictEqual(alle[id].wortart, 'nomen', id);
});

test('Garagen je Stufe', () => {
  assert.deepStrictEqual(W1.garagen(1), ['m', 'f']);
  assert.deepStrictEqual(W1.garagen(2), ['m', 'f', 'n']);
  assert.deepStrictEqual(W1.garagen(3), ['m', 'f', 'n', 'pl']);
  assert.deepStrictEqual(W1.garagen(4), ['ein', 'eine']);
  assert.deepStrictEqual(W1.garagen(5), ['kein', 'keine']);
  assert.deepStrictEqual(W1.SYM, { m: '●', f: '▲', n: '■', pl: '◆' });
});

test('Wortvorrat: nur Nomen mit Bild; N1 nur Kernwortschatz', () => {
  for (const lp of LPS) for (let level = 1; level <= 5; level++) {
    const p = W1.pool(lp, level);
    assert.ok(p.length >= 8, lp + level + ': ' + p.length);
    for (const id of p) assert.ok(woerter[id].bild, id + ' mit Bild');
    if (lp === 'F') assert.ok(p.every(id => woerter[id].niveau === 1), 'N1 nur Niveau 1');
  }
});

/* ---------- Garagen-Spiel ---------- */
for (const lp of LPS) for (const level of levelsOf('garagen', lp)) {
  test('Garagen-Spiel Stufe ' + level + ' ' + lp + ': ' + N + ' Aufgaben', () => {
    const rng = LA.rng.mulberry32(level * 31 + lp.length);
    let pl = 0;
    for (let i = 0; i < N; i++) {
      const t = mode('garagen').generate(level, lp, rng), e = woerter[t.data.id];
      assert.ok(W1.garagen(level).includes(t.solution), 'Lösung ist eine Garage: ' + t.solution);
      assert.ok(t.key && t.prompt && !placeholder(t.prompt));
      for (const h of t.hints) assert.ok(h.text && !placeholder(h.text), h.text);
      if (t.data.zahl === 'pl') { pl++; assert.ok(!e.nurEinzahl, 'Mehrzahl nur mit Mehrzahl'); assert.strictEqual(t.solution, 'pl'); }
      else if (level <= 3) assert.strictEqual(t.solution, e.genus);
      if (level !== 3) assert.ok(!e.nurMehrzahl && e.genus, 'ohne Genus nur in Stufe 3');
      if (level === 1) assert.notStrictEqual(e.genus, 'n', 'Stufe 1 ohne Neutrum');
      if (level === 4) assert.strictEqual(t.solution, e.genus === 'f' ? 'eine' : 'ein');
      if (level === 5) assert.strictEqual(t.solution, e.genus === 'f' ? 'keine' : 'kein');
    }
    if (level === 3) assert.ok(pl / N >= 0.25 && pl / N <= 0.4, 'Anteil Mehrzahl ' + (pl / N).toFixed(3));
    else assert.strictEqual(pl, 0);
  });
}

test('Garagen-Spiel: keine Wiederholung in einer Runde', () => {
  for (const lp of LPS) for (const level of levelsOf('garagen', lp)) for (let s = 0; s < 200; s++) {
    const size = lp === 'F' ? 5 : 8;
    const r = new LA.engine.Round({ appId: 'w1', modeId: 'garagen', mode: mode('garagen'), level, lp, size, rng: LA.rng.mulberry32(s + 1) });
    const seen = new Set();
    for (let i = 0; i < size; i++) { const t = r.next(); assert.ok(!seen.has(t.data.id), level + lp + ' doppelt ' + t.data.id); seen.add(t.data.id); r.submit(t.solution); }
  }
});

test('Garagen-Spiel: Prüfung mit Fehlercodes', () => {
  const g = mode('garagen'), rng = LA.rng.mulberry32(1);
  const stift = g.make('stift', 2, 'S', rng);
  assert.deepStrictEqual(g.check(stift, 'm'), { ok: true });
  assert.deepStrictEqual(g.check(stift, 'f'), { ok: false, errorCode: 'ART_GENUS', data: { richtung: 'f>m' } });
  const stifte = g.make('stift', 3, 'S', rng, 'pl');
  assert.strictEqual(stifte.solution, 'pl');
  assert.strictEqual(g.check(stifte, 'm').errorCode, 'ART_PL');
  assert.strictEqual(g.check(g.make('schere', 3, 'S', rng, 'sg'), 'pl').errorCode, 'ART_PL');
  const ein = g.make('stift', 4, 'S', rng);
  assert.deepStrictEqual(g.check(ein, 'eine'), { ok: false, errorCode: 'ART_UNBEST', data: { richtung: 'eine>ein' } });
  assert.strictEqual(g.check(g.make('schere', 5, 'S', rng), 'kein').errorCode, 'ART_UNBEST');
});

test('Garagen-Spiel: Lob und Hilfe 2 nennen das Wort mit Artikel', () => {
  const g = mode('garagen'), rng = LA.rng.mulberry32(2);
  const t = g.make('schere', 2, 'F', rng);
  assert.strictEqual(g.praise(t), 'Richtig! Das ist die Schere.');
  assert.strictEqual(t.hints.find(x => x.stage === 2).text, 'Das heißt: die Schere.');
  assert.strictEqual(t.say, 'Schere', 'vorgelesen wird nur das Wort');
  const pl = g.make('stift', 3, 'S', rng, 'pl');
  assert.strictEqual(g.praise(pl), 'Richtig! Das sind die Stifte.');
  assert.strictEqual(pl.say, 'Stifte');
  assert.strictEqual(g.praise(g.make('schere', 4, 'S', rng)), 'Richtig! Das ist eine Schere.');
  assert.strictEqual(g.praise(g.make('apfel', 5, 'S', rng)), 'Richtig! Das ist kein Apfel.');
});

/* ---------- Kisten-Filter (Review Focus 1) ---------- */
test('Kisten-Filter: nur Wörter der Kiste, Rückfall bei zu wenigen', () => {
  setze({ kiste: 'k6' });
  const p = W1.pool('S', 2);
  assert.ok(p.length >= 4 && p.every(id => woerter[id].kisten.includes('k6')), 'nur K6: ' + p.join(','));
  setze({ kiste: 'k0' });
  for (const id of Object.keys(LA.app.modes)) {
    const m = mode(id);
    if (!m.generate) continue;
    for (const lp of LPS) for (const level of levelsOf(id, lp)) {
      const rng = LA.rng.mulberry32(level);
      for (let i = 0; i < 200; i++) assert.ok(m.generate(level, lp, rng).solution != null, id + level + lp);
    }
  }
  zuruecksetzen();
});

console.log(n + ' Tests bestanden (w1_artikel).');
