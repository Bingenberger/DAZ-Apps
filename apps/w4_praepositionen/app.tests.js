/* DaZ: neu – Übungs-Tests der Präpositionen-Werkstatt W4 (aus tasks.test.js aufgerufen): je Übung × Stufe × Lernweg Lösung richtig, jede falsche Wahl mit Code aus Anhang 1. */
'use strict';
module.exports = function (test, { LA, W4, alle, manifest, CODES, assert }) {
  const path = require('path');
  require('./app.js');
  const M = LA.app.modes, MF = manifest.modes.filter(m => !m.free);
  const levelsOf = (id, lp) => LA.engine.levels(manifest, id, lp).map(l => l.id);
  const texts = Object.assign({}, require(path.join(__dirname, '..', '..', 'core', 'texts.json')), require('./texts.json'));
  const praepVon = pid => String(pid).split(':')[0];
  const plaetzeVon = tk => W4.plaetze(W4.szene(tk.data.szene));
  const konflikt = (a, b) => { const x = [a, b].sort().join('|'); return x === 'neben|zwischen' || x === 'an|ueber'; };

  test('Manifest: sechs Übungen; N1 S1–S3; Wo? oder Wohin? N2 S4–S6; Zimmer nach Plan N2 S7; Versteckspiel frei zu zweit; Nichtleser Wo ist die Katze? und Leg es hin! mit Stimme; Codes aus Anhang 1', () => {
    assert.deepStrictEqual(manifest.modes.map(m => m.id), ['wo', 'legen', 'sagen', 'wowohin', 'verstecken', 'plan']);
    assert.deepStrictEqual(levelsOf('wo', 'F'), [1, 2, 3]);
    assert.deepStrictEqual(levelsOf('legen', 'S'), [1, 2, 3, 5]);
    assert.deepStrictEqual(levelsOf('legen', 'F'), [1, 2, 3]);
    assert.deepStrictEqual(levelsOf('sagen', 'S'), [1, 2, 3, 4, 6]);
    assert.deepStrictEqual(levelsOf('wowohin', 'S'), [4, 5, 6]);
    assert.deepStrictEqual(levelsOf('wowohin', 'F'), []);
    assert.deepStrictEqual(levelsOf('plan', 'S'), [7]);
    assert.deepStrictEqual(manifest.modes.filter(m => m.nichtleser).map(m => m.id + ':' + m.nichtleser), ['wo:stimme', 'legen:stimme']);
    const v = manifest.modes.find(m => m.id === 'verstecken');
    assert.ok(v.free && v.partner && typeof M.verstecken.free === 'function');
    assert.deepStrictEqual(Object.keys(manifest.errorCodes).sort(), ['KASUS_AKK', 'KASUS_DAT', 'PRAEP_FALSCH', 'PRAEP_SPIEGEL', 'WO_WOHIN']);
    for (const m of manifest.modes) assert.ok(M[m.id], m.id + ' fehlt in app.js');
  });

  test('Alle Übungen × Stufen × Lernwege: Präposition der Stufe, Lösung richtig, jede falsche Wahl mit Code, Texte ohne Platzhalter, Lösung als Platz in der Szene', () => {
    for (const m of MF) for (const lp of ['F', 'S']) for (const level of levelsOf(m.id, lp)) {
      const rng = LA.rng.mulberry32(level * 31 + lp.length), keys = new Set();
      for (let i = 0; i < 200; i++) {
        const tk = M[m.id].generate(level, lp, rng), tag = m.id + ' ' + lp + ' S' + level + ' ' + tk.key;
        keys.add(tk.key);
        const ks = tk.data.ks || [tk.data.k];
        for (const k of ks) assert.ok(W4.praepDer(level).includes(k.praep), tag + ': Präposition ' + k.praep);
        const ids = plaetzeVon(tk).map(p => p.id);
        for (const k of ks) assert.ok(ids.includes(tk.data.platz[k.ding]), tag + ': Platz ' + tk.data.platz[k.ding] + ' in ' + ids);
        assert.deepStrictEqual(M[m.id].check(tk, tk.solution), { ok: true }, tag);
        for (const c of tk.data.choices || []) {
          if (JSON.stringify(c) === JSON.stringify(tk.solution)) continue;
          const r = M[m.id].check(tk, c);
          assert.ok(!r.ok && CODES.test(r.errorCode), tag + ': ' + JSON.stringify(c) + ' → ' + JSON.stringify(r));
        }
        if (tk.data.choices) assert.strictEqual(new Set(tk.data.choices.map(c => JSON.stringify(c))).size, tk.data.choices.length, tag + ': doppelte Wahl');
        for (const s of [tk.prompt, tk.say, tk.loesung, M[m.id].praise(tk)].concat((tk.hints || []).map(x => x.text))) assert.ok(typeof s !== 'string' || (!/\{\w+\}/.test(s) && !/undefined/.test(s)), tag + ': Text ' + s);
      }
      assert.ok(keys.size >= 8, m.id + ' ' + lp + ' S' + level + ': nur ' + keys.size + ' verschiedene Aufgaben');
    }
  });

  test('Wo ist die Katze?: Satz Wo? hören, drei Bilder derselben Szene mit verschiedenen Lagen; Spiegel-Lage dabei, wenn es sie gibt (→ PRAEP_SPIEGEL)', () => {
    const rng = LA.rng.mulberry32(5);
    for (let i = 0; i < 200; i++) {
      const tk = M.wo.generate(2, 'S', rng), k = tk.data.k, pl = plaetzeVon(tk);
      assert.strictEqual(tk.say, W4.satzWo(k));
      assert.strictEqual(tk.data.choices.length, 3);
      assert.strictEqual(new Set(tk.data.choices).size, 3, tk.key);
      const sp = W4.SPIEGEL[k.praep];
      if (sp && pl.some(p => p.praep === sp && p.ort === k.ort)) {
        const c = tk.data.choices.find(x => praepVon(x) === sp);
        assert.ok(c, tk.key + ': Spiegel fehlt');
        assert.strictEqual(M.wo.check(tk, c).errorCode, 'PRAEP_SPIEGEL');
      }
    }
  });

  test('Leg es hin!: Satz Wohin? („Leg den Ball unter den Tisch.“), jeder andere Platz der Szene ist falsch mit Code', () => {
    for (const level of [1, 3, 5]) {
      const rng = LA.rng.mulberry32(level);
      for (let i = 0; i < 100; i++) {
        const tk = M.legen.generate(level, 'S', rng);
        assert.strictEqual(tk.say, W4.satzWohin(tk.data.k));
        assert.deepStrictEqual(tk.data.choices.slice().sort(), plaetzeVon(tk).filter(p => !konflikt(p.praep, tk.data.k.praep) || p.id === tk.solution).map(p => p.id).sort());
      }
    }
    const tk = M.legen.make('ball|vor|schrank', 2, 'S', LA.rng.mulberry32(1));
    assert.strictEqual(tk.say, 'Leg den Ball vor den Schrank.');
    assert.strictEqual(M.legen.check(tk, 'hinter:schrank').errorCode, 'PRAEP_SPIEGEL');
    assert.strictEqual(M.legen.check(tk, 'neben:schrank').errorCode, 'PRAEP_FALSCH');
  });

  test('Sag, wo es ist: S1–S3 Karten „unter dem Tisch“; S4/S6 Präposition + Artikel, nie verschmolzen (im/am) oder zwischen; falscher Artikel → WO_WOHIN / KASUS_DAT', () => {
    const rng = LA.rng.mulberry32(3);
    for (let i = 0; i < 100; i++) {
      const tk = M.sagen.generate(1, 'F', rng);
      assert.ok(tk.data.choices.includes(tk.solution));
      assert.ok(tk.data.karten.every(x => / (dem|der|im|am) /.test(' ' + x + ' ')), tk.data.karten.join('|'));
    }
    for (const level of [4, 6]) for (let i = 0; i < 150; i++) {
      const tk = M.sagen.generate(level, 'S', rng), k = tk.data.k;
      assert.ok(!W4.verschmilzt(k, 'dat') && k.praep !== 'zwischen', tk.key);
      assert.deepStrictEqual(tk.solution, { praep: k.praep, art: W4.ART.dat[alle[k.ort].genus] });
      assert.strictEqual(M.sagen.check(tk, { praep: k.praep, art: W4.ART.akk[alle[k.ort].genus] }).errorCode, W4.ART.akk[alle[k.ort].genus] === tk.solution.art ? undefined : 'WO_WOHIN');
      assert.ok(!M.sagen.check(tk, { praep: k.praep === 'auf' ? 'neben' : 'auf', art: tk.solution.art }).ok);
    }
    const tk = M.sagen.make('katze|unter|tisch', 4, 'S', LA.rng.mulberry32(1));
    assert.strictEqual(tk.data.luecke, 'Die Katze sitzt ___ ___ Tisch.');
    assert.strictEqual(M.sagen.check(tk, { praep: 'unter', art: 'der' }).errorCode, 'KASUS_DAT');
    assert.strictEqual(M.sagen.check(tk, { praep: 'ueber', art: 'dem' }).errorCode, 'PRAEP_SPIEGEL');
  });

  test('Wo? oder Wohin?: S4 nur Wo? (Dativ), S5 nur Wohin? (Akkusativ), S6 beides; Artikel des anderen Falls → WO_WOHIN, sonst KASUS_DAT/KASUS_AKK', () => {
    const faelle = lv => { const rng = LA.rng.mulberry32(lv), s = new Set(); for (let i = 0; i < 100; i++) s.add(M.wowohin.generate(lv, 'S', rng).data.fall); return [...s].sort(); };
    assert.deepStrictEqual(faelle(4), ['dat']);
    assert.deepStrictEqual(faelle(5), ['akk']);
    assert.deepStrictEqual(faelle(6), ['akk', 'dat']);
    const a = M.wowohin.make('dat|ball|unter|tisch', 4, 'S', LA.rng.mulberry32(1));
    assert.strictEqual(a.data.luecke, 'Wo? Der Ball liegt unter ___ Tisch.');
    assert.strictEqual(a.solution, 'dem');
    assert.strictEqual(M.wowohin.check(a, 'den').errorCode, 'WO_WOHIN');
    const b = M.wowohin.make('akk|katze|auf|sofa', 5, 'S', LA.rng.mulberry32(1));
    assert.strictEqual(b.data.luecke, 'Wohin? Setz die Katze auf ___ Sofa.');
    assert.strictEqual(b.solution, 'das');
    assert.strictEqual(M.wowohin.check(b, 'dem').errorCode, 'WO_WOHIN');
    assert.strictEqual(M.wowohin.check(b, 'die').errorCode, 'KASUS_AKK');
    const rng = LA.rng.mulberry32(9);
    for (let i = 0; i < 100; i++) { const tk = M.wowohin.generate(6, 'S', rng); assert.ok(!W4.verschmilzt(tk.data.k, tk.data.fall) && tk.data.k.praep !== 'zwischen' && tk.data.choices.length === 3, tk.key); }
  });

  test('Zimmer nach Plan: drei Sätze (Wo?), drei Dinge an drei verschiedenen Plätzen einer Szene mit zwei Möbeln und Wand; ein Ding falsch → Code dieses Dings', () => {
    const rng = LA.rng.mulberry32(4);
    for (let i = 0; i < 100; i++) {
      const tk = M.plan.generate(7, 'S', rng);
      assert.strictEqual(tk.data.ks.length, 3);
      assert.strictEqual(new Set(tk.data.ks.map(k => k.ding)).size, 3);
      assert.strictEqual(new Set(Object.values(tk.solution)).size, 3);
      assert.strictEqual(tk.data.szene.filter(o => o !== 'wand').length, 2);
      assert.deepStrictEqual(tk.data.saetze, tk.data.ks.map(W4.satzWo));
      const k = tk.data.ks[0], falsch = plaetzeVon(tk).find(p => p.id !== tk.solution[k.ding] && !Object.values(tk.solution).includes(p.id));
      const r = M.plan.check(tk, Object.assign({}, tk.solution, { [k.ding]: falsch.id }));
      assert.ok(!r.ok && CODES.test(r.errorCode), JSON.stringify(r));
      assert.ok(!M.plan.check(tk, Object.assign({}, tk.solution, { [k.ding]: null })).ok);
    }
  });

  test('Versteckspiel: Fragekarten „Ist der Ball unter dem Tisch?“ für jeden Platz der Szene', () => {
    assert.strictEqual(LA.app.W4.frage('ball', { praep: 'unter', ort: 'tisch' }), 'Ist der Ball unter dem Tisch?');
    assert.strictEqual(LA.app.W4.frage('teddy', { praep: 'in', ort: 'regal' }), 'Ist der Teddy im Regal?');
    assert.strictEqual(LA.app.W4.frage('katze', { praep: 'zwischen', ort: 'tisch', ort2: 'stuhl' }), 'Ist die Katze zwischen dem Tisch und dem Stuhl?');
  });

  test('Final W4: nie zwei richtige Lesarten – zwischen/neben und an der Wand/über dem … nie gegeneinander (Wahl, Karten, Ablagen, Plan, Versteckspiel)', () => {
    for (const id of ['wo', 'sagen', 'legen']) for (const level of [1, 2, 3]) {
      const rng = LA.rng.mulberry32(level + 70);
      for (let i = 0; i < 300; i++) {
        const tk = M[id].generate(level, 'S', rng);
        for (const c of tk.data.choices || []) if (c !== tk.solution) assert.ok(!konflikt(praepVon(c), tk.data.k.praep), id + ' ' + tk.key + ': ' + c);
      }
    }
    const rng = LA.rng.mulberry32(8);
    for (let i = 0; i < 200; i++) {
      const tk = M.plan.generate(7, 'S', rng), pr = tk.data.ks.map(k => k.praep);
      for (const z of tk.data.zonen) for (const k of tk.data.ks) if (z !== tk.solution[k.ding]) assert.ok(!konflikt(praepVon(z), k.praep), tk.key + ': Ablage ' + z);
      if (!pr.includes('zwischen')) assert.ok(!tk.data.zonen.some(z => praepVon(z) === 'zwischen'), tk.key);
    }
    for (const sz of W4.PAARE) assert.ok(LA.app.W4.vsPlaetze(sz).every(p => !['zwischen', 'an', 'ueber'].includes(p.praep)), String(sz));
  });
  test('Final W4: Stufe 1/2 nicht durch Raten lösbar – Wo ist die Katze? und Sag, wo es ist zeigen mindestens zwei Lagen mit Präpositionen der Stufe', () => {
    for (const id of ['wo', 'sagen']) for (const level of [1, 2]) {
      const rng = LA.rng.mulberry32(level * 3);
      for (let i = 0; i < 300; i++) {
        const tk = M[id].generate(level, 'F', rng);
        assert.ok(tk.data.choices.filter(c => W4.praepDer(level).includes(praepVon(c))).length >= 2, id + ' S' + level + ' ' + tk.key + ': ' + tk.data.choices);
      }
    }
  });

  test('Texte: alle Schlüssel aus app.js vorhanden', () => {
    const src = require('fs').readFileSync(path.join(__dirname, 'app.js'), 'utf8');
    for (const [, k] of src.matchAll(/\bt\('([\w.]+)'(?! \+)/g)) if (!k.endsWith('.')) assert.ok(texts[k] !== undefined, 'Text fehlt: ' + k);
  });
};
