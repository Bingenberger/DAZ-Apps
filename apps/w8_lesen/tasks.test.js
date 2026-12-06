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
const test = (name, fn) => { if (process.env.ALLE) { try { fn(); n++; console.log('  ✔ ' + name); } catch (e) { console.log('  ✘ ' + name + ': ' + e.message.split('\n')[0]); process.exitCode = 1; } return; } fn(); n++; console.log('  ✔ ' + name); };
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
  assert.ok(Object.keys(neu).length >= 1 && Object.values(neu).every(id => woerter[id].bild && woerter[id].wortart === 'nomen'), 'Wort-Hilfe nur für Nomen mit Bild');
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
require('./app.js');
const M = LA.app.modes, MF = manifest.modes.filter(m => !m.free);
const levelsFor = (m, lp) => m.levels.filter(l => { const lv = manifest.levels.find(x => x.id === l); return m.profiles.includes(lp) && (!lv.profiles || lv.profiles.includes(lp)); });
/** Falsche Antwort je Übung. */
function falsch(tk) {
  const d = tk.data;
  switch (tk.kind) {
    case 'wort': case 'satzbild': return d.choices.find(x => String(x) !== String(tk.solution));
    case 'stimmt': return tk.solution === 'ja' ? 'nein' : 'ja';
    case 'liesmach': return { ding: tk.solution.ding, ort: W8.SZENE.orte.map(o => o.id).find(o => o !== tk.solution.ort) };
    case 'text': return d.sub === 'rf' ? (tk.solution === 'ja' ? 'nein' : 'ja') : d.sub === 'reihe' ? tk.solution.slice().reverse() : d.choices.find(x => String(x) !== String(tk.solution));
    case 'wosteht': return (tk.solution + 1) % d.saetze;
    case 'geschichte': return tk.solution.slice().reverse();
  }
}
const ERWARTET = { wort: ['LV_WORT'], satzbild: ['LV_LOKAL'], stimmt: ['LV_LOKAL'], liesmach: ['LV_LOKAL'], text: ['LV_LOKAL', 'LV_GLOBAL', 'LV_SCHLUSS', 'LV_REIHE', 'LV_WORT'], wosteht: ['LV_LOKAL', 'LV_WORT'], geschichte: ['LV_REIHE'] };
test('Übungen: je Übung × Stufe × Lernweg 200 Aufgaben – Lösung richtig, falsche Antwort mit LV-Code, zwei Hilfen, Wort-Hilfen im Protokoll', () => {
  assert.deepStrictEqual(MF.map(m => m.id).sort(), Object.keys(ERWARTET).sort());
  for (const m of MF) for (const lp of ['F', 'S']) for (const level of levelsFor(m, lp)) {
    const rng = LA.rng.mulberry32(level * 7 + (lp === 'F' ? 1 : 2));
    for (let i = 0; i < 200; i++) {
      const tk = M[m.id].generate(level, lp, rng), tag = m.id + ' ' + lp + ' S' + level + ' ' + tk.key;
      assert.ok(/^w8\|/.test(tk.key), tag);
      const ok = M[m.id].check(tk, tk.solution);
      assert.ok(ok.ok, tag + ': Lösung richtig');
      const r = M[m.id].check(tk, falsch(tk));
      assert.ok(!r.ok && ERWARTET[m.id].includes(r.errorCode) && manifest.errorCodes[r.errorCode], tag + ': Fehler → ' + r.errorCode);
      assert.ok(tk.hints.length === 2 && tk.hints[1].stage === 2, tag + ': zwei Hilfen');
      assert.ok(tk.prompt && tk.say, tag + ': Anweisung');
      if (m.id === 'text' || m.id === 'wosteht') { tk.wortHilfen = 2; assert.strictEqual(M[m.id].check(tk, tk.solution).data.wortHilfen, 2, tag + ': Wort-Hilfen'); }
    }
  }
});
test('Stufen: Texte S4 aus N1, S5/S6 aus N2 mit passender Länge; N1 hat nur Stufen 1–4', () => {
  for (const [lp, level, pool] of [['F', 4, W8.texte.N1], ['S', 4, W8.texte.N1], ['S', 5, W8.texte.N2.filter(t => t.stufe === 5)], ['S', 6, W8.texte.N2.filter(t => t.stufe === 6)]]) {
    const rng = LA.rng.mulberry32(level), seen = new Set();
    for (let i = 0; i < 300; i++) { const tk = M.text.generate(level, lp, LA.rng.mulberry32(i * 13 + level)); assert.ok(pool.some(t => t.id === tk.data.text), lp + level + ' ' + tk.data.text); seen.add(tk.data.text); }
    assert.ok(seen.size >= pool.length / 2, lp + level + ': viele Texte (' + seen.size + ')');
    void rng;
  }
  for (const m of manifest.modes) assert.ok(levelsFor(m, 'F').every(l => l <= 4), m.id);
});
test('Text und Fragen: eine Runde = alle Fragen eines Texts nacheinander', () => {
  const rng = LA.rng.mulberry32(77), n = M.text.roundSize(5, 'S');
  const tks = Array.from({ length: n }, () => M.text.generate(5, 'S', rng));
  assert.strictEqual(new Set(tks.map(x => x.data.text)).size, 1);
  assert.deepStrictEqual(tks.map(x => x.data.frage), Array.from({ length: n }, (_, i) => i));
  const tx = W8.texte.N2.find(t => t.id === tks[0].data.text);
  assert.strictEqual(n, tx.fragen.length);
});
test('Wo steht das?: Lösung ist die Satz-Kennung der Stelle; nur dieser Satz ist richtig', () => {
  const rng = LA.rng.mulberry32(5);
  for (let i = 0; i < 300; i++) {
    const tk = M.wosteht.generate(i % 2 ? 6 : 4, i % 2 ? 'S' : 'F', rng);
    const tx = W8.texte.N1.concat(W8.texte.N2).find(t => t.id === tk.data.text), f = tx.fragen[tk.data.frage];
    assert.strictEqual(tk.solution, f.stelle[0]);
    for (let k = 0; k < tx.saetze.length; k++) assert.strictEqual(M.wosteht.check(tk, k).ok, k === f.stelle[0], tk.key + ' Satz ' + k);
  }
});
test('Wort und Bild: N1 drei Bilder mit Silben, N2 vier Bilder und Blitzlesen; Satz und Bild: drei Bilder, genau eines passt', () => {
  const rng = LA.rng.mulberry32(8);
  for (let i = 0; i < 200; i++) {
    const a = M.wort.generate(1, 'F', rng), b = M.wort.generate(1, 'S', rng);
    assert.strictEqual(a.data.choices.length, 3); assert.ok(a.data.silben && !a.data.blitz);
    assert.strictEqual(b.data.choices.length, 4); assert.ok(b.data.blitz);
    for (const tk of [a, b]) { assert.strictEqual(new Set(tk.data.choices.map(id => alle[id].bild)).size, tk.data.choices.length, tk.key + ': Bilder verschieden'); assert.ok(tk.data.choices.includes(tk.solution)); }
    const s = M.satzbild.generate(3, 'S', rng);
    assert.strictEqual(s.data.bilder.length, 3);
    assert.strictEqual(s.data.bilder.filter(x => W8.passt(s.data.satz, x)).length, 1);
    const st = M.stimmt.generate(2, 'F', rng);
    assert.strictEqual(st.solution, W8.passt(st.data.satz, st.data.bild) ? 'ja' : 'nein');
  }
});
test('Bildergeschichte: Stufe 4 höchstens 4 Bilder, Stufe 5 höchstens 5; Lösung = Reihenfolge der Geschichte', () => {
  const rng = LA.rng.mulberry32(9);
  for (let i = 0; i < 200; i++) {
    const a = M.geschichte.generate(4, 'F', rng), b = M.geschichte.generate(5, 'S', rng);
    assert.ok(a.data.karten.length <= 4 && b.data.karten.length <= 5);
    for (const tk of [a, b]) {
      const g = W8.geschichten.find(x => x.id === tk.data.geschichte);
      assert.deepStrictEqual(tk.solution.map(k => tk.data.karten[k].satz), g.schritte.map(x => x.satz));
      assert.notDeepStrictEqual(tk.data.karten.map(k => k.satz), g.schritte.map(x => x.satz), tk.key + ': gemischt');
    }
  }
});
test('Lesetheater: freie Übung zu zweit', () => {
  const m = manifest.modes.find(x => x.id === 'theater');
  assert.ok(m.free && m.partner && typeof M.theater.free === 'function');
});

