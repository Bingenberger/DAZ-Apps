/* DaZ: neu – Tests der Schreib-Werkstatt W9 (DAZ-LERNAPPS.md B3 W9, D3.7, T9, T13): node apps/w9_schreiben/tasks.test.js
   Daten (Laute, Lücken, Rechtschreib-Tricks, Satzmuster, Mustertexte, Bildergeschichten, Wortschatz) und Textprüfung; Übungen je Stufe × Lernweg (app.tests.js). */
'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const root = path.join(__dirname, '..', '..');
const alle = JSON.parse(fs.readFileSync(path.join(root, 'daten', 'woerter.json'), 'utf8'));
const manifest = require('./manifest.json');
const woerter = Object.fromEntries(manifest.woerter.map(id => [id, Object.assign({}, alle[id])]));
globalThis.LA_DATA = { manifest, woerter, texts: Object.assign({}, require(path.join(root, 'core', 'texts.json')), fs.existsSync(path.join(__dirname, 'texts.json')) ? require('./texts.json') : {}), assets: { mascots: {}, icons: {} }, build: {} };
['base.js', 'rng.js', 'grammatik.js', 'woerter.js', 'schreibcheck.js', 'speech.js', 'storage.js', 'profiles.js', 'log.js', 'engine.js', 'scorm.js'].forEach(f => require(path.join(root, 'core', f)));
require('./data.js');
const LA = globalThis.LA, W9 = LA.w9;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const CODES = /^RS_(GROSS|LAUT_FEHLT|UMLAUT|DEHNUNG|DOPPEL|AUSLAUT|SP_ST|DREHER|LAUTGETREU)$/;
const ids = new Set(manifest.woerter);

test('Wortliste: alle Wörter mit Bild; Tricks, Satzmuster, Mustertexte, Geschichten nur aus dem Manifest', () => {
  for (const id of manifest.woerter) assert.ok(alle[id] && alle[id].bild, id);
  for (const art of W9.TRICKS) for (const id of W9.trickWoerter(art)) assert.ok(ids.has(id), art + ':' + id);
  for (const tx of W9.TEXTE) for (const s of Object.values(tx.slots)) for (const id of s.aus || []) assert.ok(ids.has(id), tx.id + ':' + id);
  for (const g of W9.GESCHICHTEN) for (const id of g.bilder) assert.ok(ids.has(id), g.id + ':' + id);
});

test('Laute: Anlaut (H, Sch, Ei), Endlaut nie bei d/b/g am Ende (Auslautverhärtung) und nie bei Buchstabengruppen', () => {
  assert.strictEqual(W9.anlaut('hund'), 'H');
  assert.strictEqual(W9.anlaut('schuh'), 'Sch');
  assert.strictEqual(W9.anlaut('stuhl'), null);
  assert.strictEqual(W9.endlaut('hund'), null);
  assert.strictEqual(W9.endlaut('ball'), 'l');
  assert.strictEqual(W9.endlaut('fisch'), null);
  assert.strictEqual(W9.endlaut('tasse'), 'e');
  for (const id of W9.lautWoerter('S')) { const e = W9.endlaut(id); if (e) assert.ok(/^[a-zäöü]$/.test(e) && !'dbg'.includes(e), id); }
});

test('Lücke im Wort: genau ein Vokal fehlt (B_ll → a), nie in ei/au/eu/ie/Doppelvokal, Ablenker ergeben kein anderes Wort', () => {
  const l = W9.luecke('ball');
  assert.deepStrictEqual([l.vor, l.sol, l.nach], ['B', 'a', 'll']);
  assert.strictEqual(W9.luecke('apfel'), null, 'nur betonter erster Vokal (kein Apf_l)');
  assert.strictEqual(W9.luecke('affe'), null);
  assert.strictEqual(W9.endlaut('ohr'), null, 'r am Ende klingt wie a');
  let k = 0;
  for (const id of manifest.woerter) {
    const x = W9.luecke(id);
    if (!x) continue;
    k++;
    const w = alle[id].wort;
    assert.strictEqual(x.vor + x.sol + x.nach, w, id);
    assert.ok(/^[aeiouäöü]$/.test(x.sol), id);
    assert.ok(!/[aeiouäöü]$/i.test(x.vor) && !/^[aeiouäöüh]/i.test(x.nach), id + ': ' + x.vor + '_' + x.nach);
    assert.strictEqual(x.ablenker.length, 2);
    for (const a of x.ablenker) { assert.ok(a !== x.sol); assert.ok(!W9.LEX.has(x.vor + a + x.nach), id + ': ' + x.vor + a + x.nach); }
  }
  assert.ok(k >= 20, 'Lückenwörter ' + k);
});

