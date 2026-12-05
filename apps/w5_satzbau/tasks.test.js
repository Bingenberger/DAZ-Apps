/* DaZ: neu – Tests der Satzbau-Werkstatt W5 (DAZ-LERNAPPS.md B3 W5, T13): node apps/w5_satzbau/tasks.test.js
   Satzvorrat: jede zulässige Stellung richtig, typische Lernerstellungen mit Code (≥ 100 Fälle), Wörter bekannt; Übungen; Satzbau-Stufe. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const alle = JSON.parse(fs.readFileSync(path.join(root, 'daten', 'woerter.json'), 'utf8'));
const { GRUNDWORTSCHATZ, NAMEN } = require(path.join(root, 'tools', 'kiste_pruefen.js'));
globalThis.LA_DATA = globalThis.LA_DATA || { woerter: alle, texts: {}, assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'grammatik.js'].forEach(f => require(path.join(root, 'core', f)));
require('./data.js');
const LA = globalThis.LA, G = LA.grammatik, W5 = LA.w5;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const idx = k => [...k.keys()];
const zug = (o, von, nach) => { const a = o.slice(); const [x] = a.splice(von, 1); a.splice(nach, 0, x); return a; };

/* ---------- Satzvorrat ---------- */
test('Satzvorrat: Stufen 1–6 je mindestens 8 Sätze, N1 nur Stufen 1–3, Typen passen zur Stufe', () => {
  for (let s = 1; s <= 6; s++) assert.ok(W5.SAETZE.filter(x => x.stufe === s).length >= 8, 'Stufe ' + s);
  const TYP = { 1: ['aussage'], 2: ['aussage', 'jn'], 3: ['w'], 4: ['aussage'], 5: ['aussage'], 6: ['ns'] };
  for (const x of W5.SAETZE) {
    assert.ok(TYP[x.stufe].includes(x.typ), x.id + ': Typ ' + x.typ);
    assert.strictEqual(x.niveau, x.stufe <= 3 ? 1 : 2, x.id + ': Niveau');
    if (x.stufe === 1) assert.ok(x.karten.length >= 2 && x.karten.length <= 3, x.id + ': Zwei-/Dreiwortsatz');
    if (x.stufe === 2 && x.typ === 'aussage') assert.strictEqual(x.karten.length, 4, x.id + ': vier Satzglieder');
    if (x.stufe === 4) assert.ok(x.karten.some(k => k.rolle === 'verb2'), x.id + ': Satzklammer');
    if (x.stufe === 5) assert.ok(x.start > 1 && x.karten[x.start].rolle !== 'subj', x.id + ': Umstell-Karte');
    if (x.stufe === 6) assert.ok(x.vor && /^(weil|wenn|dass)$/.test(x.karten[0].text), x.id + ': Nebensatz mit Hauptsatz davor');
    assert.strictEqual(x.ende, x.typ === 'jn' || x.typ === 'w' ? '?' : '.', x.id + ': Satzzeichen');
  }
  assert.deepStrictEqual([...new Set(W5.SAETZE.map(x => x.id))].length, W5.SAETZE.length, 'IDs eindeutig');
});

test('Satzvorrat: Bildwort mit Bild; alle Wörter aus Wortliste, Grundwortschatz, Namen oder Satzbau-Wörtern', () => {
  const formen = new Set(GRUNDWORTSCHATZ.concat(NAMEN.map(x => x.toLowerCase()), W5.EXTRA));
  for (const e of Object.values(alle)) [e.wort, e.plural, e.partizip, e.komparativ].concat(e.praesens || []).filter(Boolean).forEach(f => formen.add(f.toLowerCase()));
  for (const x of W5.SAETZE) {
    assert.ok(alle[x.bild] && alle[x.bild].bild, x.id + ': Bildwort ' + x.bild);
    const text = x.karten.map(k => k.text).join(' ') + ' ' + (x.vor || '');
    for (const w of text.split(/[\s,.!?]+/).filter(Boolean)) assert.ok(formen.has(w.toLowerCase()), x.id + ': unbekanntes Wort „' + w + '“');
  }
});

