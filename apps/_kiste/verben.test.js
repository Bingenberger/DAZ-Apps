/* DaZ: neu – Kisten-Logik mit Verben in den Wortpaketen (Auftrag 3, K0): Test-Kiste = K2 mit Verben im ersten Paket.
   node apps/_kiste/verben.test.js   (eigener Prozess: die Kisten-Logik wird je Prozess nur einmal geladen) */
'use strict';
const assert = require('assert');
const VERBEN = ['lesen', 'schreiben', 'ankreuzen', 'einkreisen'];
const LA = require('./testdaten.js')('k2_schulsachen', { kiste: k => {
  const N1 = k.pakete.N1.map(p => p.slice()), nomen = N1[0].slice(0, 2);
  N1[0] = nomen.concat(VERBEN);
  const N2 = k.pakete.N2.map(p => p.slice()); N2[0] = N2[0].concat(VERBEN);         // wie in echten Kisten: N2 enthält alle Wörter von N1
  return Object.assign({}, k, { wortarten: ['nomen', 'verb'], pakete: { N1, N2 },
    vorlagen: k.vorlagen.concat([
      { id: 't_kreuz', typ: 'imp', teile: [{ rolle: 'verb', slot: 'n', form: 'imp' }, { rolle: 'obj', slot: 'o', kasus: 'akk', art: 'best' }], slots: { n: { wortart: 'verb' }, o: { nur: ['heft'] } } },
      { id: 't_kind', typ: 'aussage', teile: [{ rolle: 'subj', text: 'das Kind' }, { rolle: 'verb', slot: 'n', form: '3' }], slots: { n: { wortart: 'verb', nur: ['lesen', 'schreiben'] } } }]),
    luecken: { N1: k.luecken.N1.concat(['t_kreuz']), N2: k.luecken.N2 }, satzbau: { N1: k.satzbau.N1.concat(['t_kreuz']), N2: k.satzbau.N2 },
    aussagen: { N1: k.aussagen.N1.concat(['t_kind']), N2: k.aussagen.N2 } });
} });
const K = LA.app.kiste, F = LA.app.FORMEN, W = LA.data.woerter, M = LA.data.manifest;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const round = (mode, level, lp, seed, size) => new LA.engine.Round({ appId: M.id, modeId: mode, mode: LA.app.modes[mode], level, lp,
  size: LA.app.modes[mode].roundSize(level, lp, size), rng: LA.rng.mulberry32(seed) });

test('Nomen-Übung in einer Stufe mit 2 Nomen und 4 Verben: Runde à 5 ohne doppelte Lösung, nur Nomen, Stufen-Nomen zuerst', () => {
  const stufe = K.stufe(1, 'F');
  for (const mode of ['artikel', 'wasistdas']) for (let s = 1; s <= 400; s++) {
    const r = round(mode, 1, 'F', s, 5), seen = [];
    assert.strictEqual(r.size, 5);
    for (let i = 0; i < r.size; i++) { const t = r.next(); assert.strictEqual(W[t.data.id].wortart, 'nomen'); assert.ok(!seen.includes(t.data.id), mode + ' doppelt'); seen.push(t.data.id); r.submit(t.solution); }
    assert.ok(seen.slice(0, 2).every(id => stufe.includes(id)), mode + ': Stufen-Nomen zuerst ' + seen);
  }
});

test('Hör genau mit Verben: Lösung aus der Stufe, Ablenker gleicher Wortart', () => {
  const rng = LA.rng.mulberry32(5);
  for (let i = 0; i < 2000; i++) {
    const t = LA.app.modes.hoeren.generate(1, 'F', rng);
    assert.ok(K.stufe(1, 'F').includes(t.data.id));
    for (const c of t.data.choices) assert.strictEqual(W[String(c).split('*')[0]].wortart, W[t.data.id].wortart);
  }
});

test('Lückensatz mit Verb: Lösung „Kreuze“, Präfix bleibt stehen; Infinitiv → KONJ_INF, anderes Verb → WORT_VERWECHSELT', () => {
  const rng = LA.rng.mulberry32(2);
  const t = F.luecke.make('ankreuzen', 'S', rng, 1, { vorlage: 't_kreuz' });
  assert.strictEqual(t.solution, 'Kreuze');
  assert.strictEqual(t.data.satz, 'Kreuze das Heft an.');
  assert.strictEqual(t.data.idx, 0);
  assert.ok(F.luecke.check(t, 'Kreuze').ok);
  assert.strictEqual(F.luecke.check(t, 'kreuzen').errorCode, 'KONJ_INF');
  assert.strictEqual(F.luecke.check(t, 'Kreise').errorCode, 'WORT_VERWECHSELT');
  assert.strictEqual(F.luecke.check(t, 'Kreutze').errorCode.slice(0, 3), 'RS_');
  const f = F.luecke.make('ankreuzen', 'F', rng, 1, { vorlage: 't_kreuz' });
  assert.strictEqual(f.data.choices.length, 3);
  assert.ok(f.data.choices.includes('Kreuze') && f.data.choices.includes('Kreise') && f.data.choices.includes('Kreuzen'), f.data.choices.join(','));
  assert.strictEqual(F.luecke.check(f, 'Kreuzen').errorCode, 'KONJ_INF');
  const l = F.luecke.make('lesen', 'F', rng, 1, { vorlage: 't_kreuz' });
  assert.strictEqual(l.data.satz, 'Lies das Heft.');
  assert.strictEqual(l.data.choices.length, 3);
});

test('Sätze bauen mit Aufforderung: Prompt „Leg die Anweisung.“, Präfix am Ende', () => {
  const t = F.saetze.make('einkreisen', 'S', LA.rng.mulberry32(1), 1, { vorlage: 't_kreuz' });
  assert.strictEqual(t.prompt, 'Leg die Anweisung.');
  assert.deepStrictEqual(t.data.karten.map(k => k.text), ['kreise', 'das Heft', 'ein']);
  assert.ok(F.saetze.check(t, [0, 1, 2]).ok);
  assert.strictEqual(F.saetze.check(t, [0, 2, 1]).errorCode, 'KLAMMER_OFFEN');
  assert.strictEqual(t.hints[0].text, 'Das Verb steht vorn.');
});

test('Stimmt das? mit Verb: Bild eines Verbs, Satz „Das Kind liest.“', () => {
  const t = F.stimmt.make('lesen', 'F', LA.rng.mulberry32(1), 1, { vorlage: 't_kind', stimmt: false });
  assert.strictEqual(t.data.satz, 'Das Kind liest.');
  assert.strictEqual(W[t.data.bild].wortart, 'verb');
  assert.notStrictEqual(t.data.bild, 'lesen');
  assert.ok(F.stimmt.check(t, 'nein').ok);
});

console.log(n + ' Tests bestanden (Kisten-Logik mit Verben).');
