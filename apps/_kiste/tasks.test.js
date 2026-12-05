/* DaZ: neu – Generator- und Prüffunktions-Tests der Kisten-Logik (DAZ-LERNAPPS.md B1, T5, T6, T13) am Beispiel K2:
   node apps/_kiste/tasks.test.js [kiste]   (Standard: k2_schulsachen) */
'use strict';
const assert = require('assert');
const APP = process.argv[2] || 'k2_schulsachen';
const LA = require('./testdaten.js')(APP);
const K = LA.app.kiste, KISTE = LA.data.kiste, W = LA.data.woerter, M = LA.data.manifest;
const N = +(process.env.N || 10000);
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const SIZE = { F: 5, S: 8 };
const NIV = { F: 'N1', S: 'N2' };
const setApp = o => { LA.profiles.settings.app = Object.assign({}, M.settings, o || {}); };
const levelsOf = lp => LA.engine.levels(M, 'hoeren', lp).map(l => l.id);
const round = (mode, level, lp, seed, size) => new LA.engine.Round({ appId: M.id, modeId: mode, mode: LA.app.modes[mode], level, lp,
  size: K.rundengroesse(level, lp, size || SIZE[lp]), rng: LA.rng.mulberry32(seed) });

/* ---------- Task 3: Grundgerüst ---------- */
test('Pakete und Stufen kommen aus der Inhaltsdatei; letzte Stufe = alle Wörter', () => {
  setApp();
  for (const lp of ['F', 'S']) {
    assert.deepStrictEqual(K.pakete(lp), KISTE.pakete[NIV[lp]]);
    const ls = levelsOf(lp);
    assert.strictEqual(ls.length, KISTE.pakete[NIV[lp]].length + 1, lp + ': Stufen');
    ls.slice(0, -1).forEach((l, i) => assert.deepStrictEqual(K.stufe(l, lp), KISTE.pakete[NIV[lp]][i]));
    assert.deepStrictEqual(new Set(K.stufe(ls[ls.length - 1], lp)), new Set(KISTE.pakete[NIV[lp]].flat()));
  }
});

test('abgewählte Wörter (woerterAus) erscheinen nirgends – nicht als Lösung, nicht als Ablenker', () => {
  setApp({ woerterAus: ['stift', 'schere'] });
  for (const lp of ['F', 'S']) {
    assert.ok(!K.pool(lp).includes('stift') && !K.pool(lp).includes('schere'));
    const rng = LA.rng.mulberry32(3);
    for (let i = 0; i < 2000; i++) {
      const t = LA.app.modes.hoeren.generate(1, lp, rng);
      assert.ok(!['stift', 'schere'].includes(t.data.id));
      assert.ok(!t.data.choices.some(c => c === 'stift' || c === 'schere'));
    }
  }
  setApp();
});

test('kleines Paket nach Abwahl: Runde so groß wie das Paket, keine Lösung doppelt; Ablenker reichen nicht → weniger Bilder', () => {
  const p1 = KISTE.pakete.N2[0];
  setApp({ woerterAus: p1.slice(3) });
  assert.strictEqual(K.rundengroesse(1, 'S', 8), 3);
  for (let s = 1; s <= 200; s++) {
    const r = round('hoeren', 1, 'S', s), seen = new Set();
    for (let i = 0; i < r.size; i++) { const t = r.next(); assert.ok(!seen.has(t.data.id)); seen.add(t.data.id); r.submit(t.solution); }
  }
  setApp({ woerterAus: K.pool('S').slice(2) });
  const t = LA.app.modes.hoeren.generate(LA.engine.levels(M, 'hoeren', 'S').slice(-1)[0].id, 'S', LA.rng.mulberry32(1));
  assert.ok(t.data.choices.length >= 2 && t.data.choices.length <= 6, 'weniger Bilder statt Absturz: ' + t.data.choices.length);
  setApp();
});

