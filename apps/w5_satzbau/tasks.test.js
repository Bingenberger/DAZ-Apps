/* DaZ: neu – Tests der Satzbau-Werkstatt W5 (DAZ-LERNAPPS.md B3 W5, T13): node apps/w5_satzbau/tasks.test.js
   Satzvorrat: jede zulässige Stellung richtig, typische Lernerstellungen mit Code (≥ 100 Fälle), Wörter bekannt; Übungen; Satzbau-Stufe. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const alle = JSON.parse(fs.readFileSync(path.join(root, 'daten', 'woerter.json'), 'utf8'));
const { GRUNDWORTSCHATZ, NAMEN } = require(path.join(root, 'tools', 'kiste_pruefen.js'));
const manifest = require('./manifest.json');
const woerter = Object.fromEntries(manifest.woerter.map(id => [id, Object.assign({}, alle[id], { bild: alle[id].bild || null })]));
globalThis.LA_DATA = { manifest, woerter, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'grammatik.js', 'woerter.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require('./data.js');
require('./app.js');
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
    const si = x.karten.findIndex(k => k.rolle === 'subj'), vi = x.karten.findIndex(k => k.rolle === 'verb');
    const subjOk = o => x.typ === 'ns' || si < 0 || o[0] === si || o[o.indexOf(vi) + 1] === si;      // Subjekt vorn oder direkt nach dem Verb
    for (const o of G.stellungen(x.karten, x.typ)) assert.strictEqual(W5.pruefe(x, o).ok, subjOk(o), x.id + ' ' + o.join());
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

test('Prüfung: Subjekt nicht im Vorfeld → direkt nach dem Verb (bzw. der Chunk-Karte), sonst Fehler mit Code', () => {
  const by = id => W5.SAETZE.find(x => x.id === id);
  const fall = (id, worte, code, chunk) => {
    const x = chunk ? W5.chunk(by(id)) : by(id), order = worte.map(w => x.karten.findIndex(k => k.text.toLowerCase() === w.toLowerCase()));
    assert.ok(order.every(i => i >= 0) && order.length === x.karten.length, id + ': Karten ' + worte.join(' '));
    const r = W5.pruefe(x, order);
    assert.ok(!r.ok, id + ': „' + worte.join(' ') + '“ muss falsch sein');
    assert.strictEqual(r.errorCode, code, id + ' ' + worte.join(' '));
  };
  fall('j_stift', ['hast', 'einen Stift', 'du'], 'FRAGE_STELLUNG');
  fall('w_sport', ['wann', 'hast', 'Sport', 'du'], 'FRAGE_STELLUNG');
  fall('w_sport', ['wann hast', 'Sport', 'du'], 'FRAGE_STELLUNG', true);
  fall('j_hilft', ['hilft', 'der Lehrerin', 'Jonas'], 'FRAGE_STELLUNG');
  fall('u_haus', ['heute', 'malt', 'ein Haus', 'Ali'], 'INVERSION_FEHLT');
  const ok = (id, worte) => { const x = by(id), o = worte.map(w => x.karten.findIndex(k => k.text.toLowerCase() === w.toLowerCase())); assert.ok(W5.pruefe(x, o).ok, id + ': ' + worte.join(' ')); };
  ok('u_haus', ['heute', 'malt', 'Ali', 'ein Haus']);
  ok('u_haus', ['Ali', 'malt', 'heute', 'ein Haus']);
  ok('u_haus', ['ein Haus', 'malt', 'Ali', 'heute']);
  ok('k_malen', ['ein Bild', 'will', 'Lea', 'malen']);
});
test('Satz-Detektiv: falsche Ja/Nein-Frage ist keine Aussagefrage (Subjekt + Verb vorn)', () => {
  for (const x of W5.SAETZE.filter(y => y.typ === 'jn')) for (const f of W5.fehlstellungen(x)) {
    const r0 = x.karten[f.order[0]].rolle, r1 = x.karten[f.order[1]].rolle;
    assert.ok(!(r0 === 'subj' && r1 === 'verb'), x.id + ': „' + W5.text(x, f.order) + '“ klingt gesprochen richtig');
  }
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

/* ---------- Übungen ---------- */
const MODES = ['hoeren', 'bild', 'umstellen', 'fragen', 'klammer', 'weil', 'detektiv'];
const levelsOf = (m, lp) => LA.engine.levels(manifest, m, lp).map(l => l.id);
const mode = id => LA.app.modes[id];
const satzVon = t => W5.SAETZE.find(x => x.id === t.data.satz);
const placeholder = s => /\{\w+\}/.test(s);

