/* DaZ: neu – Tests der Schreibprüfung (DAZ-LERNAPPS.md D3.7, T13.3): node tests/schreibcheck.test.js */
'use strict';
const assert = require('assert');
const path = require('path');
globalThis.LA_DATA = { manifest: {}, texts: {}, assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'schreibcheck.js'].forEach(f => require(path.join(__dirname, '..', 'core', f)));
const S = globalThis.LA.schreibcheck;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };

// [eingabe, ziel, ok, codes (müssen enthalten sein), lautgetreu, stellen (null = nicht geprüft)]
const TAB = [
  ['Stift', 'Stift', true, [], true, []],
  ['Hunt', 'Hund', false, ['RS_AUSLAUT'], true, [3]],
  ['fater', 'Vater', false, ['RS_GROSS', 'RS_LAUTGETREU'], true, null],
  ['schule', 'Schule', false, ['RS_GROSS'], true, [0]],
  ['Kinda', 'Kinder', false, ['RS_LAUTGETREU'], true, null],
  ['Fahrat', 'Fahrrad', false, ['RS_DOPPEL', 'RS_AUSLAUT'], true, null],
  ['Bal', 'Ball', false, ['RS_DOPPEL'], true, null],
  ['Schuhle', 'Schule', false, ['RS_DEHNUNG'], true, null],
  ['Schtift', 'Stift', false, ['RS_SP_ST'], true, null],
  ['Apel', 'Apfel', false, ['RS_LAUT_FEHLT'], false, null],
  ['Hnud', 'Hund', false, ['RS_DREHER'], false, null],
  ['Mause', 'Mäuse', false, ['RS_UMLAUT'], false, null],
  ['Mäuse', 'Mäuse', true, [], true, []],
  [' Stift ', 'Stift', true, [], true, []]
];
for (const [ein, ziel, ok, codes, laut, stellen] of TAB) {
  test(`${JSON.stringify(ein)} → ${ziel}`, () => {
    const r = S.pruefe(ein, ziel);
    assert.strictEqual(r.ok, ok, 'ok');
    for (const c of codes) assert.ok(r.codes.includes(c), 'Code ' + c + ' fehlt, erhalten: ' + r.codes.join(','));
    if (ok) assert.deepStrictEqual(r.codes, []);
    assert.strictEqual(r.lautgetreu, laut, 'lautgetreu');
    if (stellen) assert.deepStrictEqual(r.stellen, stellen, 'stellen');
  });
}
test('Groß/klein allein ist nicht lautgetreu-falsch', () => assert.ok(!S.pruefe('schule', 'Schule').codes.includes('RS_LAUTGETREU')));
test('stellen markieren bei fehlendem Buchstaben die Stelle', () => {
  const r = S.pruefe('Apel', 'Apfel');
  assert.deepStrictEqual(r.stellen, [2]);
});

console.log(n + ' Tests bestanden (Schreibprüfung).');