test('Satzvorrat: Satz in Vorlagenreihenfolge und jede berechnete Stellung richtig; Text mit großem Anfang', () => {
  for (const x of W5.SAETZE) {
    assert.deepStrictEqual(W5.pruefe(x, idx(x.karten)), { ok: true }, x.id);
    for (const o of G.stellungen(x.karten, x.typ)) assert.ok(W5.pruefe(x, o).ok, x.id + ' ' + o.join());
    assert.match(W5.text(x), /^[A-ZÄÖÜ]/);
    assert.ok(W5.text(x).endsWith(x.ende));
  }
  const s = W5.SAETZE.find(x => x.stufe === 5);
  assert.ok(W5.pruefe(s, [s.start, 1, 0].concat(idx(s.karten).filter(i => i > 1 && i !== s.start))).ok, 'Umstellung: ' + W5.text(s));
});

test('Satzvorrat: typische Lernerstellungen mit dem richtigen Code (≥ 100 Fälle)', () => {
  let faelle = 0;
  const erwarte = (x, o, code) => { assert.strictEqual(W5.pruefe(x, o).errorCode, code, x.id + ' ' + o.map(i => x.karten[i].text).join(' ')); faelle++; };
  for (const x of W5.SAETZE) {
    const o = idx(x.karten), v = x.karten.findIndex(k => k.rolle === 'verb'), v2 = x.karten.findIndex(k => k.rolle === 'verb2'), last = o.length - 1;
    if (x.typ === 'aussage' && o.length >= 3) {
      if (o.length >= 4) erwarte(x, zug(o, v, 2), 'V2_FEHLT');                       // Ali heute spielt … (bei drei Karten wäre das „Verb am Ende“)
      if (v2 < 0) erwarte(x, zug(o, v, last), 'V_ENDE_HS');                           // Ali heute Fußball spielt
      else erwarte(x, zug(o, v2, v2 - 1), 'KLAMMER_OFFEN');                          // Ali will spielen Fußball
    }
    if (x.typ === 'aussage' && x.start != null) erwarte(x, [x.start].concat(o.filter(i => i !== x.start)), 'INVERSION_FEHLT');   // Heute Ali spielt …
    if (x.typ === 'jn') erwarte(x, zug(o, 0, 1), 'FRAGE_STELLUNG');                  // Ali malt ein Bild?
    if (x.typ === 'w') { erwarte(x, zug(o, 1, last), 'FRAGE_STELLUNG'); erwarte(x, zug(o, 0, last), 'FRAGE_STELLUNG'); }
    if (x.typ === 'ns') { if (o.length >= 4) erwarte(x, zug(o, last, 2), 'NS_VERB'); erwarte(x, zug(o, last, 1), 'NS_VERB'); }      // weil ich habe Durst
  }
  assert.ok(faelle >= 100, faelle + ' Fälle');
});

test('Prüfung: Frage mit Punkt → SATZZEICHEN, aber nur bei richtiger Reihenfolge', () => {
  const f = W5.SAETZE.find(x => x.typ === 'jn');
  assert.deepStrictEqual(W5.pruefe(f, idx(f.karten), '?'), { ok: true });
  assert.strictEqual(W5.pruefe(f, idx(f.karten), '.').errorCode, 'SATZZEICHEN');
  assert.strictEqual(W5.pruefe(f, zug(idx(f.karten), 0, 1), '.').errorCode, 'FRAGE_STELLUNG');
});

test('N1: W-Frage als Chunk („Wo wohnt“ + „Lea“) – Chunk vorn richtig, sonst FRAGE_STELLUNG', () => {
  const w = W5.SAETZE.find(x => x.typ === 'w' && x.karten.length === 3), c = W5.chunk(w);
  assert.strictEqual(c.karten.length, 2);
  assert.strictEqual(c.karten[0].text, w.karten[0].text + ' ' + w.karten[1].text);
  assert.deepStrictEqual(W5.pruefe(c, [0, 1], '?'), { ok: true });
  assert.strictEqual(W5.pruefe(c, [1, 0], '?').errorCode, 'FRAGE_STELLUNG');
  assert.strictEqual(W5.text(c), W5.text(w));
});

module.exports = { test, LA };
if (require.main === module) console.log(n + ' Tests bestanden (w5_satzbau).');
