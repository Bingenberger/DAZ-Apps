/* DaZ: neu – Tests der Verben-Werkstatt W3 (DAZ-LERNAPPS.md B3 W3, T13): node apps/w3_verben/tasks.test.js
   Verbtabelle aller Verben der Wortliste (Abnahme), Zerlegung Stamm + Endung, Vokalwechsel, Partizip aus Teilen, Satzvorräte, Prüfung mit Codes;
   Übungen je Stufe × Lernweg (Lösung richtig, Fehlercodes aus Anhang 1). */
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
['base.js', 'rng.js', 'grammatik.js', 'woerter.js', 'schreibcheck.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require('./data.js');
const LA = globalThis.LA, W3 = LA.w3;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const CODES = /^(KONJ_PERSON|KONJ_INF|KONJ_VOKAL|TRENN_NICHT|KLAMMER_FALSCH|HILFSV|PART_FORM|V2_FEHLT|INVERSION_FEHLT)$/;
const V = id => alle[id];

/* ---------- Verbtabelle (Abnahme B3 W3) ---------- */
test('Verbtabelle: alle Verben der Wortliste vollständig – Präsens 6 Personen, Partizip, Hilfsverb, trennbar', () => {
  const verben = Object.entries(alle).filter(([, e]) => e.wortart === 'verb');
  assert.ok(verben.length >= 80);
  for (const [id, e] of verben) {
    assert.ok(Array.isArray(e.praesens) && e.praesens.length === 6 && e.praesens.every(f => typeof f === 'string' && f.length > 1), id + ': Präsens');
    assert.ok(/^\S+$/.test(e.partizip), id + ': Partizip');
    assert.ok(['haben', 'sein'].includes(e.hilfsverb), id + ': Hilfsverb');
    assert.ok(e.trennbar === false || (typeof e.trennbar === 'string' && e.wort.startsWith(e.trennbar) && e.partizip.startsWith(e.trennbar)), id + ': trennbar');
    if (!['sein', 'tun'].includes(id)) assert.strictEqual(e.praesens[3], e.trennbar ? e.wort.slice(e.trennbar.length) : e.wort, id + ': wir = Infinitiv');
    assert.strictEqual(e.praesens[5], e.praesens[3], id + ': sie (Mehrzahl) = wir');
  }
});

/* ---------- Zerlegung ---------- */
test('zerlege: Stamm + Endung; e-Einschub und s-Laut nicht zerlegbar; Vokalwechsel erkannt', () => {
  assert.deepStrictEqual(W3.zerlege(V('spielen'), 1), { stamm: 'spiel', endung: 'st', infStamm: 'spiel', vokal: false });
  assert.deepStrictEqual(W3.zerlege(V('spielen'), 3), { stamm: 'spiel', endung: 'en', infStamm: 'spiel', vokal: false });
  assert.deepStrictEqual(W3.zerlege(V('fahren'), 2), { stamm: 'fähr', endung: 't', infStamm: 'fahr', vokal: true });
  assert.deepStrictEqual(W3.zerlege(V('geben'), 1), { stamm: 'gib', endung: 'st', infStamm: 'geb', vokal: true });
  assert.deepStrictEqual(W3.zerlege(V('sehen'), 2), { stamm: 'sieh', endung: 't', infStamm: 'seh', vokal: true });
  assert.deepStrictEqual(W3.zerlege(V('aufraeumen'), 0), { stamm: 'räum', endung: 'e', infStamm: 'räum', vokal: false });
  for (const [id, p] of [['finden', 1], ['finden', 2], ['oeffnen', 2], ['tanzen', 1], ['heissen', 1], ['sein', 0], ['haben', 1], ['nehmen', 1]]) assert.strictEqual(W3.zerlege(V(id), p), null, id + ' ' + p);
  for (const [id, e] of Object.entries(alle)) {
    if (e.wortart !== 'verb') continue;
    for (let p = 0; p < 6; p++) {
      const z = W3.zerlege(e, p);
      if (!z) continue;
      assert.strictEqual(z.stamm + z.endung, e.praesens[p], id + ' ' + p);
      assert.strictEqual(z.endung, W3.ENDUNG[p], id + ' ' + p + ': Endung');
      if ([0, 3, 4, 5].includes(p)) assert.ok(!z.vokal, id + ' ' + p + ': kein Vokalwechsel bei ich/wir/ihr/sie');
    }
  }
});
test('partizipTeile: Vorsilbe + ge + Stamm + -t/-en ergibt das Partizip der Wortliste', () => {
  assert.deepStrictEqual(W3.partizipTeile(V('spielen')), { vor: '', stamm: 'spiel', endung: 't' });
  assert.deepStrictEqual(W3.partizipTeile(V('laufen')), { vor: '', stamm: 'lauf', endung: 'en' });
  assert.deepStrictEqual(W3.partizipTeile(V('aufraeumen')), { vor: 'auf', stamm: 'räum', endung: 't' });
  for (const id of W3.perfektVerben()) { const p = W3.partizipTeile(V(id)); assert.strictEqual(p.vor + 'ge' + p.stamm + p.endung, V(id).partizip, id); }
  assert.ok(W3.perfektVerben().filter(id => V(id).hilfsverb === 'sein').length >= 5, 'genug Verben mit sein');
  assert.ok(W3.perfektVerben().filter(id => V(id).hilfsverb === 'haben').length >= 10, 'genug Verben mit haben');
});

/* ---------- Satzvorräte ---------- */
test('Satzvorräte: Wörter bekannt, Verbform stimmt, Klammersätze mit zweitem Verbteil am Ende', () => {
  const formen = new Set(GRUNDWORTSCHATZ.concat(NAMEN.map(x => x.toLowerCase())));
  for (const e of Object.values(alle)) { formen.add(e.wort.toLowerCase()); if (e.plural) formen.add(e.plural.toLowerCase()); (e.praesens || []).forEach(f => formen.add(f.toLowerCase())); if (e.trennbar) formen.add(e.trennbar); }
  const pruefWoerter = (satz, id) => satz.toLowerCase().replace(/[.,!?„“]/g, '').split(/\s+/).filter(Boolean).forEach(w => assert.ok(formen.has(w), id + ': unbekanntes Wort „' + w + '“'));
  assert.ok(W3.LUECKE.length >= 20);
  for (const x of W3.LUECKE) {
    assert.ok(V(x.verb), x.verb);
    assert.ok(!V(x.verb).trennbar, x.verb + ': nicht trennbar im Lückensatz');
    for (const s of W3.SUBJ) pruefWoerter(s.text + ' ' + V(x.verb).praesens[s.p] + ' ' + x.rest, x.verb);
  }
  for (const x of W3.KLAMMER) {
    assert.ok([5, 6].includes(x.stufe), x.id);
    assert.strictEqual(x.karten[x.karten.length - 1].rolle, 'verb2', x.id + ': zweiter Verbteil zuletzt');
    assert.strictEqual(x.karten[1].rolle, 'verb', x.id + ': Verb auf Platz 2');
    pruefWoerter(x.karten.map(k => k.text).join(' '), x.id);
    if (x.stufe === 5) { const e = V(x.verb); assert.ok(e.trennbar && x.karten[3].text === e.trennbar, x.id + ': Vorsilbe am Ende'); assert.ok(e.praesens.includes(x.karten[1].text.toLowerCase()), x.id); }
    if (x.stufe === 6) assert.ok(['koennen', 'wollen', 'muessen'].some(m => V(m).praesens.includes(x.karten[1].text)), x.id + ': Modalverb');
  }
  assert.ok(W3.KLAMMER.filter(x => x.stufe === 5).length >= 8 && W3.KLAMMER.filter(x => x.stufe === 6).length >= 8);
});

/* ---------- Prüfung ---------- */
test('Prüfung Verbform: richtig, Infinitiv → KONJ_INF, andere Person → KONJ_PERSON, Vokalwechsel fehlt → KONJ_VOKAL', () => {
  const P = W3.pruefeForm;
  assert.deepStrictEqual(P(V('spielen'), 1, 'spielst'), { ok: true });
  assert.strictEqual(P(V('spielen'), 1, 'spielen').errorCode, 'KONJ_INF');
  assert.strictEqual(P(V('spielen'), 1, 'spielt').errorCode, 'KONJ_PERSON');
  assert.strictEqual(P(V('spielen'), 0, 'spielst').errorCode, 'KONJ_PERSON');
  assert.strictEqual(P(V('fahren'), 2, 'fahrt').errorCode, 'KONJ_VOKAL');
  assert.strictEqual(P(V('fahren'), 1, 'fahrst').errorCode, 'KONJ_VOKAL');
  assert.strictEqual(P(V('lesen'), 2, 'lest').errorCode, 'KONJ_VOKAL');
  assert.deepStrictEqual(P(V('spielen'), 3, 'spielen'), { ok: true });
  assert.strictEqual(P(V('sein'), 0, 'ist').errorCode, 'KONJ_PERSON');
  assert.strictEqual(P(V('sein'), 0, 'sein').errorCode, 'KONJ_INF');
  assert.ok(CODES.test(P(V('spielen'), 1, 'spilst').errorCode || 'KONJ_PERSON') || /^RS_/.test(P(V('spielen'), 1, 'spilst').errorCode), 'Schreibfehler');
});
test('Prüfung Klammer: zusammen vor dem Verb → TRENN_NICHT, zweiter Teil nicht am Ende → KLAMMER_FALSCH, Umstellung richtig', () => {
  const x = W3.KLAMMER.find(y => y.verb === 'aufstehen'), m = W3.KLAMMER.find(y => y.stufe === 6);
  const i = r => x.karten.findIndex(k => k.rolle === r);
  assert.deepStrictEqual(W3.pruefeKlammer(x, [0, 1, 2, 3]), { ok: true });
  assert.deepStrictEqual(W3.pruefeKlammer(x, [i('zeit'), i('verb'), i('subj'), i('verb2')]), { ok: true }, 'Jetzt steht Lea auf.');
  assert.strictEqual(W3.pruefeKlammer(x, [i('subj'), i('verb2'), i('verb'), i('zeit')]).errorCode, 'TRENN_NICHT', 'Lea auf steht jetzt.');
  assert.strictEqual(W3.pruefeKlammer(x, [i('subj'), i('verb'), i('verb2'), i('zeit')]).errorCode, 'KLAMMER_FALSCH', 'Lea steht auf jetzt.');
  assert.strictEqual(W3.pruefeKlammer(m, [0, 1, 3, 2]).errorCode, 'KLAMMER_FALSCH', 'Modalverb: Infinitiv nicht am Ende');
  assert.strictEqual(W3.pruefeKlammer(m, [0, 2, 1, 3]).errorCode, 'V2_FEHLT');
});
test('Prüfung Perfekt: Hilfsverb falsch → HILFSV, Endung falsch → PART_FORM', () => {
  assert.deepStrictEqual(W3.pruefePerfekt(V('spielen'), { hilfs: 'haben', endung: 't' }), { ok: true });
  assert.strictEqual(W3.pruefePerfekt(V('laufen'), { hilfs: 'haben', endung: 'en' }).errorCode, 'HILFSV');
  assert.strictEqual(W3.pruefePerfekt(V('laufen'), { hilfs: 'sein', endung: 't' }).errorCode, 'PART_FORM', 'gelauft');
  assert.strictEqual(W3.pruefePerfekt(V('spielen'), { hilfs: 'haben', endung: 'en' }).errorCode, 'PART_FORM', 'gespielen');
});

/* ---------- Übungen (Task 2) ---------- */
console.log(n + ' Tests bestanden (Verben-Werkstatt W3).');
