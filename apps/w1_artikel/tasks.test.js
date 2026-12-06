/* DaZ: neu – Generator- und Prüffunktions-Tests der Artikel-Werkstatt W1 (DAZ-LERNAPPS.md B3 W1, T13): node apps/w1_artikel/tasks.test.js
   Je Übung × Stufe × Lernweg viele Aufgaben: Lösung passt zur Wortliste, Fehlercodes nach Anhang 1, Kisten-Filter mit Rückfall. */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..', '..');
const manifest = require('./manifest.json');
const alle = JSON.parse(fs.readFileSync(path.join(root, 'daten', 'woerter.json'), 'utf8'));
const woerter = Object.fromEntries(manifest.woerter.map(id => [id, Object.assign({}, alle[id], { bild: alle[id].bild || null })]));
globalThis.LA_DATA = { manifest, woerter, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), require('./texts.json')), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'grammatik.js', 'woerter.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js'].forEach(f => require(path.join(root, 'core', f)));
require('./app.js');
const LA = globalThis.LA;
const W1 = LA.app.W1;
const N = 10000;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const placeholder = s => /\{\w+\}/.test(s);
const LPS = ['F', 'S'];
const levelsOf = (modeId, lp) => LA.engine.levels(manifest, modeId, lp).map(l => l.id);
const setze = app => { LA.profiles.root = { settings: { app } }; };
const zuruecksetzen = () => { LA.profiles.root = null; };
const mode = id => LA.app.modes[id];

/* ---------- Wortauswahl ---------- */
test('Manifest: genau 80 Wörter mit Bild, alle aus den Kisten K0–K7', () => {
  const teil = new Set(manifest.teilwoerter || []);      // DaZ K10: Teilwörter der Komposita (die Feder hat seit K10 ein Bild) zählen nicht als Bildwörter
  assert.deepStrictEqual([...teil].sort(), ['arbeit', 'blei', 'feder', 'hof', 'maeppchen', 'plan', 'ranzen', 'regen', 'strumpf', 'stunde', 'tier']);
  const mitBild = manifest.woerter.filter(id => alle[id].bild && !teil.has(id));
  assert.strictEqual(mitBild.length, 80);
  for (const id of mitBild) assert.ok(alle[id].kisten.some(k => /^k[0-7]$/.test(k)), id + ' aus K0–K7');
  for (const id of manifest.woerter) assert.strictEqual(alle[id].wortart, 'nomen', id);
});

test('Final K10: Teilwörter mit Bild (die Feder) sind nie Aufgabe der Bildübungen', () => {
  let n = 0;
  for (const lp of LPS) for (let level = 1; level <= 7; level++) {
    const p = W1.pool(lp, level); n += p.length;
    assert.ok(!p.some(id => manifest.teilwoerter.includes(id)), lp + ' Stufe ' + level + ': ' + p.filter(id => manifest.teilwoerter.includes(id)));
  }
  assert.ok(n > 0);
});

test('Garagen je Stufe', () => {
  assert.deepStrictEqual(W1.garagen(1), ['m', 'f']);
  assert.deepStrictEqual(W1.garagen(2), ['m', 'f', 'n']);
  assert.deepStrictEqual(W1.garagen(3), ['m', 'f', 'n', 'pl']);
  assert.deepStrictEqual(W1.garagen(4), ['ein', 'eine']);
  assert.deepStrictEqual(W1.garagen(5), ['kein', 'keine']);
  assert.deepStrictEqual(W1.SYM, { m: '●', f: '▲', n: '■', pl: '◆' });
});

test('Wortvorrat: nur Nomen mit Bild; N1 nur Kernwortschatz', () => {
  for (const lp of LPS) for (let level = 1; level <= 5; level++) {
    const p = W1.pool(lp, level);
    assert.ok(p.length >= 8, lp + level + ': ' + p.length);
    for (const id of p) assert.ok(woerter[id].bild, id + ' mit Bild');
    if (lp === 'F') assert.ok(p.every(id => woerter[id].niveau === 1), 'N1 nur Niveau 1');
  }
});

