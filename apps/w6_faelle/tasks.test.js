/* DaZ: neu – Tests der Fälle-Werkstatt W6 (DAZ-LERNAPPS.md B3 W6): node apps/w6_faelle/tasks.test.js
   Daten (Personen, Dinge, Satzvorlagen), Artikel je Fall, Prüfung mit Fehlercodes; Übungen je Stufe (app.tests.js). */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const alle = JSON.parse(fs.readFileSync(path.join(root, 'daten', 'woerter.json'), 'utf8'));
const manifest = require('./manifest.json');
const woerter = Object.fromEntries(manifest.woerter.map(id => [id, Object.assign({}, alle[id])]));
globalThis.LA_DATA = { manifest, woerter, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), fs.existsSync(path.join(__dirname, 'texts.json')) ? require('./texts.json') : {}), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'grammatik.js', 'woerter.js', 'schreibcheck.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require('./data.js');
const LA = globalThis.LA, W6 = LA.w6;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const CODES = /^(KASUS_AKK|KASUS_DAT|KASUS_NOM_UEBER|DAT_AKK)$/;

test('Wortliste: alle Wörter mit Bild und im Manifest; Personen/Tiere belebt, Dinge Nomen; alle drei Genera', () => {
  const ids = new Set(manifest.woerter);
  for (const id of manifest.woerter) assert.ok(alle[id] && alle[id].bild, id);
  for (const id of W6.PERSONEN.concat(W6.TIERE, W6.DINGE)) assert.ok(ids.has(id) && alle[id].wortart === 'nomen' && !alle[id].nurMehrzahl, id);
  for (const l of [W6.PERSONEN, W6.DINGE]) for (const g of ['m', 'f', 'n']) assert.ok(l.filter(id => alle[id].genus === g).length >= 3, g);
  for (const v of ['sehen', 'haben', 'brauchen', 'suchen', 'geben', 'helfen', 'zeigen']) assert.ok(ids.has(v), v);
});

test('Artikel-Drehscheibe: der/den/dem, die/die/der, das/das/dem', () => {
  assert.deepStrictEqual(W6.SCHEIBE, { m: ['der', 'den', 'dem'], f: ['die', 'die', 'der'], n: ['das', 'das', 'dem'] });
  assert.deepStrictEqual(W6.KASUS, ['nom', 'akk', 'dat']);
});

test('Satz mit Lücke: Ich sehe den Ball. / Ben hilft der Oma. / Lea gibt dem Baby Wasser. / Ich esse mit der Gabel. / Ich gehe zum Bäcker.', () => {
  const s = (v, id) => W6.satz(v, id);
  assert.strictEqual(s('sehen', 'ball').text, 'Ich sehe den Ball.');
  assert.strictEqual(s('haben', 'tasse').text, 'Ich habe die Tasse.');
  assert.strictEqual(s('suchen', 'buch').text, 'Ich suche das Buch.');
  assert.strictEqual(s('helfen', 'oma').text, 'Ben hilft der Oma.');
  assert.strictEqual(s('geben', 'baby').text, 'Lea gibt dem Baby Wasser.');
  assert.strictEqual(s('zeigen', 'opa').text, 'Mira zeigt dem Opa ihr Bild.');
  assert.strictEqual(s('mit_essen', 'gabel').text, 'Ich esse mit der Gabel.');
  assert.strictEqual(s('mit_fahren', 'bus').text, 'Ich fahre mit dem Bus.');
  assert.strictEqual(s('bei', 'oma').text, 'Ich bin bei der Oma.');
  assert.strictEqual(s('von', 'lehrerin').text, 'Das Geschenk ist von der Lehrerin.');
  assert.strictEqual(s('zu', 'baecker').text, 'Ich gehe zum Bäcker.');
  assert.strictEqual(s('zu', 'schule').text, 'Ich gehe zur Schule.');
  assert.strictEqual(s('sehen', 'ball').luecke, 'Ich sehe ___ Ball.');
  assert.strictEqual(s('zu', 'schule').luecke, 'Ich gehe ___ Schule.');
  assert.strictEqual(s('helfen', 'oma').kasus, 'dat');
  assert.strictEqual(s('sehen', 'ball').frage, 'Wen?');
  assert.strictEqual(s('helfen', 'oma').frage, 'Wem?');
});

