/* DaZ: neu – Tests der Wortliste und von core/woerter.js (DAZ-LERNAPPS.md B4, T13.1): node tests/woerter.test.js [--echt]
   Ohne --echt wird gegen eine Bild-Attrappe geprüft (jedes genannte Bild gilt als vorhanden); mit --echt gegen assets/bildwort/manifest.json. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const W = JSON.parse(fs.readFileSync(path.join(ROOT, 'daten', 'woerter.json'), 'utf8'));
globalThis.LA_DATA = { manifest: {}, texts: {}, assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'grammatik.js', 'woerter.js'].forEach(f => require(path.join(ROOT, 'core', f)));
const { pruefeEintrag } = require('../tools/woerter_pruefen.js');
const LA = globalThis.LA;
const echt = process.argv.includes('--echt');
const BM = echt ? JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'bildwort', 'manifest.json'), 'utf8'))
  : Object.fromEntries(Object.values(W).filter(e => e.bild).map(e => [e.bild, { approved: true }]));
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
LA.woerter.init(W);

test('Schema: alle Einträge gültig', () => {
  const bad = Object.entries(W).map(([id, e]) => [id, pruefeEintrag(id, e, BM, W)]).filter(([, f]) => f.length);
  assert.deepStrictEqual(bad, []);
});
test('Prüfung erkennt falsche Silben', () => assert.deepStrictEqual(pruefeEintrag('x', Object.assign({}, W.schere, { silben: ['Sche', 'r'] }), BM), ['silben ≠ wort']));
test('Prüfung erkennt falsche Mehrzahl', () => assert.deepStrictEqual(pruefeEintrag('x', Object.assign({}, W.stift, { plural: 'Stiften', plSilben: ['Stif', 'ten'] }), BM), ['plural ≠ Muster e']));
test('Prüfung erkennt fehlendes Bild', () => assert.deepStrictEqual(pruefeEintrag('x', Object.assign({}, W.stift, { bild: 'gibtsnicht' }), BM), ['Bild fehlt im Manifest: gibtsnicht']));
test('Prüfung: Verb braucht sechs Formen', () => assert.deepStrictEqual(pruefeEintrag('x', Object.assign({}, W.spielen, { praesens: ['spiele'] }), BM), ['praesens braucht 6 Formen']));
test('Komposita: Teile bekannt, Artikel vom letzten Wort, Wort endet auf das letzte Wort', () => {
  const k = Object.entries(W).filter(([, e]) => e.teile);
  assert.ok(k.length >= 10, k.length + ' Komposita');
  for (const [id, e] of k) {
    const [a, b] = e.teile;
    assert.ok(W[a] && W[b], id + ': Teile bekannt');
    assert.strictEqual(e.genus, W[b].genus, id + ': Artikel vom letzten Wort');
    assert.ok(e.wort.toLowerCase().endsWith(W[b].wort.toLowerCase()), id + ': endet auf ' + W[b].wort);
  }
  assert.ok(k.filter(([, e]) => W[e.teile[0]].genus !== e.genus).length >= 8, 'mindestens 8 mit anderem Artikel vorn (KOMP_ERSTES erkennbar)');
});
test('Prüfung erkennt Kompositum mit falschem Genus und unbekanntem Teil', () => {
  assert.ok(pruefeEintrag('x', Object.assign({}, W.hausaufgabe, { genus: 'n' }), BM, W).includes('teile: Genus ≠ letztes Wort'));
  assert.ok(pruefeEintrag('x', Object.assign({}, W.hausaufgabe, { teile: ['haus', 'gibtsnicht'] }), BM, W).includes('teile: unbekanntes Wort gibtsnicht'));
});
test('Imperativ: alle Verben von K0, Präfix hinten, Form aus Stamm+e oder du-Stamm', () => {
  const verben = Object.entries(W).filter(([, e]) => e.wortart === 'verb' && e.kisten.includes('k0'));
  assert.ok(verben.length >= 20);
  for (const [id, e] of verben) {
    assert.ok(e.imperativ, id + ': imperativ fehlt');
    const [kopf, praefix, ...rest] = e.imperativ.split(' ');
    assert.strictEqual(rest.length, 0, id);
    assert.strictEqual(praefix, e.trennbar || undefined, id + ': Präfix hinten');
    const inf = e.trennbar ? e.wort.slice(e.trennbar.length) : e.wort, du = e.trennbar ? e.praesens[1].replace(new RegExp(' ?' + e.trennbar + '$'), '') : e.praesens[1];
    const stamm = inf.replace(/e?n$/, '');
    assert.ok([stamm + 'e', du.replace(/st$/, ''), du.replace(/t$/, '')].includes(kopf), id + ': ' + kopf + ' (Stamm ' + stamm + ', du ' + du + ')');
  }
  assert.ok(pruefeEintrag('x', Object.assign({}, W.ankreuzen, { imperativ: 'kreuze' }), BM, W).includes('imperativ: Präfix fehlt'));
});
test('label: Nomen mit Artikel, sonst Wort', () => {
  assert.strictEqual(LA.woerter.label('schere'), 'die Schere');
  assert.strictEqual(LA.woerter.label('stift'), 'der Stift');
  assert.strictEqual(LA.woerter.label('heft'), 'das Heft');
  assert.strictEqual(LA.woerter.label('rot'), 'rot');
  assert.strictEqual(LA.woerter.label('stift', 'pl'), 'die Stifte');
});
test('liste: Filter Niveau, Wortart, Kiste, Gruppen, mit Bild', () => {
  const ids = Object.keys(W);
  assert.ok(LA.woerter.liste({ niveau: 1 }).every(id => W[id].niveau === 1));
  assert.strictEqual(LA.woerter.liste({ niveau: 2 }).length, ids.length);
  assert.ok(LA.woerter.liste({ wortart: 'nomen' }).every(id => W[id].wortart === 'nomen'));
  assert.ok(LA.woerter.liste({ kisten: ['k2'] }).every(id => W[id].kisten.includes('k2')));
  assert.ok(!LA.woerter.liste({ mitBild: true }).some(id => W[id].bild === null));
  assert.ok(ids.some(id => W[id].bild === null), 'Testdaten brauchen einen Eintrag ohne Bild');
  assert.ok(!LA.woerter.liste({ ohneGruppen: ['testgruppe'] }).some(id => (W[id].gruppen || []).includes('testgruppe')));
});
test('pakete: Größe und Reihenfolge nach Häufigkeit', () => {
  const ids = LA.woerter.liste({ wortart: 'nomen' }).slice(0, 13);
  const p = LA.woerter.pakete(ids, 6);
  assert.deepStrictEqual(p.map(x => x.length), [6, 6, 1]);
  const h = p.flat().map(id => W[id].haeufigkeit || 3);
  for (let i = 1; i < h.length; i++) assert.ok(h[i - 1] <= h[i], 'Häufigkeit aufsteigend');
});
test('ablenker: 10 000 Ziehungen ohne Lösung, ohne verwechselbare, gleiche Wortart, anderes Bild', () => {
  const rng = LA.rng.mulberry32(7);
  const nomen = LA.woerter.liste({ wortart: 'nomen', mitBild: true });
  for (let i = 0; i < 10000; i++) {
    const id = nomen[i % nomen.length];
    const a = LA.woerter.ablenker(id, 3, rng);
    assert.strictEqual(a.length, 3, id);
    assert.strictEqual(new Set(a).size, 3);
    for (const x of a) {
      assert.notStrictEqual(x, id);
      assert.strictEqual(W[x].wortart, W[id].wortart);
      assert.notStrictEqual(W[x].bild, W[id].bild);
      assert.ok(W[x].bild !== null);
      assert.ok(!(W[id].verwechselbar || []).includes(x) && !(W[x].verwechselbar || []).includes(id), id + '/' + x);
    }
  }
});
test('ablenker: aus vorgegebenem Pool', () => {
  const pool = ['heft', 'buch', 'lineal', 'schere'];
  const a = LA.woerter.ablenker('stift', 2, LA.rng.mulberry32(3), { pool });
  assert.ok(a.every(x => pool.includes(x)));
});

test('Genus: Pflicht, außer bei Wörtern nur in der Mehrzahl', () => {
  const ohne = Object.assign({}, W.stift); delete ohne.genus;
  assert.ok(pruefeEintrag('x', ohne, BM).includes('genus fehlt'));
  const eltern = Object.values(W).find(e => e.nurMehrzahl);
  if (eltern) assert.deepStrictEqual(pruefeEintrag('x', eltern, BM), []);
});
test('Gegenleseliste dist/texte/woerterliste.txt', () => {
  const ART = { m: 'der', f: 'die', n: 'das' };
  const lines = ['Wortliste der DaZ-Lernapps – bitte gegenlesen (Artikel, Mehrzahl, Silben, Verbformen).', ''];
  for (const [id, e] of Object.entries(W)) {
    let l;
    if (e.wortart === 'nomen') l = (e.nurMehrzahl ? 'die ' + e.wort + ' (nur Mehrzahl)' : ART[e.genus] + ' ' + e.wort + ' – ' + (e.nurEinzahl ? '(nur Einzahl)' : 'die ' + e.plural + ' (' + e.plSilben.join('·') + ')'));
    else if (e.wortart === 'verb') l = e.wort + ' – ' + e.praesens.join(', ') + ' – ' + (e.hilfsverb === 'sein' ? 'ist ' : 'hat ') + e.partizip + (e.trennbar ? ' – trennbar: ' + e.trennbar : '');
    else if (e.wortart === 'adjektiv') l = e.wort + (e.komparativ ? ' – ' + e.komparativ : '');
    else l = e.wort;
    lines.push(l + ' – Silben ' + e.silben.join('·') + ' – ' + e.kisten.join(',').toUpperCase() + ' – N' + e.niveau + ' – Bild: ' + (e.bild || '–'));
  }
  fs.mkdirSync(path.join(ROOT, 'dist', 'texte'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'dist', 'texte', 'woerterliste.txt'), lines.join('\n') + '\n');
});
console.log(n + ' Tests bestanden (Wortliste).');