/* ---------- Final (Abschlussprüfung) ---------- */
test('Final W8: Fragen und Antworten nur mit Wörtern des Wortschatzes (nicht nur die Texte)', () => {
  for (const t of alleTexte()) for (const f of t.fragen) {
    const teile = [f.frage].concat(f.art === 'auswahl' || f.art === 'reihe' ? f.antworten : []);
    assert.deepStrictEqual(W8.fremdeWoerter(teile), [], t.id + ' „' + f.frage + '“');
  }
});
test('Final W8: Bildergeschichten eindeutig – letzter Schritt „Am Ende …“, ab vier Schritten erster Schritt „Zuerst …“', () => {
  for (const g of W8.geschichten) {
    assert.ok(/^Am Ende /.test(g.schritte[g.schritte.length - 1].satz), g.id + ': letzter Schritt');
    if (g.schritte.length >= 4) assert.ok(/^Zuerst /.test(g.schritte[0].satz), g.id + ': erster Schritt');
  }
});
test('Final W8: Reihenfolgefragen in Sachtexten nur, wo der Text die Zeit nennt', () => {
  const ZEIT = /\b(Zuerst|Dann|Danach|Nach|Am|Mittags|Morgens|Abends)\b/;
  for (const t of alleTexte().filter(x => x.art === 'sach')) for (const f of t.fragen.filter(x => x.art === 'reihe'))
    f.stelle.slice(1).forEach(i => assert.ok(ZEIT.test(t.saetze[i]), t.id + ': „' + t.saetze[i] + '“ nennt keine Zeit'));
});
test('Final W8: Wo steht das? nur mit Fragen ohne Bild-Anweisung (lokal)', () => {
  for (const t of alleTexte()) for (const i of W8.wostehtFragen(t)) {
    assert.strictEqual(t.fragen[i].ebene, 'lokal', t.id);
    assert.ok(!/Bild/.test(LA.app.modes.wosteht.variant(M.wosteht.generate(4, 'F', LA.rng.mulberry32(1)), LA.rng.mulberry32(1), 'F').prompt), t.id);
  }
  for (const t of alleTexte()) for (const f of t.fragen) assert.ok(!/Tipp auf das Bild/.test(f.frage), t.id + ': Anweisung gehört nicht in den Fragetext');
});
test('Final W8: Beispiel vor der Runde verbraucht keine Frage – die Runde fragt alle Fragen des Texts genau einmal', () => {
  for (const [level, lp] of [[4, 'F'], [5, 'S'], [6, 'S']]) {
    const rng = LA.rng.mulberry32(level), n = M.text.roundSize(level, lp);
    M.text.example(level, lp, rng);
    const tks = Array.from({ length: n }, () => M.text.generate(level, lp, rng));
    assert.strictEqual(new Set(tks.map(x => x.data.text)).size, 1, 'ein Text');
    assert.deepStrictEqual(tks.map(x => x.data.frage), Array.from({ length: n }, (_, i) => i), 'Fragen 0…n-1');
  }
});
test('Final W8: „Jetzt ist ihm warm“ statt „Jetzt ist Ben warm“', () => {
  const NAME = /\bist (Ali|Lea|Mira|Jonas|Elif|Milan|Sara|Noah|Ben) (warm|kalt)\b/;
  for (const t of alleTexte()) for (const s of t.saetze) assert.ok(!NAME.test(s), t.id + ': „' + s + '“');
  for (const g of W8.geschichten) for (const s of g.schritte) assert.ok(!NAME.test(s.satz), g.id + ': „' + s.satz + '“');
});
test('W8 Layout: Ordne-Frage – Hilfe 2 schreibt die Reihenfolge nicht in die Sprechblase (die Karten zeigen sie), liest sie aber vor', () => {
  const t = alleTexte().find(x => x.fragen.some(f => f.art === 'reihe')), i = t.fragen.findIndex(f => f.art === 'reihe');
  const level = W8.texte.N1.includes(t) ? 4 : t.stufe, lp = level === 4 ? 'F' : 'S';
  const rng = { next: () => 0.5, pick: a => (a.includes(t) ? t : a[0]), shuffle: a => a.slice() };
  let tk; for (let k = 0; k <= i; k++) tk = M.text.generate(level, lp, rng);
  assert.strictEqual(tk.data.sub, 'reihe');
  assert.ok(!tk.hints[1].text.includes(t.fragen[i].antworten[0]), 'Sprechblase ohne Reihenfolge: ' + tk.hints[1].text);
  assert.strictEqual(tk.hints[1].spoken, t.fragen[i].antworten.join(' – '));
});

console.log(n + ' Tests bestanden (Lese-Werkstatt W8).');
