/* DaZ: neu – Tests der Werkstatt W10 Sprechen im Alltag (DAZ-LERNAPPS.md B3 W10, T13): node apps/w10_sprechen/tasks.test.js
   Daten (Situationen, Gespräche, Höflichkeit, Sie/du, Nachfragen) und Übungen je Stufe × Lernweg (app.tests.js). */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const alle = JSON.parse(fs.readFileSync(path.join(root, 'daten', 'woerter.json'), 'utf8'));
const bm = JSON.parse(fs.readFileSync(path.join(root, 'assets', 'bildwort', 'manifest.json'), 'utf8'));
const manifest = require('./manifest.json');
const woerter = Object.fromEntries(manifest.woerter.map(id => [id, Object.assign({}, alle[id])]));
globalThis.LA_DATA = { manifest, woerter, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), fs.existsSync(path.join(__dirname, 'texts.json')) ? require('./texts.json') : {}), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'grammatik.js', 'woerter.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require('./data.js');
const LA = globalThis.LA, W10 = LA.w10;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const CODES = /^(SITUATION|HOEFLICH)$/;
const SIE = /\b(Sie|Ihnen|Ihr|Ihre|Ihren)\b/, DU = /\b(du|dir|dich|dein|deine|deinen|deinem)\b/i;

test('Situationen: 6 Stufen × 8, eindeutige Kennungen; Bild, Gegenüber und Figur im Manifest mit freigegebenem Bild', () => {
  const ids = W10.SITUATIONEN.map(s => s.id);
  assert.strictEqual(new Set(ids).size, ids.length);
  for (let st = 1; st <= 6; st++) assert.strictEqual(W10.SITUATIONEN.filter(s => s.stufe === st).length, 8, 'S' + st);
  const used = new Set(['kind']);
  for (const s of W10.SITUATIONEN) { used.add(s.bild); used.add(s.partner); assert.ok(W10.FIGUREN[s.partner], s.id + ': Figur ' + s.partner); }
  for (const x of W10.NACHFRAGEN) { used.add(x.bild); used.add(x.partner); assert.ok(W10.FIGUREN[x.partner], x.id); }
  for (const id of used) { assert.ok(manifest.woerter.includes(id), 'Manifest: ' + id); assert.ok(alle[id] && alle[id].bild && bm[alle[id].bild] && bm[alle[id].bild].approved, 'Bild: ' + id); }
  assert.deepStrictEqual([...used].sort(), manifest.woerter.slice().sort());
});

test('Gespräche: 3–5 Zeilen, Sprecher wechseln sich ab, Redemittel steht als Zeile des Kindes; Zeilen in einem Gespräch verschieden', () => {
  for (const s of W10.SITUATIONEN) {
    const g = s.gespraech;
    assert.ok(g.length >= 3 && g.length <= 5, s.id);
    for (let i = 1; i < g.length; i++) assert.notStrictEqual(g[i].wer, g[i - 1].wer, s.id + ' Wechsel ' + i);
    assert.ok(g[s.kern] && g[s.kern].wer === 'du' && g[s.kern].text === s.satz, s.id + ' Kern');
    assert.strictEqual(new Set(g.map(z => z.text)).size, g.length, s.id);
    for (const z of g) assert.ok(/[.!?]$/.test(z.text) && z.text === z.text.trim(), s.id + ': ' + z.text);
  }
});

test('Review-Fokus 1: Redemittel je Stufe verschieden; Ablenker nie die Lösung und nie ausgeschlossen („nicht“ ist symmetrisch)', () => {
  for (let st = 1; st <= 6; st++) {
    const ss = W10.SITUATIONEN.filter(s => s.stufe === st), saetze = ss.map(s => s.satz);
    assert.strictEqual(new Set(saetze).size, saetze.length, 'S' + st);
    for (const s of ss) {
      for (const x of s.nicht) { const o = W10.situation(x); assert.ok(o && o.stufe === st && o.nicht.includes(s.id), s.id + '↔' + x); }
      const a = W10.ablenker(s, 2, LA.rng.mulberry32(3));
      assert.strictEqual(a.length, 2);
      for (const x of a) assert.ok(x.satz !== s.satz && !s.nicht.includes(x.id) && x.stufe === st, s.id + ': ' + x.id);
    }
  }
});

