/* DaZ: neu – Tests der Präpositionen-Werkstatt W4 (DAZ-LERNAPPS.md B3 W4, T13): node apps/w4_praepositionen/tasks.test.js
   Szenendaten (Orte, Dinge, Präpositionen je Ort), Andockpunkte eindeutig, Sätze Wo?/Wohin? mit Verschmelzung, Prüfung mit Codes, Stufen;
   Übungen je Stufe × Lernweg (app.tests.js). */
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
const LA = globalThis.LA, W4 = LA.w4;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const CODES = /^(PRAEP_FALSCH|PRAEP_SPIEGEL|WO_WOHIN|KASUS_DAT|KASUS_AKK)$/;
const PRAEP = ['auf', 'unter', 'in', 'neben', 'hinter', 'vor', 'zwischen', 'ueber', 'an'];

test('Wortliste: Orte und Dinge mit Bild (Wand ohne Bild), Präpositionen mit Bild', () => {
  for (const id of Object.keys(W4.ORTE)) { assert.ok(alle[id] && alle[id].wortart === 'nomen' && alle[id].genus, id); assert.ok(id === 'wand' ? !alle[id].bild : alle[id].bild, id + ': Bild'); }
  for (const id of Object.keys(W4.DINGE)) assert.ok(alle[id] && alle[id].bild && alle[id].genus, id);
  for (const p of PRAEP) assert.ok(alle[p] && alle[p].bild, p);
  assert.ok((alle.wand.kisten || []).includes('w4'));
});
test('Präpositionen je Ort nur, wo sichtbar: kein „im Schrank“, kein „unter dem Bett“; Bild nur an der Wand / über Bett, Sofa, Tisch', () => {
  assert.ok(!W4.ORTE.schrank.praep.includes('in') && !W4.ORTE.bett.praep.includes('unter'));
  assert.deepStrictEqual(W4.ORTE.wand.praep, ['an']);
  for (const lv of [1, 2, 3, 4, 5, 6, 7]) for (const k of W4.kombis(lv)) {
    if (k.praep === 'an' || k.praep === 'ueber') assert.strictEqual(k.ding, 'bild', JSON.stringify(k));
    if (k.ding === 'bild') assert.ok(['an', 'ueber'].includes(k.praep), JSON.stringify(k));
    if (k.praep === 'ueber') assert.ok(['bett', 'sofa', 'tisch'].includes(k.ort), JSON.stringify(k));
    if (k.praep === 'zwischen') assert.ok(k.ort2 && k.ort2 !== k.ort); else assert.ok(W4.ORTE[k.ort].praep.includes(k.praep), JSON.stringify(k));
  }
});
test('Stufen: S1 auf/unter/in, S2 + neben/hinter/vor, S3 + zwischen/über/an; jede Stufe ≥ 12 Kombinationen', () => {
  const pr = lv => [...new Set(W4.kombis(lv).map(k => k.praep))].sort();
  assert.deepStrictEqual(pr(1), ['auf', 'in', 'unter']);
  assert.deepStrictEqual(pr(2), ['auf', 'hinter', 'in', 'neben', 'unter', 'vor']);
  assert.deepStrictEqual(pr(3), PRAEP.slice().sort());
  for (const lv of [1, 2, 3, 4, 5, 6, 7]) assert.ok(W4.kombis(lv).length >= 12, 'S' + lv);
});
test('Andockpunkte eindeutig: je Szene überlappen sich keine zwei Plätze um mehr als ein Viertel; alle in der Fläche; hinter verdeckt (z unter dem Möbel), vor überdeckt', () => {
  const flaeche = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  for (const ort of Object.keys(W4.ORTE).filter(o => o !== 'wand')) {
    const sz = W4.szene([ort]), plaetze = W4.plaetze(sz);
    assert.strictEqual(plaetze.length, W4.ORTE[ort].praep.length, ort);
    for (const p of plaetze) assert.ok(p.x >= 0 && p.y >= 0 && p.x + p.w <= 100 && p.y + p.h <= 100, ort + ' ' + p.praep + ': ' + JSON.stringify(p));
    for (let i = 0; i < plaetze.length; i++) for (let j = i + 1; j < plaetze.length; j++) {
      const a = plaetze[i], b = plaetze[j];
      assert.ok(flaeche(a, b) <= 0.25 * Math.min(a.w * a.h, b.w * b.h), ort + ': ' + a.praep + '/' + b.praep);
    }
    const hi = plaetze.find(p => p.praep === 'hinter'), vo = plaetze.find(p => p.praep === 'vor');
    if (hi) assert.ok(hi.z < W4.Z_MOEBEL, ort + ': hinter verdeckt');
    if (vo) assert.ok(vo.z > W4.Z_MOEBEL, ort + ': vor überdeckt');
  }
  const szenen = [].concat(W4.PAARE, Object.keys(W4.ORTE).filter(o => o !== 'wand').map(o => [o, 'wand']), W4.PAARE.map(p => p.concat('wand')));
  for (const orte of szenen) {
    const pl = W4.plaetze(W4.szene(orte));
    for (const p of pl) assert.ok(p.x >= 0 && p.y >= 0 && p.x + p.w <= 100 && p.y + p.h <= 100, orte + ' ' + p.id);
    for (let i = 0; i < pl.length; i++) for (let j = i + 1; j < pl.length; j++) assert.ok(flaeche(pl[i], pl[j]) <= 0.25 * Math.min(pl[i].w * pl[i].h, pl[j].w * pl[j].h), orte + ': ' + pl[i].id + '/' + pl[j].id);
    assert.strictEqual(new Set(pl.map(p => p.id)).size, pl.length);
  }
  for (const o of Object.keys(W4.ORTE)) assert.strictEqual(W4.ORTE[o].praep.includes('hinter'), ['bett', 'sofa', 'schrank'].includes(o), o + ': hinter nur bei geschlossenen Möbeln');
  const zw = W4.plaetze(W4.szene(['tisch', 'stuhl']));
  assert.ok(zw.some(p => p.praep === 'zwischen' && p.ort === 'tisch' && p.ort2 === 'stuhl'));
});
test('Sätze: Wo? Dativ, Wohin? Akkusativ, Verschmelzung im/ins/am/ans, zwischen mit zwei Orten', () => {
  const k = (ding, praep, ort, ort2) => ({ ding, praep, ort, ort2 });
  assert.strictEqual(W4.satzWo(k('katze', 'unter', 'tisch')), 'Die Katze sitzt unter dem Tisch.');
  assert.strictEqual(W4.satzWo(k('ball', 'in', 'regal')), 'Der Ball liegt im Regal.');
  assert.strictEqual(W4.satzWo(k('bild', 'an', 'wand')), 'Das Bild hängt an der Wand.');
  assert.strictEqual(W4.satzWo(k('buch', 'in', 'tasche')), 'Das Buch liegt in der Tasche.');
  assert.strictEqual(W4.satzWo(k('teddy', 'zwischen', 'tisch', 'stuhl')), 'Der Teddy sitzt zwischen dem Tisch und dem Stuhl.');
  assert.strictEqual(W4.satzWo(k('bild', 'ueber', 'bett')), 'Das Bild hängt über dem Bett.');
  assert.strictEqual(W4.satzWohin(k('ball', 'unter', 'tisch')), 'Leg den Ball unter den Tisch.');
  assert.strictEqual(W4.satzWohin(k('katze', 'auf', 'sofa')), 'Setz die Katze auf das Sofa.');
  assert.strictEqual(W4.satzWohin(k('apfel', 'in', 'regal')), 'Leg den Apfel ins Regal.');
  assert.strictEqual(W4.satzWohin(k('bild', 'an', 'wand')), 'Häng das Bild an die Wand.');
  assert.strictEqual(W4.ort(k('ball', 'in', 'regal'), 'dat'), 'im Regal');
  assert.strictEqual(W4.ort(k('ball', 'neben', 'tasche'), 'akk'), 'neben die Tasche');
  for (const lv of [1, 2, 3]) for (const x of W4.kombis(lv)) assert.ok(/^[A-ZÄÖÜ][^.]+\.$/.test(W4.satzWo(x)) && !/  /.test(W4.satzWo(x)), W4.satzWo(x));
});
test('Prüfung: vor/hinter, über/unter → PRAEP_SPIEGEL, sonst PRAEP_FALSCH; Artikel: anderer Fall → WO_WOHIN, sonst KASUS_DAT/KASUS_AKK', () => {
  assert.deepStrictEqual(W4.pruefePraep('unter', 'unter'), { ok: true });
  assert.strictEqual(W4.pruefePraep('vor', 'hinter').errorCode, 'PRAEP_SPIEGEL');
  assert.strictEqual(W4.pruefePraep('ueber', 'unter').errorCode, 'PRAEP_SPIEGEL');
  assert.strictEqual(W4.pruefePraep('neben', 'auf').errorCode, 'PRAEP_FALSCH');
  assert.deepStrictEqual(W4.pruefeArtikel('dem', 'tisch', 'dat'), { ok: true });
  assert.strictEqual(W4.pruefeArtikel('den', 'tisch', 'dat').errorCode, 'WO_WOHIN');
  assert.strictEqual(W4.pruefeArtikel('der', 'tisch', 'dat').errorCode, 'KASUS_DAT');
  assert.strictEqual(W4.pruefeArtikel('dem', 'tisch', 'akk').errorCode, 'WO_WOHIN');
  assert.strictEqual(W4.pruefeArtikel('die', 'tisch', 'akk').errorCode, 'KASUS_AKK');
  assert.strictEqual(W4.pruefeArtikel('die', 'tasche', 'dat').errorCode, 'WO_WOHIN');
  assert.deepStrictEqual(W4.pruefeArtikel('das', 'sofa', 'akk'), { ok: true });
});

if (fs.existsSync(path.join(__dirname, 'app.js'))) require('./app.tests.js')(test, { LA, W4, alle, manifest, CODES, assert });
console.log(n + ' Tests bestanden (w4_praepositionen).');