/* ---------- Garagen-Spiel ---------- */
for (const lp of LPS) for (const level of levelsOf('garagen', lp)) {
  test('Garagen-Spiel Stufe ' + level + ' ' + lp + ': ' + N + ' Aufgaben', () => {
    const rng = LA.rng.mulberry32(level * 31 + lp.length);
    let pl = 0;
    for (let i = 0; i < N; i++) {
      const t = mode('garagen').generate(level, lp, rng), e = woerter[t.data.id];
      assert.ok(W1.garagen(level).includes(t.solution), 'Lösung ist eine Garage: ' + t.solution);
      assert.ok(t.key && t.prompt && !placeholder(t.prompt));
      for (const h of t.hints) assert.ok(h.text && !placeholder(h.text), h.text);
      if (t.data.zahl === 'pl') { pl++; assert.ok(!e.nurEinzahl, 'Mehrzahl nur mit Mehrzahl'); assert.strictEqual(t.solution, 'pl'); }
      else if (level <= 3) assert.strictEqual(t.solution, e.genus);
      if (level !== 3) assert.ok(!e.nurMehrzahl && e.genus, 'ohne Genus nur in Stufe 3');
      if (level === 1) assert.notStrictEqual(e.genus, 'n', 'Stufe 1 ohne Neutrum');
      if (level >= 4) assert.ok(!e.nurEinzahl, 'ein/kein nicht bei Wörtern ohne Mehrzahl (ein Wasser): ' + t.data.id);
      if (level === 4) assert.strictEqual(t.solution, e.genus === 'f' ? 'eine' : 'ein');
      if (level === 5) assert.strictEqual(t.solution, e.genus === 'f' ? 'keine' : 'kein');
    }
    if (level === 3) assert.ok(pl / N >= 0.25 && pl / N <= 0.4, 'Anteil Mehrzahl ' + (pl / N).toFixed(3));
    else assert.strictEqual(pl, 0);
  });
}

test('Garagen-Spiel: keine Wiederholung in einer Runde', () => {
  for (const lp of LPS) for (const level of levelsOf('garagen', lp)) for (let s = 0; s < 200; s++) {
    const size = lp === 'F' ? 5 : 8;
    const r = new LA.engine.Round({ appId: 'w1', modeId: 'garagen', mode: mode('garagen'), level, lp, size, rng: LA.rng.mulberry32(s + 1) });
    const seen = new Set();
    for (let i = 0; i < size; i++) { const t = r.next(); assert.ok(!seen.has(t.data.id), level + lp + ' doppelt ' + t.data.id); seen.add(t.data.id); r.submit(t.solution); }
  }
});

test('Garagen-Spiel: Prüfung mit Fehlercodes', () => {
  const g = mode('garagen'), rng = LA.rng.mulberry32(1);
  const stift = g.make('stift', 2, 'S', rng);
  assert.deepStrictEqual(g.check(stift, 'm'), { ok: true });
  assert.deepStrictEqual(g.check(stift, 'f'), { ok: false, errorCode: 'ART_GENUS', data: { richtung: 'f>m' } });
  const stifte = g.make('stift', 3, 'S', rng, 'pl');
  assert.strictEqual(stifte.solution, 'pl');
  assert.strictEqual(g.check(stifte, 'm').errorCode, 'ART_PL');
  assert.strictEqual(g.check(g.make('schere', 3, 'S', rng, 'sg'), 'pl').errorCode, 'ART_PL');
  const ein = g.make('stift', 4, 'S', rng);
  assert.deepStrictEqual(g.check(ein, 'eine'), { ok: false, errorCode: 'ART_UNBEST', data: { richtung: 'eine>ein' } });
  assert.strictEqual(g.check(g.make('schere', 5, 'S', rng), 'kein').errorCode, 'ART_UNBEST');
});