test('Rechtschreib-Tricks: falsche Schreibung nie richtig und nie ein Wort; Verlängern nur, wenn die Mehrzahl den Laut zeigt', () => {
  assert.deepStrictEqual(W9.TRICKS, ['auslaut', 'gross', 'ie', 'spst', 'doppel']);
  const t = W9.trick('auslaut', 'hund');
  assert.deepStrictEqual([t.richtig, t.falsch, t.code, t.probe], ['Hund', 'Hunt', 'RS_AUSLAUT', 'Hunde']);
  assert.strictEqual(W9.trick('gross', 'ball').falsch, 'ball');
  assert.strictEqual(W9.trick('ie', 'spiegel').falsch, 'Spigel');
  assert.strictEqual(W9.trick('spst', 'stift').falsch, 'Schtift');
  assert.strictEqual(W9.trick('doppel', 'ball').falsch, 'Bal');
  for (const art of W9.TRICKS) {
    const ws = W9.trickWoerter(art);
    assert.ok(ws.length >= 8, art + ': ' + ws.length);
    for (const id of ws) {
      const x = W9.trick(art, id);
      assert.strictEqual(x.richtig, alle[id].wort, id);
      assert.ok(x.falsch !== x.richtig && (art === 'gross' || !W9.LEX.has(x.falsch)), art + ':' + id + ' ' + x.falsch);
      assert.ok(CODES.test(x.code));
      if (art === 'auslaut') assert.ok(x.probe && x.probe.toLowerCase().startsWith(x.richtig.toLowerCase().replace(/[äöü]/g, c => ({ ä: 'a', ö: 'o', ü: 'u' })[c]).slice(0, 1)) && /[dbg]/.test(x.probe.slice(x.richtig.length - 2)), id);
    }
  }
});

test('Satzmuster: Das ist ein Ball. / Ich habe eine Tasse. / Ich sehe einen Hund.', () => {
  assert.deepStrictEqual(W9.FRAMES.map(f => f.id), ['das', 'habe', 'sehe']);
  assert.deepStrictEqual(W9.musterSatz('das', 'ball'), { vorne: 'Das ist ein', wort: 'Ball', satz: 'Das ist ein Ball.' });
  assert.strictEqual(W9.musterSatz('habe', 'tasse').satz, 'Ich habe eine Tasse.');
  assert.strictEqual(W9.musterSatz('sehe', 'hund').satz, 'Ich sehe einen Hund.');
  assert.ok(W9.musterNomen('F').length >= 12 && W9.musterNomen('F').every(id => alle[id].niveau === 1 && alle[id].wortart === 'nomen'));
});

test('Mustertexte: ≥ 4 für N1, ≥ 7 für N2; Muster mit Beispielen vollständig; Karten in der richtigen Form (Äpfel, einen Ball, spielen)', () => {
  assert.ok(W9.texte('F').length >= 4 && W9.texte('S').length >= 7);
  for (const tx of W9.TEXTE) {
    const namen = [...tx.saetze.matchAll(/\{(\w+)\}/g)].map(m => m[1]);
    assert.deepStrictEqual(namen.slice().sort(), Object.keys(tx.slots).sort(), tx.id);
    const muster = W9.fuelle(tx, Object.fromEntries(namen.map(k => [k, W9.karten(tx.slots[k])[0]])));
    assert.ok(!/[{}]|undefined/.test(muster) && /[.!?]$/.test(muster), tx.id + ': ' + muster);
    for (const k of namen) assert.ok(W9.karten(tx.slots[k]).length >= 4 || tx.slots[k].form === 'frei', tx.id + ':' + k);
  }
  const mag = W9.TEXTE.find(x => x.id === 'mag');
  assert.ok(W9.karten(mag.slots.a).includes('Äpfel'));
  const zimmer = W9.TEXTE.find(x => x.id === 'zimmer');
  assert.ok(W9.karten(zimmer.slots.c).includes('einen Ball'));
});

test('Bildergeschichten: ≥ 5 mit 3–4 Bildern; Satzanfänge Zuerst/Dann/Danach/Am Ende; Wortgeländer je Bild', () => {
  assert.ok(W9.GESCHICHTEN.length >= 5);
  assert.deepStrictEqual(W9.ANFAENGE, ['Zuerst', 'Dann', 'Danach', 'Am Ende']);
  for (const g of W9.GESCHICHTEN) {
    assert.ok(g.bilder.length >= 3 && g.bilder.length <= 4, g.id);
    assert.strictEqual(g.gelaender.length, g.bilder.length, g.id);
    for (const gl of g.gelaender) assert.ok(gl.length >= 2 && gl.every(x => !/[.!?]$/.test(x)), g.id);
    assert.deepStrictEqual(W9.anfaenge(g.bilder.length), g.bilder.length === 3 ? ['Zuerst', 'Dann', 'Am Ende'] : W9.ANFAENGE);
  }
});

test('Wortschatz: Lexikon-Block aktuell (tools/w9_lexikon.py --check), enthält Formen (Hunde, spielt, größer)', () => {
  execFileSync('python3', [path.join(root, 'tools', 'w9_lexikon.py'), '--check'], { stdio: 'pipe' });
  for (const w of ['Hund', 'Hunde', 'spielt', 'größer', 'rote', 'der', 'und', 'gespielt']) assert.ok(W9.LEX.has(w), w);
});

