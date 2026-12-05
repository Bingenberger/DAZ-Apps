/* DaZ: neu – Generator- und Prüffunktions-Tests der Kisten-Logik (DAZ-LERNAPPS.md B1, T5, T6, T13) am Beispiel K2:
   node apps/_kiste/tasks.test.js [kiste]   (Standard: k2_schulsachen) */
'use strict';
const assert = require('assert');
const APP = process.argv[2] || 'k2_schulsachen';
const LA = require('./testdaten.js')(APP);
const K = LA.app.kiste, KISTE = LA.data.kiste, W = LA.data.woerter, M = LA.data.manifest;
const N = +(process.env.N || 10000);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const SIZE = { F: 5, S: 8 };
const NIV = { F: 'N1', S: 'N2' };
const setApp = o => { LA.profiles.settings.app = Object.assign({}, M.settings, o || {}); };
const levelsOf = lp => LA.engine.levels(M, 'hoeren', lp).map(l => l.id);
const round = (mode, level, lp, seed, size) => new LA.engine.Round({ appId: M.id, modeId: mode, mode: LA.app.modes[mode], level, lp,
  size: K.rundengroesse(level, lp, size || SIZE[lp]), rng: LA.rng.mulberry32(seed) });

/* ---------- Task 3: Grundgerüst ---------- */
test('Pakete und Stufen kommen aus der Inhaltsdatei; letzte Stufe = alle Wörter', () => {
  setApp();
  for (const lp of ['F', 'S']) {
    assert.deepStrictEqual(K.pakete(lp), KISTE.pakete[NIV[lp]]);
    const ls = levelsOf(lp);
    assert.strictEqual(ls.length, KISTE.pakete[NIV[lp]].length + 1, lp + ': Stufen');
    ls.slice(0, -1).forEach((l, i) => assert.deepStrictEqual(K.stufe(l, lp), KISTE.pakete[NIV[lp]][i]));
    assert.deepStrictEqual(new Set(K.stufe(ls[ls.length - 1], lp)), new Set(KISTE.pakete[NIV[lp]].flat()));
  }
});

test('abgewählte Wörter (woerterAus) erscheinen nirgends – nicht als Lösung, nicht als Ablenker', () => {
  setApp({ woerterAus: ['stift', 'schere'] });
  for (const lp of ['F', 'S']) {
    assert.ok(!K.pool(lp).includes('stift') && !K.pool(lp).includes('schere'));
    const rng = LA.rng.mulberry32(3);
    for (let i = 0; i < 2000; i++) {
      const t = LA.app.modes.hoeren.generate(1, lp, rng);
      assert.ok(!['stift', 'schere'].includes(t.data.id));
      assert.ok(!t.data.choices.some(c => c === 'stift' || c === 'schere'));
    }
  }
  setApp();
});

test('kleines Paket nach Abwahl: Runde so groß wie das Paket, keine Lösung doppelt; Ablenker reichen nicht → weniger Bilder', () => {
  const p1 = KISTE.pakete.N2[0];
  setApp({ woerterAus: p1.slice(3) });
  assert.strictEqual(K.rundengroesse(1, 'S', 8), 3);
  for (let s = 1; s <= 200; s++) {
    const r = round('hoeren', 1, 'S', s), seen = new Set();
    for (let i = 0; i < r.size; i++) { const t = r.next(); assert.ok(!seen.has(t.data.id)); seen.add(t.data.id); r.submit(t.solution); }
  }
  setApp({ woerterAus: K.pool('S').slice(2) });
  const t = LA.app.modes.hoeren.generate(LA.engine.levels(M, 'hoeren', 'S').slice(-1)[0].id, 'S', LA.rng.mulberry32(1));
  assert.ok(t.data.choices.length >= 2 && t.data.choices.length <= 6, 'weniger Bilder statt Absturz: ' + t.data.choices.length);
  setApp();
});

test('Leitner: ab 6 Karten 60 % aus Fach 1–2, sonst gleichverteilt; jede Karte genau einmal', () => {
  setApp();
  const ids = K.pool('S'), L = new LA.engine.Leitner();
  ids.forEach((id, i) => { L.add(id, 0); L.cards[id].b = i % 2 ? 1 : 4; });
  const low = new Set(ids.filter((id, i) => i % 2)), rng = LA.rng.mulberry32(9);
  let lo = 0;
  for (let r = 0; r < 3000; r++) { const q = K.reihenfolge(ids, L, rng); assert.deepStrictEqual(new Set(q), new Set(ids)); if (low.has(q[0])) lo++; }
  assert.ok(Math.abs(lo / 3000 - 0.6) < 0.04, (lo / 3000).toFixed(3));
});

test('alter Speicherstand ohne leitner und mit unbekannter Wort-ID: kein Fehler', () => {
  setApp();
  LA.shell = { session: { pdata: { log: [], cur: {} } }, save() {} };
  let t = LA.app.modes.hoeren.generate(1, 'F', LA.rng.mulberry32(1));
  LA.app.modes.hoeren.onResult(t, { result: 'ok', check: { ok: true } });
  assert.ok(LA.shell.session.pdata.leitner.cards[t.data.id], 'Kasten angelegt');
  LA.shell.session.pdata.leitner.cards.gibtsnicht = { b: 2, d: 0 };
  t = LA.app.modes.hoeren.generate(2, 'F', LA.rng.mulberry32(2));
  assert.ok(K.stufe(2, 'F').includes(t.data.id));
  delete LA.shell;
});

console.log(n + ' Tests bestanden (Kisten-Logik ' + APP + ').');