test('Garagen-Spiel: Lob und Hilfe 2 nennen das Wort mit Artikel', () => {
  const g = mode('garagen'), rng = LA.rng.mulberry32(2);
  const t = g.make('schere', 2, 'F', rng);
  assert.strictEqual(g.praise(t), 'Richtig! Das ist die Schere.');
  assert.strictEqual(t.hints.find(x => x.stage === 2).text, 'Das heißt: die Schere.');
  assert.strictEqual(t.say, 'Schere', 'vorgelesen wird nur das Wort');
  const pl = g.make('stift', 3, 'S', rng, 'pl');
  assert.strictEqual(g.praise(pl), 'Richtig! Das sind die Stifte.');
  assert.strictEqual(pl.say, 'Stifte');
  assert.strictEqual(g.praise(g.make('schere', 4, 'S', rng)), 'Richtig! Das ist eine Schere.');
  assert.strictEqual(g.praise(g.make('apfel', 5, 'S', rng)), 'Richtig! Das ist kein Apfel.');
});

/* ---------- Welcher Artikel fehlt? ---------- */
test('Lückensatz: Sätze mit Artikel nach Merkmal, Mehrzahl, ein/eine, kein/keine', () => {
  assert.strictEqual(W1.satz('stift', 2, 'sg'), 'Der Stift liegt auf dem Tisch.');
  assert.strictEqual(W1.satz('stift', 3, 'pl'), 'Die Stifte liegen auf dem Tisch.');
  assert.strictEqual(W1.satz('apfel', 1, 'sg'), 'Der Apfel ist lecker.');
  assert.strictEqual(W1.satz('mama', 1, 'sg'), 'Die Mama lacht.');
  assert.strictEqual(W1.satz('eltern', 3, 'pl'), 'Die Eltern lachen.');
  assert.strictEqual(W1.satz('kopf', 2, 'sg'), 'Der Kopf tut weh.');
  assert.strictEqual(W1.satz('wasser', 2, 'sg'), 'Das Wasser ist kalt.');
  assert.strictEqual(W1.satz('schere', 4, 'sg'), 'Das ist eine Schere.');
  assert.strictEqual(W1.satz('apfel', 5, 'sg'), 'Das ist kein Apfel.');
  assert.strictEqual(W1.satz('deutsch', 2, 'sg'), null, 'Deutsch (Fach) hat keinen Satz');
});
for (const lp of LPS) for (const level of levelsOf('luecke', lp)) {
  test('Lückensatz Stufe ' + level + ' ' + lp + ': ' + N + ' Aufgaben', () => {
    const rng = LA.rng.mulberry32(level * 7 + lp.length), wahl = { 1: ['der', 'die'], 2: ['der', 'die', 'das'], 3: ['der', 'die', 'das'], 4: ['ein', 'eine'], 5: ['kein', 'keine'] }[level];
    let pl = 0;
    for (let i = 0; i < N; i++) {
      const t = mode('luecke').generate(level, lp, rng), e = woerter[t.data.id];
      assert.deepStrictEqual(t.data.wahl, wahl);
      assert.ok(wahl.includes(t.solution));
      const satz = t.data.vor + (t.data.vor ? t.solution : t.solution[0].toUpperCase() + t.solution.slice(1)) + t.data.nach;
      assert.strictEqual(satz, W1.satz(t.data.id, level, t.data.zahl), 'Satz mit Lösung');
      assert.ok(!placeholder(t.prompt) && t.hints.every(x => !placeholder(x.text)));
      assert.notStrictEqual(t.data.id, 'deutsch');
      if (level >= 4) assert.ok(!e.nurEinzahl, 'ein/kein nicht bei Wörtern ohne Mehrzahl: ' + t.data.id);
      if (t.data.zahl === 'pl') { pl++; assert.strictEqual(t.solution, 'die'); assert.ok(!e.nurEinzahl); }
      if (level === 1) assert.notStrictEqual(e.genus, 'n');
    }
    if (level === 3) assert.ok(pl / N >= 0.25 && pl / N <= 0.4, 'Anteil Mehrzahl ' + pl / N);
  });
}
test('Lückensatz: Prüfung, Lob, Hilfe 2', () => {
  const l = mode('luecke'), rng = LA.rng.mulberry32(3);
  const t = l.make('stift', 2, 'S', rng);
  assert.deepStrictEqual(l.check(t, 'der'), { ok: true });
  assert.deepStrictEqual(l.check(t, 'die'), { ok: false, errorCode: 'ART_GENUS', data: { richtung: 'f>m' } });
  assert.strictEqual(l.praise(t), 'Richtig! Der Stift liegt auf dem Tisch.');
  assert.strictEqual(t.hints.find(x => x.stage === 2).text, 'Das heißt: Der Stift liegt auf dem Tisch.');
  const p = l.make('stift', 3, 'S', rng, 'pl');
  assert.deepStrictEqual(l.check(p, 'der'), { ok: false, errorCode: 'ART_PL' });
  assert.deepStrictEqual(l.check(l.make('schere', 4, 'S', rng), 'ein'), { ok: false, errorCode: 'ART_UNBEST', data: { richtung: 'ein>eine' } });
  assert.strictEqual(l.check(l.make('apfel', 5, 'S', rng), 'keine').errorCode, 'ART_UNBEST');
  assert.strictEqual(l.praise(l.make('apfel', 5, 'S', rng)), 'Richtig! Das ist kein Apfel.');
});