test('Vorlagen passen zum Sinn: zeigen nur Menschen, haben/brauchen nur Dinge, bei/von ohne Verschmelzung (nur die), zu nur mit Ort oder Person', () => {
  for (const id of W6.passend('zeigen')) assert.ok(W6.PERSONEN.includes(id), 'zeigen ' + id);
  for (const v of ['haben', 'brauchen']) for (const id of W6.passend(v)) assert.ok(W6.DINGE.includes(id), v + ' ' + id);
  for (const v of ['bei', 'von']) for (const id of W6.passend(v)) assert.strictEqual(alle[id].genus, 'f', v + ' ' + id);
  for (const v of Object.keys(W6.VORLAGEN)) assert.ok(W6.passend(v).length >= 3, v);
  for (const v of Object.keys(W6.VORLAGEN)) for (const id of W6.passend(v)) assert.ok(!/ zu (dem|der) | (bei|von) dem /.test(W6.satz(v, id).text) && !/\bzu den\b/.test(W6.satz(v, id).text), W6.satz(v, id).text);
});

test('Karten: richtige Form und zwei falsche, alle verschieden; S1 nur der/den/dem', () => {
  const rng = LA.rng.mulberry32(6);
  for (const v of Object.keys(W6.VORLAGEN)) for (const id of W6.passend(v)) {
    const s = W6.satz(v, id), k = W6.karten(s, rng);
    assert.strictEqual(k.length, 3, v + id);
    assert.ok(k.includes(s.form) && new Set(k).size === 3, v + ' ' + id + ': ' + k);
  }
  assert.deepStrictEqual(W6.karten(W6.satz('sehen', 'ball'), rng).sort(), ['dem', 'den', 'der']);
  assert.deepStrictEqual(W6.karten(W6.satz('zu', 'oma'), rng).sort(), ['zu den', 'zum', 'zur']);
});

test('Prüfung: Nominativ statt Akk/Dat → KASUS_NOM_UEBER, Akk ↔ Dat → DAT_AKK, sonst KASUS_AKK / KASUS_DAT', () => {
  const p = (v, id, x) => W6.pruefe(W6.satz(v, id), x);
  assert.deepStrictEqual(p('sehen', 'ball', 'den'), { ok: true });
  assert.strictEqual(p('sehen', 'ball', 'der').errorCode, 'KASUS_NOM_UEBER');
  assert.strictEqual(p('sehen', 'ball', 'dem').errorCode, 'DAT_AKK');
  assert.strictEqual(p('haben', 'tasse', 'der').errorCode, 'DAT_AKK');
  assert.strictEqual(p('haben', 'tasse', 'den').errorCode, 'KASUS_AKK');
  assert.strictEqual(p('helfen', 'oma', 'die').errorCode, 'KASUS_NOM_UEBER');
  assert.strictEqual(p('helfen', 'opa', 'den').errorCode, 'DAT_AKK');
  assert.strictEqual(p('geben', 'baby', 'das').errorCode, 'KASUS_NOM_UEBER');
  assert.strictEqual(p('geben', 'baby', 'den').errorCode, 'KASUS_DAT');
  assert.strictEqual(p('zu', 'baecker', 'zur').errorCode, 'KASUS_DAT');
  assert.strictEqual(p('zu', 'baecker', 'zu den').errorCode, 'DAT_AKK');
  assert.deepStrictEqual(p('zu', 'schule', 'zur'), { ok: true });
});