test('Review-Fokus 2: höflich/unhöflich eindeutig – höflich mit bitte, Frage, Entschuldigung, leid oder möchte; unhöflich ohne', () => {
  const grob = W10.SITUATIONEN.filter(s => s.grob);
  assert.ok(grob.length >= 20, grob.length);
  for (const s of grob) {
    assert.ok(/bitte|\?|Entschuldigung|leid|möchte/i.test(s.satz), s.id + ': ' + s.satz);
    assert.ok(!/bitte|\?|Entschuldigung|leid|danke/i.test(s.grob), s.id + ': ' + s.grob);
  }
  for (let lv = 2; lv <= 6; lv++) assert.ok(W10.hoeflichPool(lv).length >= 8, 'S' + lv);
});

test('Review-Fokus 3: Erwachsene gesiezt, Kinder und Familie geduzt (Redemittel, Nachfragen mit Ablenker)', () => {
  for (const s of W10.SITUATIONEN) {
    const sie = W10.FIGUREN[s.partner].sie;
    assert.ok(sie ? !DU.test(s.satz) : !SIE.test(s.satz), s.id + ': ' + s.satz);
  }
  for (const x of W10.NACHFRAGEN) {
    const sie = W10.FIGUREN[x.partner].sie;
    for (const c of [x.richtig, x.falsch]) assert.ok(sie ? !DU.test(c) : !SIE.test(c), x.id + ': ' + c);
  }
});

test('Nachfragen: ≥ 10, jede Art (Wort, leise, schnell, nicht gehört, Aufgabe); Wort-Fragen nennen das Wort', () => {
  assert.ok(W10.NACHFRAGEN.length >= 10);
  assert.deepStrictEqual([...new Set(W10.NACHFRAGEN.map(x => x.art))].sort(), ['aufgabe', 'gehoert', 'leise', 'schnell', 'wort']);
  for (const x of W10.NACHFRAGEN) {
    assert.notStrictEqual(x.richtig, x.falsch);
    if (x.art === 'wort') assert.ok(x.richtig.includes(x.wort) && x.sagt.includes(x.wort) && x.problem.includes(x.wort), x.id);
    if (x.art === 'leise') assert.ok(/lauter/.test(x.richtig), x.id);
    if (x.art === 'schnell') assert.ok(/langsamer/.test(x.richtig), x.id);
    if (x.art === 'gehoert') assert.ok(/noch einmal/.test(x.richtig), x.id);
  }
  for (const s of W10.FREMD) assert.ok(!SIE.test(s) && !DU.test(s), s);
});

test('Pools: N1 nur S1–S4; S5/S6 nur N2', () => {
  assert.deepStrictEqual(W10.situationen(5, 'F'), []);
  assert.strictEqual(W10.situationen(5, 'S').length, 8);
  assert.ok(W10.situationen(1, 'F').every(s => s.stufe === 1));
});

test('Review: Redemittel, die auch passen würden, sind nie Ablenker (Pflaster/Hilfe, Bauchweh/Toilette, krank melden/Arzt, Oma …); „Stopp!“ nicht in Höflich', () => {
  const paare = [['pflaster', 'hilfe'], ['bauchweh', 'toilette'], ['bauchweh', 'hilfe'], ['fenster', 'durst'], ['spitzer', 'stift'], ['krankmelden', 'arzt'], ['omageburtstag', 'treffen'], ['oma', 'treffen'], ['oma', 'absagen']];
  for (const [a, b] of paare) assert.ok(W10.situation(a).nicht.includes(b) && W10.situation(b).nicht.includes(a), a + '↔' + b);
  assert.ok(!W10.hoeflichPool(6).some(s => s.id === 'stopp'));
  const texte = require('./texts.json');
  for (const [k, v] of Object.entries(texte)) assert.ok(!/Bitte um (lauter|langsamer|noch)/.test(v), k + ': ' + v);
});

if (fs.existsSync(path.join(__dirname, 'app.js'))) require('./app.tests.js')(test, { LA, W10, alle, manifest, CODES, assert });
console.log(n + ' Tests bestanden (w10_sprechen).');