test('Textprüfung: Satzanfang groß ok, „ball“ → Meinst du Ball?, „Hunt“ → Meinst du Hund?, eigene Wörter (Ali) unmarkiert, Satzzeichen am Ende', () => {
  const r = W9.pruefeText('Ich habe einen ball.');
  assert.strictEqual(r.satzEnde, true);
  assert.deepStrictEqual(r.woerter.filter(w => w.frage).map(w => [w.text, w.frage]), [['ball', 'Ball']]);
  assert.deepStrictEqual(W9.pruefeText('Der Hunt spielt').woerter.filter(w => w.frage).map(w => w.frage), ['Hund']);
  assert.strictEqual(W9.pruefeText('Der Hunt spielt').satzEnde, false);
  assert.deepStrictEqual(W9.pruefeText('Spielen ist toll. Ali kommt!').woerter.filter(w => w.frage), []);
  assert.deepStrictEqual(W9.pruefeText('Ich mag Spielen.').woerter.filter(w => w.frage).map(w => w.frage), ['spielen']);
  assert.strictEqual(W9.pruefeText('   ').leer, true);
  const w = W9.pruefeText('Ich habe einen ball.').woerter.find(x => x.text === 'ball');
  assert.strictEqual('Ich habe einen ball.'.slice(w.start, w.ende), 'ball');
});

test('Mappe: Eintrag mit Titel, Text, Datum; höchstens 40 Einträge; nie in SCORM-suspend_data', () => {
  const pd = LA.profiles.freshData();
  for (let i = 0; i < 45; i++) W9.inMappe(pd, { titel: 'T' + i, text: 'Ich mag Äpfel.', art: 'mustertext' });
  assert.strictEqual(pd.mappe.length, 40);
  assert.strictEqual(pd.mappe[39].titel, 'T44');
  assert.ok(/^\d{4}-\d\d-\d\d$/.test(pd.mappe[0].datum));
  assert.ok(!LA.scorm.pack(pd, 'F', manifest).includes('Äpfel'));
});

test('Review: Satzmuster ohne n-Deklination im Akkusativ (kein „einen Hase“); Paare nur grammatisch', () => {
  for (const lp of ['F', 'S']) for (const k of W9.musterPaare(lp)) {
    const [f, id] = k.split('|');
    assert.ok(!(W9.FRAMES.find(x => x.id === f).kasus === 'akk' && W9.SCHWACH.includes(id)), k);
  }
  assert.ok(W9.musterPaare('S').includes('das|hase'));
});

test('Review: Textprüfung fragt nie bei richtigen Sätzen, Namen und eigenen Karten der App', () => {
  const saetze = ['Ich gehe nach Hause.', 'Im Garten spiele ich.', 'Das Wetter ist schön.', 'Ich bin sieben.', 'Wir gehen ins Kino.', 'Heute ist es sonnig.',
    'Ich esse ein Brötchen.', 'Ich wünsche mir einen Ball.', 'Ich renne schnell.', 'Ich wohne in Berlin.', 'Leila und Bello spielen.', 'Am Ende lachen beide.', 'Wir fahren in die Türkei.'];
  for (const tx of W9.TEXTE) for (const [k, sl] of Object.entries(tx.slots)) for (const c of W9.karten(sl)) saetze.push(W9.fuelle(tx, Object.fromEntries(Object.keys(tx.slots).map(x => [x, x === k ? c : W9.karten(tx.slots[x])[0]]))));
  for (const g of W9.GESCHICHTEN) g.gelaender.forEach((gl, i) => gl.forEach(p => saetze.push(W9.anfaenge(g.bilder.length)[i] + ' ' + p + '.')));
  for (const f of W9.FRAMES) for (const id of W9.musterNomen('S')) saetze.push(W9.musterSatz(f.id, id).satz);
  for (const s of saetze) assert.deepStrictEqual(W9.pruefeText(s).woerter.filter(w => w.frage).map(w => w.text + '→' + w.frage), [], s);
  assert.deepStrictEqual(W9.pruefeText('Der Hunt bellt.').woerter.filter(w => w.frage).map(w => w.frage), ['Hund']);
});

test('Review: Großschreibung-Trick nur mit Nomen; Hilfe ohne Lösung; Anlaut nicht bei V (klingt wie f); bei ä nie e als Ablenker', () => {
  for (const id of W9.trickWoerter('gross')) assert.strictEqual(alle[id].wortart, 'nomen', id);
  assert.strictEqual(W9.anlaut('vogel'), null);
  assert.ok(!W9.luecke('kaese').ablenker.includes('e'));
});

if (fs.existsSync(path.join(__dirname, 'app.js'))) require('./app.tests.js')(test, { LA, W9, alle, manifest, CODES, assert });
console.log(n + ' Tests bestanden (w9_schreiben).');
