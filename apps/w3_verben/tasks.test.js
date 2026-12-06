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
require('./app.js');
const M = LA.app.modes, MF = manifest.modes.filter(m => !m.free);
const levelsFor = (m, lp) => m.levels.filter(l => { const lv = manifest.levels.find(x => x.id === l); return m.profiles.includes(lp) && (!lv.profiles || lv.profiles.includes(lp)); });
/** Falsche Antwort je Übung (typischer Fehler). */
function falsch(tk) {
  const d = tk.data, e = V(d.id || d.verb);
  switch (tk.kind) {
    case 'wastut': return d.choices.find(x => x !== tk.solution);
    case 'ichdu': return d.formen ? { form: d.formen.find(f => f !== tk.solution.form) } : { stamm: tk.solution.stamm, endung: W3.ENDUNG.find(x => x !== tk.solution.endung) };
    case 'luecke': return d.choices ? d.choices.find(x => x !== tk.solution) : W3.infinitiv(e) === tk.solution ? e.praesens[0] : W3.infinitiv(e);
    case 'trennbar': case 'modal': return tk.solution.slice().reverse();
    case 'perfekt': return { hilfs: tk.solution.hilfs === 'haben' ? 'sein' : 'haben', endung: tk.solution.endung };
    case 'forscher': return tk.solution.slice(1);
  }
}
test('Übungen: je Übung × Stufe × Lernweg 300 Aufgaben – Lösung richtig, typischer Fehler mit Code aus Anhang 1, Hilfen', () => {
  const ALLE = /^(KONJ_PERSON|KONJ_INF|KONJ_VOKAL|TRENN_NICHT|KLAMMER_FALSCH|HILFSV|PART_FORM|V2_FEHLT|INVERSION_FEHLT|WORT_VERWECHSELT)$/;
  for (const m of MF) for (const lp of ['F', 'S']) for (const level of levelsFor(m, lp)) {
    const rng = LA.rng.mulberry32(level * 7 + (lp === 'F' ? 1 : 2));
    for (let i = 0; i < 300; i++) {
      const tk = M[m.id].generate(level, lp, rng), tag = m.id + ' ' + lp + ' S' + level + ' ' + tk.key;
      assert.ok(/^w3\|/.test(tk.key), tag);
      assert.ok(M[m.id].check(tk, tk.solution).ok, tag + ': Lösung richtig');
      const r = M[m.id].check(tk, falsch(tk));
      assert.ok(!r.ok && ALLE.test(r.errorCode), tag + ': Fehler ' + JSON.stringify(falsch(tk)) + ' → ' + r.errorCode);
      assert.ok(tk.hints.length === 2 && tk.hints[1].stage === 2, tag + ': zwei Hilfen');
      assert.ok(manifest.errorCodes[r.errorCode], tag + ': Code im Manifest: ' + r.errorCode);
    }
  }
});
test('Ich, du, er: S2 nur ich/du/er und regelmäßig, S3 alle Personen, S4 Vokalwechsel oder sein/haben; N1 nur bis S2', () => {
  const rng = LA.rng.mulberry32(5), seen = { 3: new Set(), 4: new Set() };
  for (let i = 0; i < 400; i++) {
    const a = M.ichdu.generate(2, 'F', rng); assert.ok(a.data.p <= 2 && !W3.zerlege(V(a.data.id), a.data.p).vokal, a.key);
    const b = M.ichdu.generate(3, 'S', rng); seen[3].add(b.data.p);
    const c = M.ichdu.generate(4, 'S', rng); assert.ok(c.data.formen ? ['sein', 'haben'].includes(c.data.id) : W3.zerlege(V(c.data.id), c.data.p).vokal, c.key); seen[4].add(c.data.formen ? 'form' : 'vokal');
  }
  assert.strictEqual(seen[3].size, 6); assert.strictEqual(seen[4].size, 2);
  assert.deepStrictEqual(levelsFor(manifest.modes.find(m => m.id === 'ichdu'), 'F'), [2]);
  const t4 = M.ichdu.generate(4, 'S', LA.rng.mulberry32(9));
  if (!t4.data.formen) { assert.strictEqual(M.ichdu.check(t4, { stamm: W3.zerlege(V(t4.data.id), t4.data.p).infStamm, endung: t4.solution.endung }).errorCode, 'KONJ_VOKAL'); }
  const t2 = M.ichdu.generate(2, 'F', LA.rng.mulberry32(3));
  if (t2.data.p !== 3 && t2.data.p !== 5) assert.strictEqual(M.ichdu.check(t2, { endung: 'en' }).errorCode, 'KONJ_INF');
});
test('Verb im Satz: N1 drei verschiedene Karten mit Lösung und Infinitiv, S2 nur ich/du/er; Perfekt S7 nur haben, S8 auch sein', () => {
  const rng = LA.rng.mulberry32(11);
  let sein = 0;
  for (let i = 0; i < 300; i++) {
    const a = M.luecke.generate(2, 'F', rng);
    assert.strictEqual(new Set(a.data.choices).size, 3, a.key); assert.ok(a.data.choices.includes(a.solution) && a.data.choices.includes(V(a.data.id).wort), a.key);
    assert.ok(a.data.p <= 2, a.key);
    assert.strictEqual(V(M.perfekt.generate(7, 'S', rng).data.id).hilfsverb, 'haben');
    if (V(M.perfekt.generate(8, 'S', rng).data.id).hilfsverb === 'sein') sein++;
  }
  assert.ok(sein > 120 && sein < 240, 'S8: etwa 60 % sein (' + sein + ')');
});
test('Verb-Forscher: drei Verben mit Vokalwechsel unter sechs; fehlt eins → KONJ_VOKAL', () => {
  const tk = M.forscher.generate(9, 'S', LA.rng.mulberry32(2));
  assert.strictEqual(tk.data.ids.length, 6); assert.strictEqual(tk.solution.length, 3);
  for (const id of tk.solution) assert.ok(W3.hatVokalwechsel(V(id)), id);
  for (const id of tk.data.ids.filter(x => !tk.solution.includes(x))) assert.ok(!W3.hatVokalwechsel(V(id)), id);
  assert.strictEqual(M.forscher.check(tk, tk.solution.slice(0, 2)).errorCode, 'KONJ_VOKAL');
});
test('Personen-Kärtchen: eigenes Bild für alle acht Personen', () => {
  for (const p of W3.PERSONEN) assert.ok(/^<svg[\s\S]*<circle/.test(LA.app.personBild(p.id)), p.id);
  assert.strictEqual(new Set(W3.PERSONEN.map(p => LA.app.personBild(p.id))).size, 8, 'acht verschiedene Bilder');
});
/* ---------- Final (Abschlussprüfung) ---------- */
const TRANSITIV = ['machen', 'finden', 'nehmen', 'geben', 'oeffnen', 'holen', 'tragen', 'zeigen', 'anziehen', 'ausziehen', 'kaufen', 'suchen', 'ankreuzen', 'einkreisen',
  'ausleihen', 'abschreiben', 'ausmalen', 'aufraeumen', 'kochen', 'waschen', 'lesen', 'essen', 'trinken', 'schreiben', 'malen', 'fragen', 'helfen', 'hoeren', 'sehen', 'lernen', 'sprechen', 'werfen'];
