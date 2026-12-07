/* DaZ: neu – Übungs-Tests der Mehrzahl-Werkstatt W2 (aus tasks.test.js aufgerufen): je Übung × Stufe × Lernweg Lösung richtig, jede falsche Wahl mit Code aus Anhang 1. */
'use strict';
module.exports = function (test, { LA, W2, alle, manifest, CODES, assert }) {
  const path = require('path');
  require('./app.js');
  const M = LA.app.modes, MF = manifest.modes.filter(m => !m.free);
  const levelsOf = (id, lp) => LA.engine.levels(manifest, id, lp).map(l => l.id);
  const texts = Object.assign({}, require(path.join(__dirname, '..', '..', 'core', 'texts.json')), require('./texts.json'));

  test('Manifest: sieben Übungen mit Stufen, N1 bis S3, Schreiben nur N2 S5, Forscher nur N2 S6; Nichtleser nur Eins oder viele und Hören; Codes aus Anhang 1', () => {
    assert.deepStrictEqual(manifest.modes.map(m => m.id), ['einsviele', 'hoeren', 'bauen', 'haeuser', 'schreiben', 'zaehlen', 'forscher']);
    assert.deepStrictEqual(levelsOf('einsviele', 'F'), [1, 2, 3]);
    assert.deepStrictEqual(levelsOf('einsviele', 'S'), [1, 2, 3, 4, 5]);
    assert.deepStrictEqual(levelsOf('bauen', 'F'), [2, 3]);
    assert.deepStrictEqual(levelsOf('schreiben', 'S'), [5]);
    assert.deepStrictEqual(levelsOf('schreiben', 'F'), []);
    assert.deepStrictEqual(levelsOf('forscher', 'S'), [6]);
    assert.deepStrictEqual(manifest.modes.filter(m => m.nichtleser).map(m => m.id), ['einsviele', 'hoeren']);
    for (const c of Object.keys(manifest.errorCodes)) assert.ok(CODES.test(c), c);
    for (const m of manifest.modes) assert.ok(M[m.id], m.id + ' fehlt in app.js');
  });

  test('Alle Übungen × Stufen × Lernwege: Lösung richtig, Wort passt zur Stufe (N1 Niveau 1), jede falsche Wahl mit Code, Texte ohne Platzhalter', () => {
    for (const m of MF) for (const lp of ['F', 'S']) for (const level of levelsOf(m.id, lp)) {
      const rng = LA.rng.mulberry32(level * 31 + lp.length), seen = new Set();
      for (let i = 0; i < 300; i++) {
        const tk = M[m.id].generate(level, lp, rng), tag = m.id + ' ' + lp + ' S' + level + ' ' + tk.key;
        seen.add(tk.data.id);
        assert.ok(manifest.woerter.includes(tk.data.id), tag);
        if (m.id !== 'forscher') assert.ok(W2.stufePasst(level, tk.data.id, ['einsviele', 'hoeren', 'schreiben', 'zaehlen'].includes(m.id)), tag + ': Stufe');
        if (lp === 'F') assert.strictEqual(alle[tk.data.id].niveau, 1, tag + ': N1 nur Niveau 1');
        assert.deepStrictEqual(M[m.id].check(tk, tk.solution), { ok: true }, tag);
        for (const c of tk.data.choices || []) {
          if (JSON.stringify(c) === JSON.stringify(tk.solution)) continue;
          const r = M[m.id].check(tk, c);
          assert.ok(!r.ok && CODES.test(r.errorCode), tag + ': ' + JSON.stringify(c) + ' → ' + JSON.stringify(r));
        }
        if (tk.data.choices) assert.strictEqual(new Set(tk.data.choices.map(c => JSON.stringify(c))).size, tk.data.choices.length, tag + ': doppelte Wahl');
        for (const s of [tk.prompt, tk.say, tk.loesung].concat((tk.hints || []).map(x => x.text))) assert.ok(typeof s !== 'string' || !/\{\w+\}/.test(s), tag + ': Platzhalter ' + s);
      }
      assert.ok(seen.size >= 5 || m.id === 'forscher', m.id + ' ' + lp + ' S' + level + ': nur ' + seen.size + ' Wörter');
    }
    const fehlt = new Set();
    const src = require('fs').readFileSync(path.join(__dirname, 'app.js'), 'utf8');
    for (const k of src.matchAll(/\bt\('([\w.]+)'/g)) if (!k[1].endsWith('.') && !texts[k[1]]) fehlt.add(k[1]);
    assert.deepStrictEqual([...fehlt], [], 'Texte fehlen');
  });

  test('Eins oder viele: eigenes Wort mit falscher Anzahl → ART_PL, anderes Wort → WORT_VERWECHSELT', () => {
    const rng = LA.rng.mulberry32(4);
    for (let i = 0; i < 100; i++) {
      const tk = M.einsviele.generate(1, 'F', rng), [id, nn] = tk.solution.split('*');
      assert.strictEqual(tk.data.choices.length, 4);
      assert.strictEqual(M.einsviele.check(tk, id + '*' + (nn === '1' ? 3 : 1)).errorCode, 'ART_PL');
      const fremd = tk.data.choices.find(c => !c.startsWith(id + '*'));
      assert.strictEqual(M.einsviele.check(tk, fremd).errorCode, 'WORT_VERWECHSELT');
      assert.strictEqual(tk.say, nn === '3' ? 'die ' + alle[id].plural : LA.woerter.label(id));
    }
  });

  test('Hören und wählen: drei Formen mit „die“, richtig ist die Mehrzahl; ab S3 bei der/das-Wörtern auch „der/das + Mehrzahl“ (ART_PL)', () => {
    const rng = LA.rng.mulberry32(5); let art = 0;
    for (let i = 0; i < 300; i++) {
      const tk = M.hoeren.generate(3, 'S', rng);
      assert.strictEqual(tk.data.choices.length, 3);
      assert.strictEqual(tk.solution, 'die ' + alle[tk.data.id].plural);
      for (const c of tk.data.choices) if (!c.startsWith('die ')) { art++; assert.strictEqual(M.hoeren.check(tk, c).errorCode, 'ART_PL'); assert.notStrictEqual(alle[tk.data.id].genus, 'f'); }
    }
    assert.ok(art > 20, 'ART_PL-Wahl kommt vor: ' + art);
    const t2 = M.hoeren.generate(2, 'S', LA.rng.mulberry32(1));
    assert.ok(t2.data.choices.every(c => c.startsWith('die ')), 'S2: nur die');
  });

  test('Mehrzahl bauen: Endungskarten der Stufe, Umlautpunkte ab S4, Lösung {endung, umlaut}; Kind + -en → PL_ENDUNG, Ball ohne Punkte → PL_UMLAUT', () => {
    const rng = LA.rng.mulberry32(6);
    for (const level of [2, 3, 4, 5]) for (let i = 0; i < 100; i++) {
      const tk = M.bauen.generate(level, 'S', rng);
      assert.deepStrictEqual(tk.data.endungen, W2.ENDUNGEN_STUFE[level]);
      assert.strictEqual(tk.data.umlaut, level >= 4);
      assert.deepStrictEqual(tk.solution, { endung: W2.endung(tk.data.id), umlaut: W2.mitUmlaut(tk.data.id) });
      for (const en of tk.data.endungen) for (const um of tk.data.umlaut ? [false, true] : [false]) {
        const r = M.bauen.check(tk, { endung: en, umlaut: um });
        if (W2.bau(tk.data.id, en, um) === alle[tk.data.id].plural) assert.ok(r.ok); else assert.ok(!r.ok && CODES.test(r.errorCode), tk.key + en + um);
      }
    }
    const k = M.bauen.make('kind', 3, 'S', rng), b = M.bauen.make('ball', 4, 'S', rng);
    assert.strictEqual(M.bauen.check(k, { endung: 'en', umlaut: false }).errorCode, 'PL_ENDUNG');
    assert.strictEqual(M.bauen.check(b, { endung: 'e', umlaut: false }).errorCode, 'PL_UMLAUT');
  });

  test('Muster-Häuser: Häuser der Stufe, Lösung = Haus; -s-Haus falsch → PL_S_UEBER, sonst PL_ENDUNG', () => {
    const rng = LA.rng.mulberry32(7);
    for (const level of [2, 3, 4, 5]) for (let i = 0; i < 100; i++) {
      const tk = M.haeuser.generate(level, 'S', rng);
      assert.deepStrictEqual(tk.data.haeuser, W2.HAEUSER_STUFE[level]);
      assert.strictEqual(tk.solution, W2.haus(tk.data.id));
      assert.ok(tk.data.haeuser.includes(tk.solution));
      for (const hs of tk.data.haeuser) if (hs !== tk.solution) assert.strictEqual(M.haeuser.check(tk, hs).errorCode, hs === 's' ? 'PL_S_UEBER' : 'PL_ENDUNG');
    }
  });

  test('Mehrzahl schreiben: getippte Mehrzahl, kleingeschrieben → RS_GROSS, Balls → PL_S_UEBER', () => {
    const tk = M.schreiben.make('ball', 5, 'S', LA.rng.mulberry32(1));
    assert.deepStrictEqual(M.schreiben.check(tk, 'Bälle'), { ok: true });
    assert.strictEqual(M.schreiben.check(tk, 'bälle').errorCode, 'RS_GROSS');
    assert.strictEqual(M.schreiben.check(tk, 'Balls').errorCode, 'PL_S_UEBER');
  });

  test('Zählen und sprechen: 2–5 Bilder, Zahlwort + Mehrzahl, nie „ein“ mit Mehrzahl; Ablenker Einzahl („drei Apfel“) und Fehlform', () => {
    const rng = LA.rng.mulberry32(8);
    for (let i = 0; i < 300; i++) {
      const tk = M.zaehlen.generate(4, 'S', rng), e = alle[tk.data.id];
      assert.ok(tk.data.n >= 2 && tk.data.n <= 5);
      assert.strictEqual(tk.solution, W2.zaehl(tk.data.n, tk.data.id));
      assert.strictEqual(tk.data.choices.length, 3);
      assert.ok(tk.data.choices.every(c => c.startsWith(W2.ZAHL[tk.data.n] + ' ')), tk.data.choices.join(' / '));
      if (e.plural !== e.wort) assert.ok(tk.data.choices.includes(W2.ZAHL[tk.data.n] + ' ' + e.wort), 'Einzahl als Ablenker');
    }
  });

  test('Final W2: Häuser-Rückmeldung in richtigem Deutsch („Die Hunde wohnen im Haus -e.“, „… im Haus ohne Endung.“)', () => {
    const a = M.haeuser.make('hund', 3, 'S'), b = M.haeuser.make('loeffel', 5, 'S');
    assert.strictEqual(M.haeuser.praise(a), 'Richtig! Die Hunde wohnen im Haus -e.');
    assert.strictEqual(M.haeuser.praise(b), 'Richtig! Die Löffel wohnen im Haus ohne Endung.');
    assert.strictEqual(b.hints[1].text, 'Die Löffel wohnen im Haus ohne Endung.');
  });
  test('Final W2: Bilder mit mehreren Personen/Dingen nie in Eins oder viele, Hören, Zählen; Klasse, Antwort, Brot, Cousin nicht im Vorrat', () => {
    const mehr = manifest.bildMehrere || [];
    assert.ok(['bruder', 'mutter', 'vater', 'tochter', 'freundin', 'kleber'].every(x => mehr.includes(x)), 'bildMehrere: ' + mehr);
    for (const x of ['klasse', 'antwort', 'brot', 'cousin']) assert.ok(!manifest.woerter.includes(x), x);
    for (const id of ['einsviele', 'hoeren', 'zaehlen']) for (const lp of ['F', 'S']) for (const level of levelsOf(id, lp)) {
      const rng = LA.rng.mulberry32(level);
      for (let i = 0; i < 300; i++) { const tk = M[id].generate(level, lp, rng); assert.ok(!mehr.includes(tk.data.id), id + ': ' + tk.data.id); for (const c of tk.data.choices || []) assert.ok(!mehr.includes(String(c).split('*')[0]), id + ' Wahl ' + c); }
    }
  });
  test('Final W2: Forscher-Runde gemischt – je 8 Aufgaben ≥ 2 Regel-Fragen, Lösungen über -n/-s/keine verteilt (kein Dauerdrücken)', () => {
    const rng = LA.rng.mulberry32(11), sol = {};
    for (let r = 0; r < 20; r++) {
      let regel = 0;
      for (let i = 0; i < 8; i++) { const tk = M.forscher.generate(6, 'S', rng); if (tk.data.sub === 'regel') regel++; sol[tk.solution] = (sol[tk.solution] || 0) + 1; }
      assert.ok(regel >= 2, 'Regel-Fragen: ' + regel);
    }
    const n = Object.values(sol).reduce((a, b) => a + b, 0);
    for (const k of ['n', 's', '0']) assert.ok(sol[k] / n >= 0.2 && sol[k] / n <= 0.5, k + ': ' + sol[k] + '/' + n);
    for (const id of ['frau', 'baeckerei']) assert.strictEqual(W2.regelVon(id), null, id + ': keine Regel (Doppellaut)');
    for (const id of ['papier', 'beispiel', 'haustier', 'ei']) assert.ok(W2.REGELN.every(r => !r.passt(alle[id])), id + ': keine Regel (-ier/-iel, Doppellaut)');
  });

  test('Muster-Forscher: Regel-Frage (Beispiele, Endung vermuten) und Regel anwenden (neues Wort, Endung vorhersagen) – Lösung = Haus der Regel', () => {
    const rng = LA.rng.mulberry32(9), subs = new Set();
    for (let i = 0; i < 200; i++) {
      const tk = M.forscher.generate(6, 'S', rng); subs.add(tk.data.sub);
      const r = W2.REGELN.find(x => x.id === tk.data.regel);
      assert.strictEqual(tk.solution, r.haus);
      if (tk.data.sub === 'regel') assert.ok(tk.data.beispiele.length === 3 && tk.data.beispiele.every(id => W2.regelVon(id).regel === r.id && !W2.regelVon(id).ausnahme));
      else assert.ok(W2.regelVon(tk.data.id).regel === r.id && W2.haus(tk.data.id) === r.haus, tk.key);
    }
    assert.deepStrictEqual([...subs].sort(), ['anwenden', 'regel']);
  });
};