test('Manifest: Stufen 1–8, N1 nur 1–3, Bildwörter des Satzvorrats im Manifest, Fehlercodes nur aus Anhang 1', () => {
  assert.deepStrictEqual(manifest.levels.map(l => l.id), [1, 2, 3, 4, 5, 6, 7, 8]);
  for (const m of MODES) for (const l of levelsOf(m, 'F')) assert.ok(l <= 3, m + ' F ' + l);
  for (const x of W5.SAETZE) assert.ok(manifest.woerter.includes(x.bild), x.bild);
  assert.deepStrictEqual(Object.keys(manifest.errorCodes).sort(), ['FRAGE_STELLUNG', 'INVERSION_FEHLT', 'KLAMMER_OFFEN', 'NS_VERB', 'SATZZEICHEN', 'V2_FEHLT', 'V_ENDE_HS']);
  assert.strictEqual(manifest.modes.find(m => m.id === 'hoeren').nichtleser, 'stimme');
  for (const m of manifest.modes.filter(m => m.id !== 'hoeren')) assert.strictEqual(m.nichtleser, false, m.id);
});

test('Jede Übung × Stufe × Lernweg: Satz passt zur Übung, Lösung richtig, Texte vollständig, keine Wiederholung in 5 Aufgaben', () => {
  const PASST = { hoeren: () => true, bild: x => x.typ === 'aussage', umstellen: x => x.start != null, fragen: x => x.typ === 'jn' || x.typ === 'w',
    klammer: x => x.karten.some(k => k.rolle === 'verb2'), weil: x => x.typ === 'ns', detektiv: () => true };
  for (const m of MODES) for (const lp of ['F', 'S']) for (const lv of levelsOf(m, lp)) {
    const rng = LA.rng.mulberry32(lv * 7 + lp.length), seen = [];
    for (let i = 0; i < 300; i++) {
      const t = mode(m).generate(lv, lp, rng), x = satzVon(t);
      assert.ok(x, m + ': Satz ' + t.data.satz);
      assert.ok(PASST[m](x), m + ' ' + lv + ': ' + x.id);
      assert.ok(lv === 7 ? x.stufe >= 2 && x.stufe <= 6 : x.stufe === lv, m + ' ' + lv + ': Stufe ' + x.stufe);
      assert.ok(mode(m).check(t, t.solution).ok, m + ' ' + lv + ' ' + x.id + ': Lösung richtig');
      assert.ok(!placeholder(t.prompt) && t.hints.every(hh => !placeholder(hh.text)) && !placeholder(t.praise || ''), m + ': Platzhalter');
      assert.ok(t.hints[1].text.includes(m === 'umstellen' ? t.say : W5.text(x)), m + ': H2 nennt den Satz');
      assert.strictEqual(t.key, 'w5|' + x.id + '|' + m);
      assert.strictEqual(mode(m).praise(t), t.praise, m + ': Lob über mode.praise');
      if (i < 5) { assert.ok(!seen.includes(x.id), m + ' ' + lv + ': Wiederholung ' + x.id); seen.push(x.id); }
    }
  }
});