/* ---------- N2: Ein, eine – der, die, das · Kein, keine · Wörter zusammensetzen ---------- */
test('Paare: Stufe 4, zwei Lücken, Lösung [unbestimmt, bestimmt]', () => {
  const m = mode('paare'), rng = LA.rng.mulberry32(4);
  assert.deepStrictEqual(levelsOf('paare', 'S'), [4]);
  assert.deepStrictEqual(levelsOf('paare', 'F'), []);
  for (let i = 0; i < N; i++) {
    const t = m.generate(4, 'S', rng), e = woerter[t.data.id];
    assert.deepStrictEqual(t.solution, [e.genus === 'f' ? 'eine' : 'ein', { m: 'der', f: 'die', n: 'das' }[e.genus]]);
    assert.deepStrictEqual(t.data.wahl, ['ein', 'eine', 'der', 'die', 'das']);
    assert.ok(!e.nurEinzahl && !e.nurMehrzahl);
  }
  const b = m.make('stift', 4, 'S', rng);
  assert.strictEqual(b.loesung, 'Das ist ein Stift. Der Stift liegt auf dem Tisch');
  assert.deepStrictEqual(m.check(b, ['ein', 'der']), { ok: true });
  assert.deepStrictEqual(m.check(b, ['eine', 'der']), { ok: false, errorCode: 'ART_UNBEST', data: { richtung: 'eine>ein' } });
  assert.deepStrictEqual(m.check(b, ['ein', 'das']), { ok: false, errorCode: 'ART_GENUS', data: { richtung: 'n>m' } });
  assert.deepStrictEqual(m.check(b, ['der', 'der']), { ok: false, errorCode: 'ART_UNBEST', data: { richtung: 'der>ein' } });
  assert.strictEqual(m.praise(b), 'Richtig! Das ist ein Stift. Der Stift liegt auf dem Tisch.');
});
test('Kein, keine: Stufe 5, Karten ein/eine/kein/keine', () => {
  const m = mode('kein'), rng = LA.rng.mulberry32(5);
  assert.deepStrictEqual(levelsOf('kein', 'S'), [5]);
  for (let i = 0; i < N; i++) {
    const t = m.generate(5, 'S', rng), e = woerter[t.data.id];
    assert.strictEqual(t.solution, e.genus === 'f' ? 'keine' : 'kein');
    assert.deepStrictEqual(t.data.wahl, ['ein', 'eine', 'kein', 'keine']);
    assert.ok(!e.nurEinzahl);
  }
  const a = m.make('apfel', 5, 'S', rng);
  assert.strictEqual(a.loesung, 'Das ist kein Apfel');
  assert.deepStrictEqual(m.check(a, 'ein'), { ok: false, errorCode: 'ART_UNBEST', data: { richtung: 'ein>kein' } });
  assert.strictEqual(m.praise(a), 'Richtig! Das ist kein Apfel.');
});
test('Komposita: Stufe 6, nur Wörter mit Teilen, Artikel vom letzten Wort', () => {
  const m = mode('komposita'), rng = LA.rng.mulberry32(6);
  assert.deepStrictEqual(levelsOf('komposita', 'S'), [6]);
  const gesehen = new Set();
  for (let i = 0; i < N; i++) {
    const t = m.generate(6, 'S', rng), e = woerter[t.data.id];
    assert.ok(e.teile, 'Kompositum: ' + t.data.id);
    assert.deepStrictEqual(t.data.teile, e.teile);
    assert.strictEqual(t.solution, woerter[e.teile[1]].genus);
    gesehen.add(t.data.id);
  }
  assert.ok(gesehen.size >= 10, 'alle Komposita kommen dran: ' + gesehen.size);
  const h = m.make('hausaufgabe', 6, 'S', rng);
  assert.strictEqual(h.data.gleichung, 'das Haus + die Aufgabe =');
  assert.deepStrictEqual(m.check(h, 'f'), { ok: true });
  assert.deepStrictEqual(m.check(h, 'n'), { ok: false, errorCode: 'KOMP_ERSTES' });
  assert.deepStrictEqual(m.check(h, 'm'), { ok: false, errorCode: 'ART_GENUS', data: { richtung: 'm>f' } });
  assert.strictEqual(h.hints.find(x => x.stage === 1).text, 'Schau auf das letzte Wort: die Aufgabe.');
  assert.strictEqual(m.praise(h), 'Richtig! Das ist die Hausaufgabe.');
});
test('Teilwörter ohne Bild erscheinen nie als Bildaufgabe (Review Focus 3)', () => {
  for (const id of Object.keys(LA.app.modes)) {
    const m = mode(id);
    if (!m.generate) continue;
    for (const lp of LPS) for (const level of levelsOf(id, lp)) {
      const rng = LA.rng.mulberry32(level + 50);
      for (let i = 0; i < 500; i++) assert.ok(woerter[m.generate(level, lp, rng).data.id].bild, id + ': Wort mit Bild');
    }
  }
});

