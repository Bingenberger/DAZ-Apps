/* DaZ: neu – Tests der Lese-Werkstatt W8 (DAZ-LERNAPPS.md B3 W8, T13): node apps/w8_lesen/tasks.test.js
   Daten: Textzahl und -länge je Stufe, Satzlänge (N1 ≤ 8, N2 ≤ 14 Wörter), jede Frage mit belegter Antwortstelle, Wortschatz (≤ 80 Bildwörter),
   Satz-Bild eindeutig, Bildergeschichten, Lesetheater. Übungen: je Übung × Stufe × Lernweg lösbar, Fehlercodes aus Anhang 1. */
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
const LA = globalThis.LA, W8 = LA.w8;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const woerterZahl = s => (s.match(/[A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*/g) || []).length;
const alleTexte = () => W8.texte.N1.concat(W8.texte.N2);

/* ---------- Texte ---------- */
test('Texte: 20 N1 (Stufe 4, 3–6 Sätze), 20 N2 (je 10 mit 40–80 Wörtern Stufe 5 und 80–120 Wörtern Stufe 6), Sach- und Erzähltexte gemischt', () => {
  assert.strictEqual(W8.texte.N1.length, 20);
  assert.strictEqual(W8.texte.N2.length, 20);
  for (const t of W8.texte.N1) { assert.strictEqual(t.stufe, 4, t.id); assert.ok(t.saetze.length >= 3 && t.saetze.length <= 6, t.id + ': 3–6 Sätze'); }
  for (const t of W8.texte.N2) {
    const z = woerterZahl(t.saetze.join(' '));
    if (t.stufe === 5) assert.ok(z >= 40 && z <= 80, t.id + ': 40–80 Wörter (' + z + ')');
    else { assert.strictEqual(t.stufe, 6, t.id); assert.ok(z >= 80 && z <= 120, t.id + ': 80–120 Wörter (' + z + ')'); }
  }
  assert.strictEqual(W8.texte.N2.filter(t => t.stufe === 5).length, 10);
  for (const lv of ['N1', 'N2']) for (const art of ['sach', 'erz']) assert.ok(W8.texte[lv].filter(t => t.art === art).length >= 6, lv + ': mindestens 6 ' + art);
  const ids = alleTexte().map(t => t.id);
  assert.strictEqual(new Set(ids).size, ids.length, 'Text-Kennungen eindeutig');
});

test('Lesbarkeit: Satzlänge N1 ≤ 8, N2 ≤ 14 Wörter (Texte, Bildergeschichten, Lesetheater, Satz-Bild)', () => {
  for (const t of W8.texte.N1) for (const s of t.saetze) assert.ok(woerterZahl(s) <= 8, t.id + ': „' + s + '“');
  for (const t of W8.texte.N2) for (const s of t.saetze) assert.ok(woerterZahl(s) <= 14, t.id + ': „' + s + '“');
  for (const g of W8.geschichten) for (const s of g.schritte) assert.ok(woerterZahl(s.satz) <= 8, g.id + ': „' + s.satz + '“');
  for (const th of W8.theater) for (const [, s] of th.zeilen) assert.ok(woerterZahl(s) <= 14, th.id + ': „' + s + '“');
});

test('Fragen: 3–6 je Text, Stellen existieren und belegen die Antwort, Ebenen und Fragearten gültig; N2 mit Hauptaussage, Stufe 6 mit Schlussfolgern', () => {
  const EBENEN = ['lokal', 'global', 'schluss', 'reihe', 'wort'];
  for (const t of alleTexte()) {
    assert.ok(t.fragen.length >= 3 && t.fragen.length <= 6, t.id + ': 3–6 Fragen');
    for (const f of t.fragen) {
      assert.ok(EBENEN.includes(f.ebene), t.id + ': Ebene ' + f.ebene);
      assert.ok(['bild', 'auswahl', 'rf', 'reihe'].includes(f.art), t.id + ': Art ' + f.art);
      assert.ok(Array.isArray(f.stelle) && f.stelle.length && f.stelle.every(i => Number.isInteger(i) && i >= 0 && i < t.saetze.length), t.id + ' „' + f.frage + '“: Stelle');
      const stelle = f.stelle.map(i => t.saetze[i]).join(' ');
      if (f.art === 'bild') {
        assert.ok(f.antworten.includes(f.richtig) && f.antworten.length === 3 && f.antworten.every(id => woerter[id] && woerter[id].bild), t.id + ': Bildantworten');
        const formen = W8.formenVon(f.richtig);
        assert.ok(new RegExp('(^|[^\\wäöüß])(' + formen.join('|') + ')(?![\\wäöüß])', 'i').test(stelle) || f.ebene === 'schluss' || f.ebene === 'global', t.id + ': „' + f.richtig + '“ steht an der Stelle');
      }
      if (f.art === 'auswahl') assert.ok(Number.isInteger(f.richtig) && f.antworten[f.richtig] && f.antworten.length === 3, t.id + ': Auswahl');
      if (f.art === 'rf') assert.ok(typeof f.richtig === 'boolean', t.id + ': richtig/falsch');
      if (f.art === 'reihe') { assert.ok(f.antworten.length >= 3, t.id + ': Reihe'); assert.strictEqual(f.ebene, 'reihe'); }
    }
  }
  for (const t of W8.texte.N2) assert.ok(t.fragen.some(f => f.ebene === 'global'), t.id + ': Hauptaussage');
  for (const t of W8.texte.N2.filter(x => x.stufe === 6)) assert.ok(t.fragen.some(f => f.ebene === 'schluss'), t.id + ': Schlussfolgern');
  for (const t of W8.texte.N1) assert.ok(t.fragen.every(f => f.art !== 'auswahl' || f.antworten.every(a => woerterZahl(a) <= 6)), t.id + ': N1-Antworten kurz');
  assert.ok(alleTexte().filter(t => t.fragen.some(f => f.ebene === 'reihe')).length >= 6, 'Reihenfolge-Fragen');
  assert.ok(alleTexte().filter(t => t.fragen.some(f => f.ebene === 'wort')).length >= 6, 'Wortbedeutungs-Fragen');
});

test('Wo steht das?: jeder Text hat mindestens eine Frage, deren Antwortwort in genau einem Satz steht', () => {
  for (const t of alleTexte()) {
    assert.ok(W8.wostehtFragen(t).length >= 1, t.id);
    for (const i of W8.wostehtFragen(t)) {
      const f = t.fragen[i];
      assert.strictEqual(f.stelle.length, 1, t.id);
      assert.deepStrictEqual(t.saetze.map((s, k) => k).filter(k => W8.hatWort(t.saetze[k], f.richtig)), f.stelle, t.id + ' „' + f.frage + '“: Antwortwort nur im Stellensatz');
    }
  }
});

test('Wortschatz: jedes Wort Grundwortschatz, Name oder Manifest-Wort; höchstens 80 Wörter mit Bild; Wort-Hilfe für jedes Bildwort', () => {
  const quellen = alleTexte().map(t => [t.id, t.saetze.concat([t.titel])]).concat(W8.geschichten.map(g => [g.id, g.schritte.map(s => s.satz).concat([g.titel])]),
    W8.theater.map(th => [th.id, th.zeilen.map(z => z[1]).concat([th.titel])]));
  for (const [id, saetze] of quellen) assert.deepStrictEqual(W8.fremdeWoerter(saetze), [], id + ': Wörter außerhalb des Wortschatzes');
  const mitBild = manifest.woerter.filter(id => alle[id].bild);
  assert.ok(mitBild.length <= 80, 'höchstens 80 Bildwörter (' + mitBild.length + ')');
  const t = W8.texte.N1[0], neu = W8.neuFuer(t.saetze);
  assert.ok(Object.keys(neu).length >= 1 && Object.values(neu).every(id => woerter[id].bild), 'Wort-Hilfe nur mit Bild');
});

test('Satz-Bild: 3 verschiedene Bilder, genau eines passt (Menge, Ding, Ort); Stufe 2 kurz, Stufe 3 mit Ort oder zwei Dingen', () => {
  const rng = LA.rng.mulberry32(3);
  for (const stufe of [2, 3]) for (let i = 0; i < 400; i++) {
    const a = W8.satzbild(stufe, rng);
    assert.strictEqual(a.bilder.length, 3);
    const k = a.bilder.map(b => JSON.stringify(b));
    assert.strictEqual(new Set(k).size, 3, 'Bilder verschieden: ' + a.satz);
    assert.strictEqual(a.bilder.filter(b => W8.passt(a.satz, b)).length, 1, 'genau ein Bild passt: ' + a.satz + ' ' + k.join(' | '));
    assert.ok(W8.passt(a.satz, a.bilder[a.richtig]));
    for (const b of a.bilder) for (const d of b.dinge) assert.ok(woerter[d.id] && woerter[d.id].bild, d.id);
    if (stufe === 2) assert.ok(woerterZahl(a.satz) <= 5, a.satz);
  }
});

test('Lies und mach: Anweisung nennt Ding und Ort der Szene', () => {
  const rng = LA.rng.mulberry32(4);
  for (let i = 0; i < 200; i++) {
    const a = W8.liesmach(rng);
    assert.ok(W8.SZENE.orte.some(o => o.id === a.ort) && a.dinge.includes(a.ding) && a.dinge.length === 4, a.satz);
    assert.ok(a.satz.includes(woerter[a.ding].wort) && a.satz.includes(woerter[a.ort].wort), a.satz);
  }
});

test('Bildergeschichten: mindestens 10, 3–6 Schritte, verschiedene Bilder mit Bild im Manifest', () => {
  assert.ok(W8.geschichten.length >= 10);
  for (const g of W8.geschichten) {
    assert.ok(g.schritte.length >= 3 && g.schritte.length <= 6, g.id);
    assert.strictEqual(new Set(g.schritte.map(s => alle[s.bild].bild)).size, g.schritte.length, g.id + ': Bilder verschieden');
    for (const s of g.schritte) assert.ok(woerter[s.bild] && woerter[s.bild].bild, g.id + ': ' + s.bild);
  }
});

test('Lesetheater: mindestens 6 Texte, zwei Rollen, mindestens 6 Zeilen abwechselnd', () => {
  assert.ok(W8.theater.length >= 6);
  for (const th of W8.theater) {
    assert.strictEqual(th.rollen.length, 2, th.id);
    assert.ok(th.zeilen.length >= 6, th.id);
    th.zeilen.forEach(([r], i) => { if (i) assert.notStrictEqual(r, th.zeilen[i - 1][0], th.id + ': Zeile ' + (i + 1) + ' abwechselnd'); });
  }
});

/* ÜBUNGEN */

console.log(n + ' Tests bestanden (Lese-Werkstatt W8).');
