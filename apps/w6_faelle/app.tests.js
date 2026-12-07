/* DaZ: neu – Übungs-Tests der Fälle-Werkstatt W6 (aus tasks.test.js aufgerufen): je Übung × Stufe Lösung richtig, jede falsche Wahl mit Code aus Anhang 1. */
'use strict';
module.exports = function (test, { LA, W6, alle, manifest, CODES, assert }) {
  require('./app.js');
  const M = LA.app.modes, MF = manifest.modes.filter(m => !m.free);
  const levelsOf = id => LA.engine.levels(manifest, id, 'S').map(l => l.id);

  test('Manifest: sechs Übungen, nur N2; Stufen S1–S6 wie Spec; Profi frei', () => {
    assert.deepStrictEqual(manifest.modes.map(m => m.id), ['wer', 'wen', 'wem', 'praep', 'detektiv', 'profi']);
    assert.ok(manifest.modes.every(m => m.profiles.join() === 'S'));
    assert.deepStrictEqual(manifest.klassen, [3, 4]);
    assert.deepStrictEqual(manifest.levels.map(l => l.title), ['der → den', 'Wen? (alle)', 'Wem?', 'mit, bei, zu, von', 'gemischt', 'Regel-Tabelle (Profi)']);
    assert.deepStrictEqual(levelsOf('wer'), [1, 5]);
    assert.deepStrictEqual(levelsOf('wen'), [1, 2, 5]);
    assert.deepStrictEqual(levelsOf('wem'), [3, 5]);
    assert.deepStrictEqual(levelsOf('praep'), [4, 5]);
    assert.deepStrictEqual(levelsOf('detektiv'), [5]);
    assert.deepStrictEqual(Object.keys(manifest.errorCodes).sort(), ['DAT_AKK', 'KASUS_AKK', 'KASUS_DAT', 'KASUS_NOM_UEBER']);
    assert.ok(typeof M.profi.free === 'function');
  });

  test('Alle Übungen × Stufen: Lösung richtig, jede falsche Wahl mit Code, ≥ 8 verschiedene Aufgaben, Texte ohne Platzhalter', () => {
    for (const m of MF) for (const level of levelsOf(m.id)) {
      const rng = LA.rng.mulberry32(level * 31 + m.id.length), keys = new Set();
      for (let i = 0; i < 200; i++) {
        const tk = M[m.id].generate(level, 'S', rng), tag = m.id + ' S' + level + ' ' + tk.key;
        keys.add(tk.key);
        assert.deepStrictEqual(M[m.id].check(tk, tk.solution), { ok: true }, tag);
        for (const c of tk.data.choices) if (c !== tk.solution) {
          const r = M[m.id].check(tk, c);
          assert.ok(!r.ok && CODES.test(r.errorCode), tag + ': ' + c + ' → ' + JSON.stringify(r));
        }
        assert.ok(tk.data.choices.includes(tk.solution) && new Set(tk.data.choices).size === tk.data.choices.length, tag);
        for (const id of tk.data.woerter) assert.ok(manifest.woerter.includes(id), tag + ': ' + id);
        for (const s of [tk.prompt, tk.say, tk.loesung, M[m.id].praise(tk)].concat(tk.hints.map(x => x.text))) assert.ok(typeof s === 'string' && !/\{\w+\}|undefined|null/.test(s), tag + ': Text ' + s);
      }
      assert.ok(keys.size >= 8, m.id + ' S' + level + ': ' + keys.size);
    }
  });

  test('Wen siehst du?: S1 nur maskuline Nomen (der → den), S2 alle Genera; nur sehen/haben/brauchen/suchen', () => {
    const rng = LA.rng.mulberry32(1), g1 = new Set(), g2 = new Set();
    for (let i = 0; i < 300; i++) {
      const a = M.wen.generate(1, 'S', rng), b = M.wen.generate(2, 'S', rng);
      g1.add(alle[a.data.id].genus); g2.add(alle[b.data.id].genus);
      for (const x of [a, b]) assert.ok(['sehen', 'haben', 'brauchen', 'suchen'].includes(x.data.v), x.data.v);
    }
    assert.deepStrictEqual([...g1], ['m']);
    assert.deepStrictEqual([...g2].sort(), ['f', 'm', 'n']);
  });

  test('Wem gibt sie es? nur geben/helfen/zeigen; mit, bei, zu, von nur Präpositionen', () => {
    const rng = LA.rng.mulberry32(2);
    for (let i = 0; i < 200; i++) {
      assert.ok(['geben', 'helfen', 'zeigen'].includes(M.wem.generate(3, 'S', rng).data.v));
      assert.strictEqual(W6.VORLAGEN[M.praep.generate(4, 'S', rng).data.v].gruppe, 'praep');
    }
  });

  test('Wer macht was?: Lösung ist das Nomen im Nominativ; das andere Bild → KASUS_AKK', () => {
    const rng = LA.rng.mulberry32(3);
    for (let i = 0; i < 200; i++) {
      const tk = M.wer.generate(1, 'S', rng);
      assert.ok(new RegExp('(^|\\s)(der|die|das|Der|Die|Das) ' + alle[tk.solution].wort + '\\b').test(tk.say), tk.say);
      assert.strictEqual(tk.data.choices.length, 2);
      assert.strictEqual(M.wer.check(tk, tk.data.choices.find(c => c !== tk.solution)).errorCode, 'KASUS_AKK');
    }
  });

  test('Fall-Detektiv: Wahl = Wörter des Satzes, Lösung = das falsche Wort; Lösungssatz grammatisch', () => {
    const rng = LA.rng.mulberry32(4);
    for (let i = 0; i < 200; i++) {
      const tk = M.detektiv.generate(5, 'S', rng);
      assert.strictEqual(tk.data.choices.length, tk.data.worte.length);
      assert.strictEqual(tk.data.worte[Number(tk.solution)], tk.data.falsch);
      assert.strictEqual(tk.loesung, tk.data.richtig.join(' '));
    }
  });

  test('Regel-Tabelle (Profi): richtig gefüllt erkannt, Fehler je Zelle', () => {
    const T = LA.app.W6.tabelle;
    const voll = { nom: { m: 'der', f: 'die', n: 'das' }, akk: { m: 'den', f: 'die', n: 'das' }, dat: { m: 'dem', f: 'der', n: 'dem' } };
    assert.deepStrictEqual(T.pruefe(voll), []);
    const f = JSON.parse(JSON.stringify(voll)); f.akk.m = 'der'; f.dat.f = 'die';
    assert.deepStrictEqual(T.pruefe(f).sort(), ['akk|m', 'dat|f']);
    assert.deepStrictEqual(T.KARTEN.slice().sort(), ['das', 'dem', 'den', 'der', 'die']);
  });
};
