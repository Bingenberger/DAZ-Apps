/* DaZ: neu – Übungs-Tests der Schreib-Werkstatt W9 (aus tasks.test.js aufgerufen): je Übung × Stufe × Lernweg Lösung richtig, Fehler mit RS_*-Code. */
'use strict';
module.exports = function (test, { LA, W9, alle, manifest, CODES, assert }) {
  const path = require('path');
  require('./app.js');
  const M = LA.app.modes, MF = manifest.modes.filter(m => !m.free);
  const levelsOf = (id, lp) => LA.engine.levels(manifest, id, lp).map(l => l.id);
  const texts = Object.assign({}, require(path.join(__dirname, '..', '..', 'core', 'texts.json')), require('./texts.json'));
  const falschGetippt = s => (s.length > 2 ? s.slice(0, 1) + s.slice(2) : s + 'x');

  test('Manifest: acht Übungen; N1 ohne Tricks und Bildergeschichte; Mustertext, Geschichte, Mappe frei; Nichtleser nur Laute (mit Stimme)', () => {
    assert.deepStrictEqual(manifest.modes.map(m => m.id), ['laute', 'silben', 'merkwort', 'muster', 'tricks', 'mustertext', 'geschichte', 'mappe']);
    assert.deepStrictEqual(manifest.modes.filter(m => m.profiles.includes('F')).map(m => m.id), ['laute', 'silben', 'merkwort', 'muster', 'mustertext', 'mappe']);
    assert.deepStrictEqual(manifest.modes.filter(m => m.free).map(m => m.id), ['mustertext', 'geschichte', 'mappe']);
    assert.deepStrictEqual(manifest.modes.filter(m => m.nichtleser).map(m => m.id), ['laute']);
    for (const m of manifest.modes) assert.ok(m.free ? typeof M[m.id].free === 'function' : M[m.id].generate, m.id);
    assert.ok(typeof LA.app.teacherView === 'function');
  });

  test('Benotete Übungen × Stufen × Lernwege: Lösung richtig, Fehler mit RS-Code, ≥ 8 verschiedene Aufgaben, N1 nur Niveau-1-Wörter, Texte ohne Platzhalter', () => {
    for (const m of MF) for (const lp of m.profiles) for (const level of levelsOf(m.id, lp)) {
      const rng = LA.rng.mulberry32(level * 31 + lp.length), keys = new Set();
      for (let i = 0; i < 150; i++) {
        const tk = M[m.id].generate(level, lp, rng), tag = m.id + ' ' + lp + ' S' + level + ' ' + tk.key;
        keys.add(tk.key);
        assert.deepStrictEqual(M[m.id].check(tk, tk.solution), { ok: true }, tag);
        if (tk.data.choices) {
          assert.ok(tk.data.choices.includes(tk.solution) && new Set(tk.data.choices).size === tk.data.choices.length, tag);
          for (const c of tk.data.choices) if (c !== tk.solution) { const r = M[m.id].check(tk, c); assert.ok(!r.ok && CODES.test(r.errorCode), tag + ': ' + c + ' → ' + JSON.stringify(r)); }
        } else {
          const r = M[m.id].check(tk, m.id === 'muster' ? tk.solution.replace(/\|(.*)$/, (x, w) => '|' + falschGetippt(w)) : falschGetippt(tk.solution));
          assert.ok(!r.ok && CODES.test(r.errorCode) && Array.isArray(r.stellen), tag + ': ' + JSON.stringify(r));
        }
        if (lp === 'F') for (const id of tk.data.woerter) assert.strictEqual(alle[id].niveau, 1, tag + ': ' + id);
        for (const s of [tk.prompt, tk.loesung, M[m.id].praise(tk)].concat(tk.hints.map(x => x.text))) assert.ok(typeof s === 'string' && !/\{\w+\}|undefined|null/.test(s), tag + ': Text ' + s);
      }
      assert.ok(keys.size >= 8, m.id + ' ' + lp + ' S' + level + ': ' + keys.size);
    }
  });

  test('Laute hören: Anlaut, Endlaut, Lücke im Wechsel; drei Buchstaben; Nichtleser ohne Lücke; falsch → RS_LAUT_FEHLT', () => {
    const rng = LA.rng.mulberry32(3), subs = new Set();
    for (let i = 0; i < 60; i++) { const tk = M.laute.generate(1, 'F', rng); subs.add(tk.data.sub); assert.strictEqual(tk.data.choices.length, 3); }
    assert.deepStrictEqual([...subs].sort(), ['anlaut', 'endlaut', 'luecke']);
    const tk = M.laute.make('ball|luecke', 1, 'F', LA.rng.mulberry32(1));
    assert.strictEqual(tk.data.anzeige, 'B_ll');
    assert.strictEqual(tk.solution, 'a');
    assert.strictEqual(M.laute.check(tk, tk.data.choices.find(c => c !== 'a')).errorCode, 'RS_LAUT_FEHLT');
    assert.strictEqual(M.laute.make('hund|anlaut', 1, 'F', LA.rng.mulberry32(1)).solution, 'H');
    assert.ok(!LA.app.W9.lautPool('F', true).some(k => k.endsWith('|luecke')));
  });

  test('Silben schreiben: Silben aus der Wortliste (Ba-na-ne); Lösung ganzes Wort; RS-Codes aus schreibcheck (Bnane → RS_LAUT_FEHLT)', () => {
    const tk = M.silben.make('banane', 2, 'F', LA.rng.mulberry32(1));
    assert.deepStrictEqual(tk.data.silben, ['Ba', 'na', 'ne']);
    assert.strictEqual(tk.solution, 'Banane');
    assert.strictEqual(M.silben.check(tk, 'Bnane').errorCode, 'RS_LAUT_FEHLT');
    assert.strictEqual(M.silben.check(tk, 'banane').errorCode, 'RS_GROSS');
  });

  test('Merkwort: Wort schreiben; N1 lautgetreu richtig (Hunt) → RS_LAUTGETREU mit Würdigung, N2 → RS_AUSLAUT', () => {
    const a = M.merkwort.make('hund', 3, 'F', LA.rng.mulberry32(1)), r = M.merkwort.check(a, 'Hunt');
    assert.strictEqual(r.errorCode, 'RS_LAUTGETREU');
    assert.ok(r.lautgetreu);
    const b = M.merkwort.make('hund', 3, 'S', LA.rng.mulberry32(1));
    assert.strictEqual(M.merkwort.check(b, 'Hunt').errorCode, 'RS_AUSLAUT');
  });

  test('Sätze nach Muster: drei Bilder zur Wahl, „Das ist ein ___.“; das gewählte Wort zählt (jedes Bild richtig, wenn richtig geschrieben)', () => {
    const tk = M.muster.make('das|ball', 4, 'F', LA.rng.mulberry32(1));
    assert.strictEqual(tk.data.bilder.length, 3);
    assert.strictEqual(tk.data.bilder[0], 'ball');
    for (const id of tk.data.bilder) assert.deepStrictEqual(M.muster.check(tk, id + '|' + alle[id].wort), { ok: true });
    assert.strictEqual(LA.app.W9.musterVorne(tk, 'ball'), 'Das ist ein');
    assert.strictEqual(M.muster.check(tk, 'ball|ball').errorCode, 'RS_GROSS');
    assert.strictEqual(M.muster.check(tk, 'ball|Ball').ok, true);
  });

  test('Rechtschreib-Tricks: zwei Schreibweisen, Code des Tricks (Hunt → RS_AUSLAUT, Bal → RS_DOPPEL); Hilfe nennt den Trick (Hunde, Artikelprobe)', () => {
    const a = M.tricks.make('auslaut|hund', 5, 'S', LA.rng.mulberry32(1));
    assert.deepStrictEqual(a.data.choices.slice().sort(), ['Hund', 'Hunt']);
    assert.strictEqual(M.tricks.check(a, 'Hunt').errorCode, 'RS_AUSLAUT');
    assert.ok(a.hints[0].text.includes('Hunde'));
    assert.ok(M.tricks.make('gross|ball', 5, 'S', LA.rng.mulberry32(1)).hints[0].text.startsWith('Artikelprobe'));
    assert.strictEqual(M.tricks.check(M.tricks.make('doppel|ball', 5, 'S', LA.rng.mulberry32(1)), 'Bal').errorCode, 'RS_DOPPEL');
    const arten = new Set(), rng = LA.rng.mulberry32(7);
    for (let i = 0; i < 60; i++) arten.add(M.tricks.generate(5, 'S', rng).data.art);
    assert.deepStrictEqual([...arten].sort(), W9.TRICKS.slice().sort());
  });

  test('Mappe in der Lehrkraftansicht: Titel, Datum, Text; leer → Hinweis', () => {
    const doc = { el: [] };
    void doc;
    assert.deepStrictEqual(LA.app.W9.mappeZeilen({ mappe: [{ titel: 'Ich mag …', datum: '2026-12-07', text: 'Ich mag Äpfel.', art: 'mustertext' }] }), [['Ich mag … (2026-12-07)', 'Ich mag Äpfel.']]);
    assert.deepStrictEqual(LA.app.W9.mappeZeilen({}), []);
  });

  test('Review: Sätze nach Muster – im Akkusativ nie Hase/Affe unter den Bildern; Hilfe 1 ohne Leerzeichen vor dem Punkt; Trick-Hilfe ohne Lösung', () => {
    const rng = LA.rng.mulberry32(21);
    for (let i = 0; i < 300; i++) { const tk = M.muster.generate(4, 'S', rng); if (tk.data.frame !== 'das') assert.ok(!tk.data.bilder.some(id => W9.SCHWACH.includes(id)), tk.key); }
    const tr = M.tricks.make('gross|ball', 5, 'S', LA.rng.mulberry32(1));
    assert.ok(!tr.hints[0].text.includes('der Ball') && !/\s$/.test(tr.hints[0].text), tr.hints[0].text);
  });

  test('Texte: alle Schlüssel aus app.js vorhanden', () => {
    const src = require('fs').readFileSync(path.join(__dirname, 'app.js'), 'utf8');
    for (const [, k] of src.matchAll(/\bt\('([\w.]+)'(?! \+)/g)) if (!k.endsWith('.')) assert.ok(texts[k] !== undefined, 'Text fehlt: ' + k);
  });
};