test('Leitner: ab 6 Karten 60 % aus Fach 1–2, sonst gleichverteilt; jede Karte genau einmal', () => {
  setApp();
  const ids = K.pool('S'), L = new LA.engine.Leitner();
  ids.forEach((id, i) => { L.add(id, 0); L.cards[id].b = i % 2 ? 1 : 4; });
  const low = new Set(ids.filter((id, i) => i % 2)), rng = LA.rng.mulberry32(9);
  let lo = 0;
  for (let r = 0; r < 3000; r++) { const q = K.reihenfolge(ids, L, rng); assert.deepStrictEqual(new Set(q), new Set(ids)); if (low.has(q[0])) lo++; }
  assert.ok(Math.abs(lo / 3000 - 0.6) < 0.04, (lo / 3000).toFixed(3));
});

test('alter Speicherstand ohne leitner und mit unbekannter Wort-ID: kein Fehler', () => {
  setApp();
  LA.shell = { session: { pdata: { log: [], cur: {} } }, save() {} };
  let t = LA.app.modes.hoeren.generate(1, 'F', LA.rng.mulberry32(1));
  LA.app.modes.hoeren.onResult(t, { result: 'ok', check: { ok: true } });
  assert.ok(LA.shell.session.pdata.leitner.cards[t.data.id], 'Kasten angelegt');
  LA.shell.session.pdata.leitner.cards.gibtsnicht = { b: 2, d: 0 };
  t = LA.app.modes.hoeren.generate(2, 'F', LA.rng.mulberry32(2));
  assert.ok(K.stufe(2, 'F').includes(t.data.id));
  delete LA.shell;
});

/* ---------- Task 4: Wortübungen ---------- */
const WORTFORMEN = ['hoeren', 'lesen', 'wasistdas', 'artikel', 'einsviele', 'merkwort', 'silben', 'blitz'];
const idsIn = t => [t.data.id].concat(t.data.ablenker || []);           // jede Form nennt die gezeigten Ablenker-Wörter in data.ablenker
test('Wortübungen: je Modus × Stufe × Lernweg ' + N + ' Aufgaben – Lösung im Paket, Ablenker sauber, Mehrzahl nur mit Mehrzahl', () => {
  setApp();
  for (const mode of WORTFORMEN) for (const lp of ['F', 'S']) {
    if (!LA.engine.levels(M, mode, lp).length) continue;
    for (const lv of LA.engine.levels(M, mode, lp).map(l => l.id)) {
      const rng = LA.rng.mulberry32(lv * 31 + lp.length), stufe = K.stufe(lv, lp);
      for (let i = 0; i < N; i++) {
        const t = LA.app.modes[mode].generate(lv, lp, rng);
        assert.strictEqual(t.kind, mode);
        assert.ok(stufe.includes(t.data.id), mode + ' ' + lp + ' ' + lv + ': ' + t.data.id + ' nicht im Paket');
        assert.strictEqual(t.w, t.data.id);
        const e = W[t.data.id];
        for (const a of new Set(idsIn(t))) {
          if (a === t.data.id) continue;
          const f = W[a];
          assert.ok(f, mode + ': unbekannter Ablenker ' + a);
          assert.strictEqual(f.wortart, e.wortart);
          assert.ok(!f.bild || f.bild !== e.bild, mode + ': Bild doppelt ' + a);
          assert.ok(!(e.verwechselbar || []).includes(a) && !(f.verwechselbar || []).includes(t.data.id), mode + ': verwechselbar ' + t.data.id + '/' + a);
        }
        if (t.data.zahl === 'pl') assert.ok(e.plural && !e.nurMehrzahl, mode + ': Mehrzahl ohne Mehrzahl ' + t.data.id);
        if (t.data.choices) assert.ok(t.data.choices.map(String).includes(String(t.solution)) || t.data.sub === 'legen' || mode === 'einsviele' && t.data.sub === 'tippen', mode + ': Lösung unter den Wahlen');
        assert.deepStrictEqual(LA.app.modes[mode].check(t, t.solution).ok, true, mode + ': Lösung wird als richtig erkannt');
      }
    }
  }
});