/* ---------- Regel-Detektiv (Profi, Stufe 7) ---------- */
test('Regeln und Ausnahmen aus der Wortliste', () => {
  assert.deepStrictEqual(W1.REGELN.map(r => [r.id, r.genus]), [['chen', 'n'], ['ung', 'f'], ['in', 'f'], ['e', 'f']]);
  assert.deepStrictEqual(W1.regelVon('lehrerin'), { regel: 'in', ausnahme: false });
  assert.deepStrictEqual(W1.regelVon('cousin'), { regel: 'in', ausnahme: true });
  assert.strictEqual(W1.regelVon('bein'), null, 'Bein ist keine Person: gehört nicht zur Regel');
  assert.deepStrictEqual(W1.regelVon('maedchen'), { regel: 'chen', ausnahme: false });
  assert.deepStrictEqual(W1.regelVon('knochen'), { regel: 'chen', ausnahme: true });
  assert.deepStrictEqual(W1.regelVon('wohnung'), { regel: 'ung', ausnahme: false });
  assert.deepStrictEqual(W1.regelVon('schere'), { regel: 'e', ausnahme: false });
  assert.strictEqual(W1.regelVon('stift'), null);
  assert.deepStrictEqual(W1.ausnahmen('e').sort(), ['auge', 'junge', 'kaese', 'knie', 'name']);
  assert.deepStrictEqual(W1.ausnahmen('chen'), ['knochen']);
  assert.deepStrictEqual(W1.ausnahmen('in'), ['cousin']);
  assert.deepStrictEqual(W1.ausnahmen('ung'), []);
});
test('Regel-Detektiv: ' + N + ' Aufgaben, drei Unterformen, nie eine Ausnahme als Regelbeispiel (Review Focus 5)', () => {
  const m = mode('regel'), rng = LA.rng.mulberry32(7), zahl = { wort: 0, regel: 0, ausnahme: 0 };
  assert.deepStrictEqual(levelsOf('regel', 'S'), [7]);
  assert.deepStrictEqual(levelsOf('regel', 'F'), []);
  let aus = 0;
  for (let i = 0; i < N; i++) {
    const t = m.generate(7, 'S', rng), r = W1.REGELN.find(x => x.id === t.data.regel);
    zahl[t.data.sub]++;
    assert.ok(t.prompt && !placeholder(t.prompt) && t.hints.every(x => !placeholder(x.text)), t.prompt);
    if (t.data.sub === 'wort') {
      assert.deepStrictEqual(W1.regelVon(t.data.id), { regel: r.id, ausnahme: false });
      assert.strictEqual(t.solution, r.genus);
      assert.strictEqual(t.data.stamm + t.data.endung, woerter[t.data.id].wort);
    }
    if (t.data.sub === 'regel') {
      assert.strictEqual(t.solution, { m: 'der', f: 'die', n: 'das' }[r.genus]);
      for (const b of t.data.beispiele) assert.deepStrictEqual(W1.regelVon(b), { regel: r.id, ausnahme: false }, 'Beispiel ' + b);
    }
    if (t.data.sub === 'ausnahme') {
      const ist = W1.regelVon(t.data.id).ausnahme;
      assert.strictEqual(t.solution, ist ? 'ausnahme' : 'regel');
      if (ist) aus++;
    }
  }
  assert.ok(zahl.wort && zahl.regel && zahl.ausnahme, JSON.stringify(zahl));
  assert.ok(aus / zahl.ausnahme >= 0.4 && aus / zahl.ausnahme <= 0.6, 'Anteil Ausnahmen ' + (aus / zahl.ausnahme).toFixed(2));
});
test('Regel-Detektiv: Prüfung, Lob, Hilfen', () => {
  const m = mode('regel'), rng = LA.rng.mulberry32(8);
  const w = m.make('wort|maedchen', 7, 'S', rng);
  assert.deepStrictEqual([w.data.stamm, w.data.endung], ['Mäd', 'chen']);
  assert.deepStrictEqual(m.check(w, 'n'), { ok: true });
  assert.deepStrictEqual(m.check(w, 'f'), { ok: false, errorCode: 'ART_GENUS', data: { richtung: 'f>n' } });
  assert.strictEqual(m.praise(w), 'Richtig! Das ist das Mädchen.');
  assert.strictEqual(w.hints[0].text, 'Schau auf das Ende: -chen.');
  const r = m.make('regel|ung', 7, 'S', rng);
  assert.strictEqual(r.prompt, 'Wörter mit -ung haben den Artikel …');
  assert.deepStrictEqual(m.check(r, 'die'), { ok: true });
  assert.deepStrictEqual(m.check(r, 'das'), { ok: false, errorCode: 'ART_GENUS', data: { richtung: 'n>f' } });
  assert.strictEqual(m.praise(r), 'Richtig! Wörter mit -ung haben den Artikel die.');
  const a = m.make('ausnahme|junge', 7, 'S', rng);
  assert.strictEqual(a.prompt, 'Wörter mit -e haben meist den Artikel die. Und der Junge?');
  assert.deepStrictEqual(m.check(a, 'ausnahme'), { ok: true });
  assert.deepStrictEqual(m.check(a, 'regel'), { ok: false, errorCode: 'ART_GENUS', data: { regel: 'e' } });
  assert.strictEqual(m.praise(a), 'Richtig! Der Junge ist eine Ausnahme.');
  assert.strictEqual(m.praise(m.make('ausnahme|schere', 7, 'S', rng)), 'Richtig! Die Schere passt zur Regel.');
});