test('Final W3: „Was tut sie?“ und Perfekt – Verben mit Ergänzung nennen sie („Sie öffnet das Fenster.“, „Lea hat das Fenster geöffnet.“)', () => {
  const rng = LA.rng.mulberry32(4);
  for (let i = 0; i < 600; i++) {
    for (const tk of [M.wastut.generate(1, 'S', rng), M.perfekt.generate(8, 'S', rng)]) {
      const id = tk.data.id;
      if (!TRANSITIV.includes(id)) continue;
      assert.ok(W3.OBJEKT[id], id + ': Ergänzung fehlt in W3.OBJEKT');
      assert.ok(tk.say.includes(' ' + W3.OBJEKT[id] + ' ') || tk.say.includes(' ' + W3.OBJEKT[id] + '.'), tk.kind + ' ' + id + ': „' + tk.say + '“');
    }
  }
  const tk = M.perfekt.generate(7, 'S', LA.rng.mulberry32(1));
  assert.ok(M.perfekt.check(tk, tk.solution).ok);
});
test('Final W3: ähnliche Verbbilder nie zusammen zur Wahl (gehen/laufen, geben/nehmen, schreiben/ankreuzen …)', () => {
  const GRUPPEN = [['gehen', 'kommen', 'laufen', 'holen', 'tragen'], ['kaufen', 'geben', 'nehmen', 'ausleihen'], ['schreiben', 'abschreiben'], ['malen', 'ausmalen'],      /* ankreuzen/einkreisen bleiben Ablenker füreinander: K0 übt den Unterschied */
    ['lernen', 'lesen'], ['fragen', 'sprechen'], ['springen', 'tanzen'], ['zeigen', 'werfen']];
  const rng = LA.rng.mulberry32(6);
  for (let i = 0; i < 800; i++) {
    const tk = M.wastut.generate(1, 'S', rng);
    for (const g of GRUPPEN) if (g.includes(tk.solution)) for (const c of tk.data.choices) if (c !== tk.solution) assert.ok(!g.includes(c), tk.solution + ' mit ' + c);
  }
});
test('Final W3: haben – „habt“ für er/du und „habst“ sind KONJ_PERSON, nicht KONJ_VOKAL', () => {
  assert.strictEqual(W3.pruefeForm(V('haben'), 2, 'habt').errorCode, 'KONJ_PERSON');
  assert.strictEqual(W3.pruefeForm(V('haben'), 1, 'habst').errorCode, 'KONJ_PERSON');
  assert.strictEqual(W3.pruefeForm(V('fahren'), 2, 'fahrt').errorCode, 'KONJ_VOKAL');
  assert.ok(!W3.hatVokalwechsel(V('haben')) && W3.hatVokalwechsel(V('nehmen')));
});
test('Final W3: Perfekt-Hinweis nennt alle Verben mit ist aus der Übung (auch aufstehen)', () => {
  const tk = M.perfekt.generate(8, 'S', LA.rng.mulberry32(3));
  for (const id of W3.perfektVerben().filter(x => V(x).hilfsverb === 'sein')) assert.ok(tk.hints[0].text.includes(V(id).wort), 'Hinweis ohne ' + id + ': ' + tk.hints[0].text);
});

test('Final K13: Ergänzung passt zum Bild – waschen zeigt Hände (Bild haende-waschen), nicht die Möhre', () => {
  assert.strictEqual(V('waschen').bild, 'haende-waschen');
  assert.strictEqual(W3.OBJEKT.waschen, 'die Hände');
});

console.log(n + ' Tests bestanden (Verben-Werkstatt W3).');