test('Anteile: N2 Hör genau ≈ 30 % Mehrzahl, N2 Der/die/das ≈ 30 % ein/eine, Silben wechselt die Unterformen', () => {
  setApp();
  const anteil = (mode, lp, f) => { const rng = LA.rng.mulberry32(5); let c = 0; for (let i = 0; i < 4000; i++) if (f(LA.app.modes[mode].generate(1, lp, rng))) c++; return c / 4000; };
  assert.ok(Math.abs(anteil('hoeren', 'S', t => t.data.zahl === 'pl') - 0.3) < 0.04);
  assert.strictEqual(anteil('hoeren', 'F', t => t.data.zahl === 'pl'), 0);
  assert.ok(Math.abs(anteil('artikel', 'S', t => t.data.sub === 'unbest') - 0.3) < 0.04);
  assert.strictEqual(anteil('artikel', 'F', t => t.data.sub === 'unbest'), 0);
  const subs = new Set(); const rng = LA.rng.mulberry32(2);
  for (let i = 0; i < 60; i++) subs.add(LA.app.modes.silben.generate(1, 'F', rng).data.sub);
  assert.deepStrictEqual([...subs].sort(), ['anlaut', 'legen', 'zahl']);
});

test('Prüffunktionen: Mehrzahl, ein/eine, Was ist das?, Eins oder viele?, Silben', () => {
  const rng = LA.rng.mulberry32(1), F = LA.app.FORMEN;
  const ev = F.einsviele.make('stift', 'S', rng, 1);
  assert.deepStrictEqual(F.einsviele.check(ev, 'Stifte'), { ok: true });
  assert.strictEqual(F.einsviele.check(ev, 'Stiften').errorCode, 'PL_ENDUNG');
  assert.strictEqual(F.einsviele.check(ev, 'Stifts').errorCode, 'PL_S_UEBER');
  assert.strictEqual(F.einsviele.check(ev, 'stifte').errorCode, 'RS_GROSS');
  const bu = F.einsviele.make('buch', 'S', rng, 1);
  assert.strictEqual(F.einsviele.check(bu, 'Bucher').errorCode, 'PL_UMLAUT');
  assert.strictEqual(F.einsviele.check(bu, 'Bücherer').errorCode, 'PL_DOPPELT');
  for (const id of K.pool('S')) {                          // Auswahl: richtige Form + zwei typische Fehlformen, alle verschieden, jede mit PL_*-Code
    const t = F.einsviele.make(id, 'S', rng, 1);
    assert.strictEqual(new Set(t.data.choices).size, 3, id);
    for (const c of t.data.choices) if (c !== t.solution) assert.ok(/^PL_/.test(F.einsviele.check(t, c).errorCode), id + ': ' + c);
  }
  assert.strictEqual(F.einsviele.make('stift', 'S', rng, LA.engine.levels(M, 'einsviele', 'S').slice(-1)[0].id).data.sub, 'tippen');
  const n1 = F.einsviele.make('stift', 'F', rng, 1);
  assert.strictEqual(F.einsviele.check(n1, n1.data.zahl === 'pl' ? 'stift*1' : 'stift*3').errorCode, 'ART_PL');
  assert.strictEqual(F.einsviele.check(n1, 'heft*' + (n1.data.zahl === 'pl' ? 3 : 1)).errorCode, 'WORT_VERWECHSELT');
  const ar = F.artikel.make('stift', 'S', rng, 1, { sub: 'unbest' });
  assert.strictEqual(F.artikel.check(ar, 'eine').errorCode, 'ART_UNBEST');
  assert.ok(F.artikel.check(ar, 'ein').ok);
  assert.deepStrictEqual(F.artikel.check(F.artikel.make('stift', 'S', rng, 1, { sub: 'best' }), 'f').data, { richtung: 'f>m' });
  const wd = F.wasistdas.make('schere', 'S', rng, 1);
  assert.strictEqual(F.wasistdas.check(wd, 'schere').errorCode, 'RS_GROSS');
  assert.ok(F.wasistdas.check(wd, 'die Schere').ok);
  assert.strictEqual(F.wasistdas.check(wd, 'der Schere').errorCode, 'ART_GENUS');
  const w1 = F.wasistdas.make('schere', 'F', rng, 1);
  assert.strictEqual(F.wasistdas.check(w1, 'schere|m').errorCode, 'ART_GENUS');
  assert.ok(w1.data.choices.length === 3 && w1.data.choices.includes('schere|f'));
  const hz = F.hoeren.make('stift', 'S', rng, 1, { zahl: 'pl' });
  assert.ok(hz.data.choices.includes('stift*1') && hz.data.choices.includes('stift*3'));
  assert.strictEqual(F.hoeren.check(hz, 'stift*1').errorCode, 'ART_PL');
  assert.strictEqual(hz.say, 'die Stifte');
  const sz = F.silben.make('radiergummi', 'F', rng, 1, { sub: 'zahl' });
  assert.ok(F.silben.check(sz, 4).ok); assert.strictEqual(F.silben.check(sz, 3).errorCode, 'RS_LAUT_FEHLT');
  assert.strictEqual(F.silben.make('schere', 'F', rng, 1, { sub: 'anlaut' }).solution, 'Sch');
  const sl = F.silben.make('schere', 'F', rng, 1, { sub: 'legen' });
  assert.ok(F.silben.check(sl, 'Schere').ok); assert.strictEqual(F.silben.check(sl, 'Resche').errorCode, 'RS_DREHER');
  assert.notStrictEqual(F.silben.make('stift', 'F', rng, 1, { sub: 'legen' }).data.sub, 'legen');   // einsilbig: nie Silben legen
});