test('Satz hören und legen: Satz wird gesprochen, Verb an Platz 3 → V2_FEHLT', () => {
  const t = mode('hoeren').make(W5.SAETZE.find(x => x.id === 's2_bild'), 'S', LA.rng.mulberry32(1));
  assert.strictEqual(t.say, 'Lea malt heute ein Bild.');
  assert.ok(t.spoken.endsWith('Lea malt heute ein Bild.'));
  assert.strictEqual(mode('hoeren').check(t, [0, 2, 1, 3]).errorCode, 'V2_FEHLT');
  assert.ok(mode('hoeren').check(t, [2, 1, 0, 3]).ok, 'Heute malt Lea ein Bild. ist auch richtig');
  assert.strictEqual(mode('hoeren').check(t, [0, 1]).ok, false);
});

test('Fragen bauen: Satzzeichen wählen; Punkt → SATZZEICHEN; N1 W-Frage als Chunk, N2 frei', () => {
  const jn = mode('fragen').make(W5.SAETZE.find(x => x.id === 'j_malt'), 'S', LA.rng.mulberry32(1));
  assert.deepStrictEqual(jn.solution, { order: [0, 1, 2], zeichen: '?' });
  assert.strictEqual(mode('fragen').check(jn, { order: [0, 1, 2], zeichen: '.' }).errorCode, 'SATZZEICHEN');
  assert.strictEqual(mode('fragen').check(jn, { order: [1, 0, 2], zeichen: '?' }).errorCode, 'FRAGE_STELLUNG');
  const w = W5.SAETZE.find(x => x.id === 'w_wohnt');
  assert.strictEqual(mode('fragen').make(w, 'F', LA.rng.mulberry32(1)).data.karten.length, 2);
  assert.strictEqual(mode('fragen').make(w, 'F', LA.rng.mulberry32(1)).data.karten[0].text, 'wo wohnt');
  assert.strictEqual(mode('fragen').make(w, 'S', LA.rng.mulberry32(1)).data.karten.length, 3);
});

test('Umstell-Probe: Anfangskarte steht fest davor, Verb an Platz 1 des Streifens; Subjekt zuerst → INVERSION_FEHLT', () => {
  const x = W5.SAETZE.find(s => s.id === 'u_haus'), t = mode('umstellen').make(x, 'S', LA.rng.mulberry32(1));
  assert.strictEqual(t.data.anfang, 'Heute');
  assert.strictEqual(t.data.vorlage, 'Ali malt heute ein Haus.');
  assert.deepStrictEqual(t.data.karten.map(k => k.text), ['Ali', 'malt', 'ein Haus']);
  const iv = t.data.karten.findIndex(k => k.rolle === 'verb'), is = t.data.karten.findIndex(k => k.rolle === 'subj'), io = t.data.karten.findIndex(k => k.rolle === 'obj');
  assert.ok(mode('umstellen').check(t, [iv, is, io]).ok);
  assert.strictEqual(mode('umstellen').check(t, [is, iv, io]).errorCode, 'INVERSION_FEHLT');
  assert.ok(t.praise.includes('Heute malt Ali ein Haus.'));
});

test('Satzklammer und weil-Sätze: KLAMMER_OFFEN, NS_VERB; Hauptsatz davor', () => {
  const k = mode('klammer').make(W5.SAETZE.find(x => x.id === 'k_malen'), 'S', LA.rng.mulberry32(1));
  assert.strictEqual(mode('klammer').check(k, [0, 1, 3, 2]).errorCode, 'KLAMMER_OFFEN');
  assert.strictEqual(k.hints[0].text, 'Der zweite Verbteil steht am Ende.');
  const n = mode('weil').make(W5.SAETZE.find(x => x.id === 'n_durst'), 'S', LA.rng.mulberry32(1));
  assert.strictEqual(n.data.vor, 'Ich trinke Wasser,');
  assert.strictEqual(mode('weil').check(n, [0, 1, 3, 2]).errorCode, 'NS_VERB');
  assert.strictEqual(n.hints[0].text, 'Im Nebensatz steht das Verb am Ende.');
});