test('Wer macht was?: mindestens ein maskulines Nomen, Rollen am Artikel eindeutig; „Den Hund sieht die Katze.“ → Katze', () => {
  const s = W6.werSatz('hund', 'katze', 'sieht', 'obj');
  assert.strictEqual(s.text, 'Den Hund sieht die Katze.');
  assert.strictEqual(s.wer, 'katze');
  assert.strictEqual(W6.werSatz('opa', 'baby', 'sucht', 'subj').text, 'Der Opa sucht das Baby.');
  assert.strictEqual(W6.werSatz('maedchen', 'hund', 'sieht', 'obj').text, 'Das Mädchen sieht der Hund.');
  assert.strictEqual(W6.werSatz('maedchen', 'hund', 'sieht', 'obj').wer, 'hund');
  const rng = LA.rng.mulberry32(9);
  for (let i = 0; i < 300; i++) {
    const s2 = W6.werZufall(rng);
    assert.ok([s2.wer, s2.wen].some(id => alle[id].genus === 'm'), s2.text);
    assert.notStrictEqual(s2.wer, s2.wen);
    assert.notStrictEqual(alle[s2.wer].bild, alle[s2.wen].bild);
    const [a] = s2.text.split(' ');
    assert.ok(['Der', 'Den', 'Die', 'Das'].includes(a), s2.text);
  }
});

test('Fall-Detektiv: genau ein Wort falsch (der Artikel), Korrektur = Satz; nie zwei richtige Lesarten', () => {
  const rng = LA.rng.mulberry32(12);
  for (let i = 0; i < 300; i++) {
    const d = W6.detektiv(rng);
    const falsch = d.woerter.filter((w, j) => w !== d.richtig[j]);
    assert.strictEqual(falsch.length, 1, d.woerter.join(' '));
    assert.strictEqual(d.woerter[d.stelle], falsch[0]);
    assert.strictEqual(d.richtig.join(' '), d.satz.text);
    assert.ok(CODES.test(d.code), d.code);
  }
});

test('Final: n-Deklination – den Hasen, dem Jungen (nie „den Hase“, „dem Junge“), auch in Wer macht was? und im Detektiv', () => {
  assert.strictEqual(W6.satz('sehen', 'hase').text, 'Ich sehe den Hasen.');
  assert.strictEqual(W6.satz('sehen', 'hase').luecke, 'Ich sehe ___ Hasen.');
  assert.strictEqual(W6.satz('helfen', 'junge').text, 'Ben hilft dem Jungen.');
  assert.strictEqual(W6.werSatz('mann', 'hase', 'sieht', 'subj').text, 'Der Mann sieht den Hasen.');
  assert.strictEqual(W6.werSatz('junge', 'katze', 'sieht', 'obj').text, 'Den Jungen sieht die Katze.');
  assert.strictEqual(W6.werSatz('junge', 'katze', 'sieht', 'subj').text, 'Der Junge sieht die Katze.');
  for (const v of Object.keys(W6.VORLAGEN)) for (const id of W6.passend(v)) assert.ok(!/\b(den|dem) (Junge|Hase)\b/.test(W6.satz(v, id).text), W6.satz(v, id).text);
  const rng = LA.rng.mulberry32(21);
  for (let i = 0; i < 2000; i++) { const s = W6.werZufall(rng).text, d = W6.detektiv(rng).richtig.join(' '); assert.ok(!/\b(den|dem) (Junge|Hase)\b/.test(s + ' ' + d), s + ' / ' + d); }
});

test('Final: Wer macht was? ohne Bilder, die sich in der Bedeutung decken (Kind ↔ Junge/Mädchen, Mann ↔ Junge, Frau ↔ Mädchen)', () => {
  const rng = LA.rng.mulberry32(22), BANN = ['junge|mann', 'frau|maedchen'];
  for (let i = 0; i < 2000; i++) {
    const s = W6.werZufall(rng);
    assert.ok(![s.wer, s.wen].includes('kind'), s.text);
    assert.ok(!BANN.includes([s.wer, s.wen].sort().join('|')), s.text);
  }
});

test('Final: bei/von nur mit Oma, Ärztin, Lehrerin (nie „bei der Freundin“)', () => {
  for (const v of ['bei', 'von']) assert.deepStrictEqual(W6.passend(v).slice().sort(), ['aerztin', 'lehrerin', 'oma']);
});

if (fs.existsSync(path.join(__dirname, 'app.js'))) require('./app.tests.js')(test, { LA, W6, alle, manifest, CODES, assert });
console.log(n + ' Tests bestanden (w6_faelle).');