/* ---------- Artikel-Memory ---------- */
test('Memory: 8 Karten, jede hat einen Partner mit gleichem Artikel, Stufe 3 mit genau 2 Mehrzahlkarten', () => {
  assert.ok(manifest.modes.find(m => m.id === 'memory').free, 'freie Übung');
  for (const lp of LPS) for (const level of [1, 2, 3]) for (let s = 0; s < 500; s++) {
    const k = W1.memoryKarten(level, lp, LA.rng.mulberry32(s + 1));
    assert.strictEqual(k.length, 8);
    const schl = k.map(x => x.key), zaehl = {};
    schl.forEach(x => { zaehl[x] = (zaehl[x] || 0) + 1; });
    for (const x of schl) assert.ok(zaehl[x] >= 2 && zaehl[x] % 2 === 0, 'gerade Anzahl je Artikel: ' + JSON.stringify(zaehl));
    assert.strictEqual(new Set(k.map(x => x.id + x.zahl)).size, 8, 'keine Karte doppelt');
    for (const x of k) {
      const e = woerter[x.id];
      assert.ok(e.bild);
      assert.strictEqual(x.key, x.zahl === 'pl' ? 'pl' : e.genus);
      if (x.zahl === 'pl') assert.ok(!e.nurEinzahl);
    }
    if (level === 1) assert.deepStrictEqual(zaehl, { m: 4, f: 4 }, 'Stufe 1: der und die');
    if (level === 2) assert.ok(!zaehl.pl && zaehl.m && zaehl.f && zaehl.n, 'Stufe 2: der, die, das');
    if (level === 3) assert.strictEqual(zaehl.pl, 2, 'Stufe 3: zwei Mehrzahlkarten');
    if (lp === 'F') assert.ok(k.every(x => woerter[x.id].niveau === 1));
  }
});