test('Satz-Detektiv: drei Sätze, genau einer falsch; falscher Satz nicht erkannt → dessen Code; reparieren', () => {
  const rng = LA.rng.mulberry32(3);
  for (let i = 0; i < 200; i++) {
    const t = mode('detektiv').generate(7, 'S', rng);
    assert.strictEqual(t.data.saetze.length, 3);
    const falsch = t.data.saetze.filter(s => !s.ok);
    assert.strictEqual(falsch.length, 1);
    const fi = t.data.saetze.indexOf(falsch[0]), andere = t.data.saetze.findIndex(s => s.ok);
    assert.strictEqual(mode('detektiv').check(t, { pick: andere }).errorCode, t.data.code);
    assert.ok(!mode('detektiv').check(t, { pick: fi, order: t.data.falschOrder }).ok);
    assert.ok(mode('detektiv').check(t, { pick: fi, order: t.solution.order }).ok);
    assert.strictEqual(t.solution.pick, fi);
    assert.ok(falsch[0].text !== W5.text(satzVon(t)));
  }
});

test('Satz-Erfinder ist eine freie Übung (zu zweit, Stufe 8)', () => {
  assert.strictEqual(typeof mode('erfinder').free, 'function');
  const m = manifest.modes.find(x => x.id === 'erfinder');
  assert.ok(m.free && m.partner);
  assert.deepStrictEqual(m.levels, [8]);
});

/* ---------- Lehrkraft: Satzbau-Stufe ---------- */
const eintrag = (id, m, ok, hint) => ({ app: 'w5', mode: m, level: 1, task: 'w5|' + id + '|' + m, ok, hint });
const viele = (id, m, n, ok, hint) => Array.from({ length: n }, () => eintrag(id, m, ok, hint));
test('Satzbau-Stufe: höchste Stufe mit ≥ 10 Aufgaben und ≥ 80 % ohne Hilfe; Hilfe zählt nicht; Stufe 7 zählt zur Stufe des Satzes', () => {
  const S = LA.app.satzbauStufe;
  assert.strictEqual(S({ log: [] }).stufe, null);
  assert.strictEqual(S({ log: viele('s2_bild', 'hoeren', 10, true, 0) }).stufe, 2);
  assert.strictEqual(S({ log: viele('s2_bild', 'hoeren', 10, true, 0).concat(viele('k_malen', 'klammer', 12, true, 1)) }).stufe, 2, 'mit Hilfe nicht sicher');
  assert.strictEqual(S({ log: viele('s2_bild', 'hoeren', 10, true, 0).concat(viele('u_haus', 'umstellen', 9, true, 0)) }).stufe, 2, 'zu wenig Aufgaben');
  const log = viele('s1_malt', 'hoeren', 2, false, 0).concat(viele('s1_malt', 'hoeren', 8, true, 0), viele('n_durst', 'weil', 6, true, 0), viele('n_jacke', 'detektiv', 4, true, 0));
  const r = S({ log });
  assert.strictEqual(r.stufe, 6, 'Stufe 6 aus weil + gemischt (Detektiv)');
  assert.strictEqual(r.grieshaber, 4);
  assert.deepStrictEqual(r.zeilen.find(z => z.stufe === 1), { stufe: 1, n: 10, p: 80 });
  assert.ok(S({ log: log.concat([{ app: 'k1', mode: 'saetze', task: 'saetze:Ich bin froh.', ok: true, hint: 0 }]) }).stufe === 6, 'fremde Einträge stören nicht');
});
test('Satzbau-Stufe: Text für den Lehrkraftbereich mit Hinweis „keine Sprachstandsdiagnose“', () => {
  const tx = LA.app.stufeTexte({ log: viele('s2_bild', 'hoeren', 10, true, 0) });
  assert.strictEqual(tx[0], 'Höchste sicher gebaute Stufe: 2 (Vier Satzglieder, Ja/Nein-Fragen, Grießhaber 1).');
  assert.ok(tx.some(x => /keine Sprachstandsdiagnose/.test(x)));
  assert.ok(LA.app.stufeTexte({ log: [] })[0].startsWith('Noch keine Stufe sicher'));
});

module.exports = { test, LA };
if (require.main === module) console.log(n + ' Tests bestanden (w5_satzbau).');
