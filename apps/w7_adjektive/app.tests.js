/* DaZ: neu – Übungs-Tests der Adjektiv-Werkstatt W7 (aus tasks.test.js aufgerufen): je Übung × Stufe × Lernweg Lösung richtig, jede falsche Wahl mit Code aus Anhang 1. */
'use strict';
module.exports = function (test, { LA, W7, alle, manifest, CODES, assert }) {
  const path = require('path');
  require('./app.js');
  const M = LA.app.modes, MF = manifest.modes.filter(m => !m.free);
  const levelsOf = (id, lp) => LA.engine.levels(manifest, id, lp).map(l => l.id);
  const texts = Object.assign({}, require(path.join(__dirname, '..', '..', 'core', 'texts.json')), require('./texts.json'));

  test('Manifest: sieben Übungen; N1 S1–S3 (Lies und male, Gegensatz-Paare, Wie ist es?); Profi frei zu zweit; Nichtleser Malen und Gegensätze mit Stimme', () => {
    assert.deepStrictEqual(manifest.modes.map(m => m.id), ['male', 'gegensatz', 'satz', 'raetsel', 'steigern', 'endung', 'profi']);
    assert.deepStrictEqual(levelsOf('male', 'F'), [1]);
    assert.deepStrictEqual(levelsOf('gegensatz', 'F'), [2, 3]);
    assert.deepStrictEqual(['raetsel', 'steigern', 'endung', 'profi'].map(id => manifest.modes.find(m => m.id === id).profiles.join()), ['S', 'S', 'S', 'S']);
    assert.deepStrictEqual(levelsOf('endung', 'S'), [5, 6]);
    assert.deepStrictEqual(manifest.modes.filter(m => m.nichtleser).map(m => m.id), ['male', 'gegensatz']);
    assert.ok(typeof M.profi.free === 'function');
    for (const m of manifest.modes) assert.ok(M[m.id], m.id);
  });

  test('Alle Übungen × Stufen × Lernwege: Lösung richtig, jede falsche Wahl mit Code, ≥ 8 verschiedene Aufgaben, N1 nur Niveau-1-Wörter, Texte ohne Platzhalter', () => {
    for (const m of MF) for (const lp of m.profiles) for (const level of levelsOf(m.id, lp)) {
      const rng = LA.rng.mulberry32(level * 17 + lp.length), keys = new Set();
      for (let i = 0; i < 200; i++) {
        const tk = M[m.id].generate(level, lp, rng), tag = m.id + ' ' + lp + ' S' + level + ' ' + tk.key;
        keys.add(tk.key);
        assert.deepStrictEqual(M[m.id].check(tk, tk.solution), { ok: true }, tag);
        for (const c of tk.data.choices) {
          if (c === tk.solution) continue;
          const r = M[m.id].check(tk, c);
          assert.ok(!r.ok && CODES.test(r.errorCode), tag + ': ' + c + ' → ' + JSON.stringify(r));
        }
        assert.ok(tk.data.choices.includes(tk.solution) && new Set(tk.data.choices).size === tk.data.choices.length, tag + ': Wahl ' + tk.data.choices);
        if (lp === 'F') for (const id of tk.data.woerter) assert.strictEqual(alle[id].niveau, 1, tag + ': ' + id);
        for (const s of [tk.prompt, tk.say, tk.loesung, M[m.id].praise(tk)].concat(tk.hints.map(x => x.text))) assert.ok(typeof s === 'string' && !/\{\w+\}|undefined|null/.test(s), tag + ': Text ' + s);
      }
      assert.ok(keys.size >= 8, m.id + ' ' + lp + ' S' + level + ': ' + keys.size);
    }
  });

  test('Lies und male: „Der Ball ist rot.“; N1 vier Farben aus den sechs Grundfarben, N2 sechs Farben; falsche Farbe → WORT_VERWECHSELT', () => {
    const tk = M.male.make('ball|rot', 1, 'F', LA.rng.mulberry32(1));
    assert.strictEqual(tk.say, 'Der Ball ist rot.');
    assert.strictEqual(tk.data.choices.length, 4);
    assert.ok(tk.data.choices.every(c => W7.FARBEN_N1.includes(c)));
    assert.strictEqual(M.male.check(tk, tk.data.choices.find(c => c !== 'rot')).errorCode, 'WORT_VERWECHSELT');
    assert.strictEqual(M.male.make('tasse|lila', 1, 'S', LA.rng.mulberry32(1)).data.choices.length, 6);
  });

  test('Gegensatz-Paare: Wort hören, genau ein Gegenteil unter den Bildern; anderes Bild → ADJ_GEGENSATZ', () => {
    const rng = LA.rng.mulberry32(2);
    for (let i = 0; i < 100; i++) {
      const tk = M.gegensatz.generate(2, 'F', rng);
      assert.strictEqual(tk.solution, W7.gegenteil(tk.data.adj));
      assert.ok(!tk.data.choices.includes(tk.data.adj));
      assert.strictEqual(tk.data.choices.filter(c => W7.gegenteil(tk.data.adj) === c).length, 1);
    }
    assert.strictEqual(M.gegensatz.generate(3, 'S', rng).data.choices.length, 4);
  });

  test('Wie ist es?: „Der Elefant ist ___.“ – Ablenker treffen nie zu (nicht unter den Merkmalen, kein „sauer“ bei süßen Früchten); Gegenteil → ADJ_GEGENSATZ', () => {
    const rng = LA.rng.mulberry32(4);
    for (let i = 0; i < 300; i++) {
      const tk = M.satz.generate(3, 'S', rng), mm = W7.MERKMALE[tk.data.nomen];
      for (const c of tk.data.choices) if (c !== tk.solution) assert.ok(!mm.includes(c) && c !== 'sauer', tk.key + ': ' + c);
    }
    const tk = M.satz.make('elefant|gross', 3, 'S', LA.rng.mulberry32(1));
    assert.strictEqual(tk.data.luecke, 'Der Elefant ist ___.');
    assert.ok(tk.data.choices.includes('klein'));
    assert.strictEqual(M.satz.check(tk, 'klein').errorCode, 'ADJ_GEGENSATZ');
  });

  test('Rätsel: „Es ist rund und rot. Was ist es?“ – drei Bilder, nur eines passt', () => {
    const rng = LA.rng.mulberry32(5);
    for (let i = 0; i < 200; i++) {
      const tk = M.raetsel.generate(3, 'S', rng);
      assert.ok(/^Es ist \S+ und \S+\. Was ist es\?$/.test(tk.data.text), tk.data.text);
      assert.strictEqual(tk.data.choices.filter(n => tk.data.merkmale.every(x => W7.MERKMALE[n].includes(x))).length, 1, tk.key);
    }
  });

  test('Wer ist größer?: Bilder in drei Größen („Welcher Ball ist am größten?“) – Gegenteil → ADJ_GEGENSATZ, Mitte → ADJ_STEIG; Formen „kalt – kälter – am ___“ → ADJ_STEIG', () => {
    const a = M.steigern.make('bild|ball|groesste', 4, 'S', LA.rng.mulberry32(1));
    assert.strictEqual(a.data.frage, 'Welcher Ball ist am größten?');
    assert.strictEqual(a.solution, 'l');
    assert.strictEqual(a.loesung, 'Dieser Ball ist am größten.');
    assert.strictEqual(M.steigern.check(a, 's').errorCode, 'ADJ_GEGENSATZ');
    assert.strictEqual(M.steigern.check(a, 'm').errorCode, 'ADJ_STEIG');
    const b = M.steigern.make('bild|tasse|kleiner', 4, 'S', LA.rng.mulberry32(1));
    assert.strictEqual(b.data.frage, 'Welche Tasse ist kleiner?');
    assert.deepStrictEqual(b.data.choices.slice().sort(), ['l', 's']);
    const c = M.steigern.make('form|kalt|2', 4, 'S', LA.rng.mulberry32(1));
    assert.strictEqual(c.data.luecke, 'kalt – kälter – ___');
    assert.strictEqual(c.solution, 'am kältesten');
    assert.ok(c.data.choices.filter(x => x !== c.solution).every(x => M.steigern.check(c, x).errorCode === 'ADJ_STEIG'));
    const subs = new Set(), rng = LA.rng.mulberry32(6);
    for (let i = 0; i < 40; i++) subs.add(M.steigern.generate(4, 'S', rng).data.sub);
    assert.deepStrictEqual([...subs].sort(), ['bild', 'form']);
  });

  test('Der rote Ball: S5 der/die/das, S6 ein/eine; Nominativ und Akkusativ; Lücke „Das ist der rot___ Ball.“; nie lila/rosa', () => {
    const a = M.endung.make('ball|rot|nom', 5, 'S', LA.rng.mulberry32(1));
    assert.strictEqual(a.data.luecke, 'Das ist der rot___ Ball.');
    assert.strictEqual(a.solution, 'e');
    assert.strictEqual(M.endung.check(a, 'er').errorCode, 'ADJ_ART_KONGR');
    const b = M.endung.make('auto|blau|akk', 6, 'S', LA.rng.mulberry32(1));
    assert.strictEqual(b.data.luecke, 'Ich male ein blau___ Auto.');
    assert.strictEqual(b.solution, 'es');
    assert.strictEqual(b.loesung, 'Ich male ein blaues Auto.');
    for (const lv of [5, 6]) {
      const rng = LA.rng.mulberry32(lv), kas = new Set();
      for (let i = 0; i < 200; i++) { const tk = M.endung.generate(lv, 'S', rng); kas.add(tk.data.kasus); assert.ok(!['lila', 'rosa'].includes(tk.data.farbe)); assert.strictEqual(tk.data.art, lv === 5 ? 'best' : 'unbest'); }
      assert.deepStrictEqual([...kas].sort(), ['akk', 'nom']);
    }
  });

  test('Rätsel für Partner: Rätsel aus zwei Karten, passt es zum gewählten Bild?', () => {
    assert.strictEqual(LA.app.W7.raetselText(['rund', 'rot']), 'Es ist rund und rot.');
    assert.ok(LA.app.W7.passt('apfel', ['rund', 'rot']) && !LA.app.W7.passt('banane', ['rund', 'rot']));
  });

  test('Review: Rätsel nie mit relativen Wörtern (groß, klein, schwer, leicht, schnell, laut); Ablenker passen auch nicht zum Bild (Sperrliste)', () => {
    const rng = LA.rng.mulberry32(11);
    for (const lp of ['F', 'S']) for (let i = 0; i < 300; i++) {
      const tk = lp === 'S' ? M.raetsel.generate(3, 'S', rng) : null;
      if (tk) {
        assert.ok(tk.data.merkmale.every(m => !W7.RELATIV.includes(m)), tk.key);
        for (const n of tk.data.choices) if (n !== tk.solution) assert.ok(!tk.data.merkmale.every(m => W7.MERKMALE[n].includes(m) || (W7.NICHT_ABLENKEN[n] || []).includes(m)), tk.key + ': ' + n);
      }
      const s = M.satz.generate(3, lp, rng);
      for (const c of s.data.choices) if (c !== s.solution) assert.ok(!(W7.NICHT_ABLENKEN[s.data.nomen] || []).includes(c), s.key + ': ' + c);
    }
    assert.ok(!W7.MERKMALE.schnee.includes('weiss'), 'Schnee-Bild ist blau');
    assert.ok(!LA.app.W7.passt('maus', ['klein', 'leicht']) || W7.RELATIV.includes('klein'));
    assert.ok(W7.raetselMerkmale('maus').every(m => !W7.RELATIV.includes(m)));
  });

  test('Review: Wer ist größer? fragt nach groß und klein (alle vier Fragen kommen vor)', () => {
    const rng = LA.rng.mulberry32(12), fr = new Set();
    for (let i = 0; i < 400; i++) { const tk = M.steigern.generate(4, 'S', rng); if (tk.data.sub === 'bild') fr.add(tk.key.split('|')[2]); }
    assert.deepStrictEqual([...fr].sort(), ['groesser', 'groesste', 'kleiner', 'kleinste']);
  });

  test('Texte: alle Schlüssel aus app.js vorhanden', () => {
    const src = require('fs').readFileSync(path.join(__dirname, 'app.js'), 'utf8');
    for (const [, k] of src.matchAll(/\bt\('([\w.]+)'(?! \+)/g)) if (!k.endsWith('.')) assert.ok(texts[k] !== undefined, 'Text fehlt: ' + k);
  });
};