test('Nichtleser: Was ist das? als Selbsteinschätzung – nochmal ist kein Fehler', () => {
  setApp();
  LA.shell = { noread: true, session: { pdata: { log: [], cur: {} } }, save() {} };
  const r = round('wasistdas', 1, 'F', 4), t = r.next();
  assert.strictEqual(t.data.sub, 'selbst');
  const res = r.submit('nochmal');
  assert.strictEqual(res.result, 'ok');
  assert.deepStrictEqual(r.last.err, []); assert.deepStrictEqual(r.last.obs, ['SELBST']);
  LA.app.modes.wasistdas.onResult(t, res);
  assert.strictEqual(LA.shell.session.pdata.leitner.cards[t.data.id].b, 1, 'nochmal zählt nicht als gewusst');
  delete LA.shell;
});

/* ---------- Task 6: Wiederholung in anderer Form ---------- */
function wiederholung(lp, noread, fertig, seed) {
  LA.shell = { noread, lp, params: {}, session: { pdata: { log: [], cur: {}, fertig: fertig || {} } }, save() {} };
  const r = round('hoeren', 1, lp, seed || 11, 3);
  const first = r.next();
  r.submit('falsch'); r.submit('falsch'); r.submit('falsch');                // Hilfe 2 → Lösung
  assert.strictEqual(r.last.w, first.data.id, 'entry.w');
  let t;
  while ((t = r.next()) && !t.rep) r.submit(t.solution);
  delete LA.shell;
  return { first, t };
}
test('Wiederholung am Rundenende: selbes Wort in anderer Form, nur sichtbare und freigeschaltete Übungen', () => {
  setApp();
  const kinds = new Set();
  for (let s = 0; s < 40; s++) {
    const { first, t } = wiederholung('S', false, { hoeren: [1] }, s + 1);
    assert.ok(t && t.rep, 'Wiederholung kommt');
    assert.strictEqual(t.data.id, first.data.id, 'selbes Wort');
    assert.strictEqual(t.wh, 1);
    kinds.add(t.kind);
  }
  assert.deepStrictEqual([...kinds].sort(), ['lesen', 'wasistdas']);
  for (let s = 0; s < 10; s++) assert.strictEqual(wiederholung('S', false, {}, s + 1).t.kind, 'lesen', 'Phase 3 noch gesperrt → nur lesen');
  for (let s = 0; s < 10; s++) { const t = wiederholung('F', true, { hoeren: [1] }, s + 1).t; assert.strictEqual(t.kind, 'wasistdas'); assert.strictEqual(t.data.sub, 'selbst'); }
  setApp({ phasenFrei: true });
  LA.profiles.settings.modesOff = ['lesen', 'wasistdas'];
  assert.strictEqual(wiederholung('S', false, {}).t.kind, 'hoeren', 'keine andere Form sichtbar → dieselbe Form');
  LA.profiles.settings.modesOff = [];
  setApp();
});

console.log(n + ' Tests bestanden (Kisten-Logik ' + APP + ').');