test('Memory: Kisten-Filter, Rückfall auf alle Wörter, wenn die Kiste nicht reicht', () => {
  setze({ kiste: 'k4' });
  const k = W1.memoryKarten(1, 'S', LA.rng.mulberry32(1));
  assert.ok(k.every(x => woerter[x.id].kisten.includes('k4')), 'Familie: ' + k.map(x => x.id).join(','));
  setze({ kiste: 'k0' });
  for (let s = 0; s < 50; s++) for (const level of [1, 2, 3]) assert.strictEqual(W1.memoryKarten(level, 'F', LA.rng.mulberry32(s)).length, 8);
  zuruecksetzen();
});

/* ---------- Schlussprüfung ---------- */
test('Final #1: Regel -in nur für Personen formuliert', () => {
  const m = mode('regel'), rng = LA.rng.mulberry32(9);
  assert.strictEqual(m.make('regel|in', 7, 'S', rng).prompt, 'Personen mit -in haben den Artikel …');
  assert.strictEqual(m.make('ausnahme|cousin', 7, 'S', rng).prompt, 'Personen mit -in haben den Artikel die. Und der Cousin?');
});
test('Final #2: Memory Stufe 3 erklärt, dass Mehrzahl nur zu Mehrzahl passt', () => {
  assert.strictEqual(W1.memoryText(1), 'Finde zwei Karten mit dem gleichen Artikel.');
  assert.strictEqual(W1.memoryText(3), 'Finde zwei Karten mit dem gleichen Artikel. Mehrzahl passt nur zu Mehrzahl.');
});
test('Final #3: Kisten-Filter nur, wenn die Kiste eine Runde füllt und jede Garage braucht', () => {
  for (const k of ['k0', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7']) {
    setze({ kiste: k });
    for (const lp of LPS) for (const level of [1, 2, 3, 4, 5]) {
      const p = W1.pool(lp, level);
      assert.ok(p.length >= (lp === 'F' ? 5 : 8), k + lp + level + ': ' + p.length + ' Wörter');
      const g = new Set(p.map(id => woerter[id].genus));
      for (const x of (level === 1 ? ['m', 'f'] : level <= 3 ? ['m', 'f', 'n'] : ['f'])) assert.ok(g.has(x), k + lp + level + ': Garage ' + x + ' kommt vor');
    }
  }
  zuruecksetzen();
});
test('Final #6: Hilfe bei Regel oder Ausnahme ohne „zu das“', () => {
  const h = mode('regel').make('ausnahme|knochen', 7, 'S', LA.rng.mulberry32(1)).hints[0].text;
  assert.strictEqual(h, 'Sagt man „der Knochen“? Passt das zur Regel?');
});

/* ---------- Kisten-Filter (Review Focus 1) ---------- */
test('Kisten-Filter: nur Wörter der Kiste, Rückfall bei zu wenigen', () => {
  setze({ kiste: 'k6' });
  const p = W1.pool('S', 2);
  assert.ok(p.length >= 4 && p.every(id => woerter[id].kisten.includes('k6')), 'nur K6: ' + p.join(','));
  setze({ kiste: 'k0' });
  for (const id of Object.keys(LA.app.modes)) {
    const m = mode(id);
    if (!m.generate) continue;
    for (const lp of LPS) for (const level of levelsOf(id, lp)) {
      const rng = LA.rng.mulberry32(level);
      for (let i = 0; i < 200; i++) assert.ok(m.generate(level, lp, rng).solution != null, id + level + lp);
    }
  }
  zuruecksetzen();
});

console.log(n + ' Tests bestanden (w1_artikel).');
