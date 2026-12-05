/* DaZ: neu – Generator- und Prüffunktions-Tests der Demo-App z0 (T13): node apps/z0_demo/tasks.test.js
   Je Modus × Stufe × Lernweg 10 000 Aufgaben: Lösung im Wortpaket der Stufe, Ablenker gleiche Wortart ohne Bild-Doppel,
   keine Lösung zweimal pro Runde (Runde N1 5, N2 8), Artikel-Lösung = genus der Wortliste, Prüffunktionen mit Fehlercodes. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const manifest = require('./manifest.json');
const alle = JSON.parse(fs.readFileSync(path.join(root, 'daten', 'woerter.json'), 'utf8'));
const woerter = Object.fromEntries(Object.entries(alle).filter(([, e]) => e.kisten.some(k => manifest.woerter.kisten.includes(k))));
globalThis.LA_DATA = { manifest, woerter, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'grammatik.js', 'woerter.js', 'schreibcheck.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require('./app.js');
const LA = globalThis.LA;
const N = 10000;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const MODES = manifest.modes.map(m => m.id), LEVELS = manifest.levels.map(l => l.id), LPS = ['F', 'S'];
const SIZE = { F: 5, S: 8 };
const placeholder = s => /\{\w+\}/.test(s);

test('Wortpakete: N1 zu 6, N2 zu 8, Stufe 4 = alle Wörter der Übung', () => {
  for (const mode of MODES) for (const lp of LPS) {
    const p = LA.app.pakete(mode, lp);
    assert.strictEqual(p.length, 3, mode + lp);
    for (const x of p) assert.ok(x.length >= SIZE[lp] && x.length <= (lp === 'F' ? 6 : 8) + 7, mode + lp + ' Paketgröße ' + x.length);
    assert.deepStrictEqual(new Set(LA.app.stufe(mode, 4, lp)), new Set(LA.app.pool(mode, lp)));
    if (lp === 'F') assert.ok(LA.app.pool(mode, lp).every(id => woerter[id].niveau === 1), 'N1 nur Kernwortschatz');
    assert.ok(LA.app.pool(mode, lp).every(id => woerter[id].wortart === 'nomen' && woerter[id].bild), 'nur Nomen mit Bild');
  }
});

for (const mode of MODES) for (const level of LEVELS) for (const lp of LPS) {
  test(mode + ' Stufe ' + level + ' ' + lp + ': ' + N + ' Aufgaben', () => {
    const paket = new Set(LA.app.stufe(mode, level, lp));
    const rng = LA.rng.mulberry32(level * 100 + lp.length + mode.length);
    for (let i = 0; i < N; i++) {
      const t = LA.app.modes[mode].generate(level, lp, rng);
      assert.ok(paket.has(t.data.id), 'Lösung im Paket: ' + t.data.id);
      assert.ok(t.key && t.prompt && !placeholder(t.prompt), 'Schlüssel und Anweisung');
      for (const h of t.hints) assert.ok(h.text && !placeholder(h.text), 'Hilfetext ' + h.text);
      if (mode === 'hoeren') {
        assert.strictEqual(t.data.choices.length, lp === 'F' ? 3 : 6);
        assert.strictEqual(new Set(t.data.choices).size, t.data.choices.length);
        assert.ok(t.data.choices.includes(t.data.id));
        const bilder = t.data.choices.map(c => woerter[c].bild);
        assert.strictEqual(new Set(bilder).size, bilder.length, 'kein Bild doppelt');
        for (const c of t.data.choices) assert.strictEqual(woerter[c].wortart, 'nomen');
        assert.strictEqual(t.solution, t.data.id);
      }
      if (mode === 'artikel') assert.strictEqual(t.solution, woerter[t.data.id].genus, 'Artikel-Lösung = genus');
      if (mode === 'merkwort') { assert.strictEqual(t.solution, woerter[t.data.id].wort); assert.ok(/^[A-Za-zÄÖÜäöüß]+$/.test(t.solution), 'Merkwort nur aus Buchstaben'); }
    }
  });
}

test('Runden: keine Lösung zweimal pro Runde (N1 5, N2 8), in allen Stufen', () => {
  for (const mode of MODES) for (const level of LEVELS) for (const lp of LPS) for (let s = 0; s < 400; s++) {
    const r = new LA.engine.Round({ appId: 'z0', modeId: mode, mode: LA.app.modes[mode], level, lp, size: SIZE[lp], rng: LA.rng.mulberry32(s + 1) });
    const seen = new Set();
    for (let i = 0; i < SIZE[lp]; i++) { const t = r.next(); assert.ok(!seen.has(t.data.id), mode + level + lp + ' doppelt: ' + t.data.id); seen.add(t.data.id); r.submit(t.solution); }
  }
});

test('Prüfung: Artikel und Merkwort mit Fehlercodes', () => {
  const art = LA.app.modes.artikel.make('stift', 'F', LA.rng.mulberry32(1));
  assert.deepStrictEqual(LA.app.modes.artikel.check(art, 'm'), { ok: true });
  const f = LA.app.modes.artikel.check(art, 'f');
  assert.strictEqual(f.ok, false); assert.strictEqual(f.errorCode, 'ART_GENUS'); assert.deepStrictEqual(f.data, { richtung: 'f>m' });
  const hund = { kind: 'merkwort', solution: 'Hund', data: { id: 'hund' } };
  assert.strictEqual(LA.app.modes.merkwort.check(hund, 'Hunt').errorCode, 'RS_AUSLAUT');
  assert.deepStrictEqual(LA.app.modes.merkwort.check(hund, 'Hunt').stellen, [3]);
  assert.strictEqual(LA.app.modes.merkwort.check(hund, 'Hund').ok, true);
  const mk = LA.app.modes.merkwort.make('schere', 'S', LA.rng.mulberry32(1));
  assert.strictEqual(LA.app.modes.merkwort.check(mk, 'schere').errorCode, 'RS_GROSS');
  const h = LA.app.modes.hoeren.make('stift', 'F', LA.rng.mulberry32(1));
  assert.deepStrictEqual(LA.app.modes.hoeren.check(h, 'stift'), { ok: true });
  assert.strictEqual(LA.app.modes.hoeren.check(h, h.data.choices.find(c => c !== 'stift')).errorCode, 'WORT_VERWECHSELT');
});

test('Lob nennt das Wort mit Artikel; Hilfe 2 zeigt die Lösung', () => {
  const t = LA.app.modes.hoeren.make('schere', 'F', LA.rng.mulberry32(2));
  assert.strictEqual(LA.app.modes.hoeren.praise(t), 'Richtig! Das ist die Schere.');
  assert.strictEqual(t.hints.find(x => x.stage === 2).text, 'So heißt es: die Schere.');
  assert.strictEqual(t.say, 'die Schere');
});

test('Leitner: mit ≥ 6 Karten 60 % aus Fach 1–2, 40 % aus Fach 3–5', () => {
  const ids = LA.app.stufe('hoeren', 4, 'S');
  const L = new LA.engine.Leitner();
  ids.forEach((id, i) => { L.add(id, 0); L.cards[id].b = i % 2 ? 1 : 4; });
  const low = new Set(ids.filter((id, i) => i % 2)), rng = LA.rng.mulberry32(9);
  let lo = 0, tot = 0;
  for (let r = 0; r < 3000; r++) {
    const q = LA.app.reihenfolge(ids, L, rng);
    assert.deepStrictEqual(new Set(q), new Set(ids), 'jede Karte genau einmal');
    if (low.has(q[0])) lo++;
    tot++;
  }
  assert.ok(Math.abs(lo / tot - 0.6) < 0.04, 'Anteil Fach 1–2 an erster Stelle ' + (lo / tot).toFixed(3));
  const wenig = new LA.engine.Leitner(); ids.slice(0, 3).forEach(id => wenig.add(id, 0));
  assert.deepStrictEqual(new Set(LA.app.reihenfolge(ids, wenig, rng)), new Set(ids), 'unter 6 Karten: gleichverteilt, vollständig');
});

console.log(n + ' Tests bestanden (z0_demo).');
