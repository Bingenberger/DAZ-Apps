/* DaZ: neu – Übungs-Tests der Werkstatt W10 (aus tasks.test.js aufgerufen): je Übung × Stufe × Lernweg Lösung richtig, Fehler mit SITUATION/HOEFLICH. */
'use strict';
module.exports = function (test, { LA, W10, manifest, CODES, assert }) {
  const path = require('path');
  require('./app.js');
  const M = LA.app.modes, MF = manifest.modes.filter(m => !m.free);
  const levelsOf = (id, lp) => LA.engine.levels(manifest, id, lp).map(l => l.id);
  const texts = Object.assign({}, require(path.join(__dirname, '..', '..', 'core', 'texts.json')), require('./texts.json'));

  test('Manifest: sechs Übungen; Höflich nur N2 (S2–S6); Nachfragen S2; Rollenspiel frei zu zweit; Nichtleser nur „Was sagst du?“ (mit Stimme); Aufnahme-Einstellung aus', () => {
    assert.deepStrictEqual(manifest.modes.map(m => m.id), ['sagen', 'ordnen', 'luecke', 'hoeflich', 'nachfragen', 'rollenspiel']);
    assert.deepStrictEqual(levelsOf('sagen', 'F'), [1, 2, 3, 4]);
    assert.deepStrictEqual(levelsOf('sagen', 'S'), [1, 2, 3, 4, 5, 6]);
    assert.deepStrictEqual(manifest.modes.find(m => m.id === 'hoeflich').profiles, ['S']);
    assert.deepStrictEqual(levelsOf('hoeflich', 'S'), [2, 3, 4, 5, 6]);
    assert.deepStrictEqual(levelsOf('nachfragen', 'F'), [2]);
    assert.deepStrictEqual(manifest.modes.filter(m => m.nichtleser).map(m => m.id + ':' + m.nichtleser), ['sagen:stimme']);
    const rs = manifest.modes.find(m => m.id === 'rollenspiel');
    assert.ok(rs.free && rs.partner && typeof M.rollenspiel.free === 'function');
    assert.deepStrictEqual(manifest.settings, { aufnahme: false });
    assert.deepStrictEqual(Object.keys(manifest.errorCodes).sort(), ['HOEFLICH', 'SITUATION']);
  });

  test('Benotete Übungen × Stufen × Lernwege: Lösung richtig, jede falsche Wahl mit Code, ≥ 8 verschiedene Aufgaben, Texte ohne Platzhalter', () => {
    for (const m of MF) for (const lp of m.profiles) for (const level of levelsOf(m.id, lp)) {
      const rng = LA.rng.mulberry32(level * 13 + lp.length), keys = new Set();
      for (let i = 0; i < 120; i++) {
        const tk = M[m.id].generate(level, lp, rng), tag = m.id + ' ' + lp + ' S' + level + ' ' + tk.key;
        keys.add(tk.key);
        assert.deepStrictEqual(M[m.id].check(tk, tk.solution), { ok: true }, tag);
        if (tk.data.choices) {
          assert.ok(tk.data.choices.includes(tk.solution) && new Set(tk.data.choices).size === tk.data.choices.length, tag);
          for (const c of tk.data.choices) if (c !== tk.solution) { const r = M[m.id].check(tk, c); assert.ok(!r.ok && CODES.test(r.errorCode), tag + ': ' + c + ' → ' + JSON.stringify(r)); }
        } else {
          const r = M[m.id].check(tk, tk.solution.split(',').reverse().join(','));
          assert.ok(!r.ok && CODES.test(r.errorCode), tag);
        }
        for (const s of [tk.prompt, tk.say, tk.loesung, M[m.id].praise(tk)].concat(tk.hints.map(x => x.text))) assert.ok(typeof s === 'string' && s && !/\{\w+\}|undefined|null/.test(s), tag + ': Text ' + s);
      }
      assert.ok(keys.size >= 8, m.id + ' ' + lp + ' S' + level + ': ' + keys.size);
    }
  });

  test('Was sagst du?: N1 drei Sätze aus der Stufe (SITUATION); N2 mit unhöflicher Variante (HOEFLICH), wenn es eine gibt', () => {
    const a = M.sagen.make('toilette', 1, 'F', LA.rng.mulberry32(1));
    assert.strictEqual(a.solution, 'Darf ich bitte auf die Toilette gehen?');
    assert.strictEqual(a.data.choices.length, 3);
    assert.ok(!a.data.choices.includes('Lass mich sofort raus!'));
    assert.strictEqual(M.sagen.check(a, a.data.choices.find(c => c !== a.solution)).errorCode, 'SITUATION');
    const b = M.sagen.make('toilette', 1, 'S', LA.rng.mulberry32(1));
    assert.ok(b.data.choices.includes('Lass mich sofort raus!'));
    assert.strictEqual(M.sagen.check(b, 'Lass mich sofort raus!').errorCode, 'HOEFLICH');
  });

  test('Gespräch ordnen: Lösung „0,1,2“; falsche Reihenfolge → SITUATION; Hilfe 1 legt den ersten Satz', () => {
    const a = M.ordnen.make('durst', 1, 'F', LA.rng.mulberry32(1));
    assert.strictEqual(a.solution, '0,1,2');
    assert.strictEqual(M.ordnen.check(a, '1,0,2').errorCode, 'SITUATION');
    assert.strictEqual(a.hints[0].action, 'h1');
  });

  test('Lücke im Gespräch: die Zeile des Kindes fehlt; Ablenker aus anderen Gesprächen der Stufe', () => {
    const a = M.luecke.make('turm', 4, 'S', LA.rng.mulberry32(1));
    assert.strictEqual(a.data.luecke, 1);
    assert.strictEqual(a.solution, 'Entschuldigung, das wollte ich nicht.');
    assert.ok(!a.data.choices.includes('Es tut mir leid. Wollen wir wieder Freunde sein?'), 'ausgeschlossen (nicht)');
    assert.strictEqual(M.luecke.check(a, 'Ist mir doch egal!').errorCode, a.data.choices.includes('Ist mir doch egal!') ? 'HOEFLICH' : 'SITUATION');
  });

  test('Höflich oder nicht?: zwei Sätze; unhöflich → HOEFLICH', () => {
    const a = M.hoeflich.make('schere', 2, 'S', LA.rng.mulberry32(1));
    assert.deepStrictEqual(a.data.choices.slice().sort(), ['Gib mir die Schere!', 'Gibst du mir bitte die Schere?']);
    assert.strictEqual(M.hoeflich.check(a, 'Gib mir die Schere!').errorCode, 'HOEFLICH');
  });

  test('Ich verstehe nicht: richtige Nachfrage, falsche Nachfrage und ein Satz aus einer anderen Situation; leise/nicht gehört wird nicht vorgelesen', () => {
    const a = M.nachfragen.make('n2', 2, 'F', LA.rng.mulberry32(1));
    assert.strictEqual(a.solution, 'Können Sie bitte lauter sprechen?');
    assert.strictEqual(a.data.choices.length, 3);
    assert.ok(a.data.choices.includes('Was ist ein Buch?'));
    assert.strictEqual(a.data.hoerbar, false);
    assert.strictEqual(M.nachfragen.make('n1', 2, 'F', LA.rng.mulberry32(1)).data.hoerbar, true);
  });

  test('Texte: alle Schlüssel aus app.js vorhanden', () => {
    const src = require('fs').readFileSync(path.join(__dirname, 'app.js'), 'utf8');
    for (const [, k] of src.matchAll(/\bt\('([\w.]+)'(?! \+)/g)) if (!k.endsWith('.')) assert.ok(texts[k] !== undefined, 'Text fehlt: ' + k);
  });
};
