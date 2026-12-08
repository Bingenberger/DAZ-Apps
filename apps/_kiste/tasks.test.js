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
/** Tests mit festen K2-Wörtern und -Vorlagen (Spitzer, kann_ich …) laufen nur für K2. */
const testK2 = APP === 'k2_schulsachen' ? test : name => console.log('  – nur K2: ' + name);
const SIZE = { F: 5, S: 8 };
const NIV = { F: 'N1', S: 'N2' };
const setApp = o => { LA.profiles.settings.app = Object.assign({}, M.settings, o || {}); };
const levelsOf = lp => LA.engine.levels(M, 'hoeren', lp).map(l => l.id);
const round = (mode, level, lp, seed, size) => new LA.engine.Round({ appId: M.id, modeId: mode, mode: LA.app.modes[mode], level, lp,
  size: LA.app.modes[mode].roundSize(level, lp, size || SIZE[lp]), rng: LA.rng.mulberry32(seed) });

/* ---------- Task 3: Grundgerüst ---------- */
test('Pakete und Stufen kommen aus der Inhaltsdatei; letzte Stufe = alle Wörter', () => {
  setApp({ gruppenAus: [] });      // DaZ K19: ohne die voreingestellte Abwahl (religiöse Feste)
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
      const FM = LA.app.FORMEN[mode], rng = LA.rng.mulberry32(lv * 31 + lp.length);
      const f = FM.passt && (id => FM.passt(id, lp)), pa = f && KISTE.wortarten ? K.passend(lv, lp, f) : null;
      const stufe = pa ? (pa.length ? pa : K.pool(lp).filter(f)) : K.stufe(lv, lp);      // Kisten mit wortarten füllen auf; Stufe ganz ohne passendes Wort: passender Vorrat (K1 N1 Paket 2 ohne Nomen)      // nur Kisten mit Verben (K0) füllen auf; K2: immer aus dem Paket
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

test('Final K15: Der/die/das? nie „ein/eine“ bei Wörtern nur in der Einzahl (ein Eis, ein Schnee, ein Fieber, ein Mathe)', () => {
  const F = LA.app.FORMEN, rng = LA.rng.mulberry32(7);
  const ids = KISTE.pakete.N2.flat().filter(id => W[id].wortart === 'nomen' && W[id].nurEinzahl);
  for (const id of ids) for (let i = 0; i < 40; i++) assert.strictEqual(F.artikel.make(id, 'S', rng, 1).data.sub, 'best', id + ': „' + LA.grammatik.artikel(W[id].genus, 'nom', 'unbest') + ' ' + W[id].wort + '“');
});

test('Anteile: N2 Hör genau ≈ 30 % Mehrzahl, N2 Der/die/das ≈ 30 % ein/eine, Silben wechselt die Unterformen', () => {
  setApp();
  const anteil = (mode, lp, f, nur) => { const rng = LA.rng.mulberry32(5); let c = 0, z = 0; for (let i = 0; i < 4000; i++) { const t = LA.app.modes[mode].generate(1, lp, rng); if (nur && !nur(t)) continue; z++; if (f(t)) c++; } return c / z; };
  const mitPl = t => W[t.data.id].wortart === 'nomen' && W[t.data.id].plural && !W[t.data.id].nurMehrzahl && !W[t.data.id].nurEinzahl && !(KISTE.ohneMehrzahl || []).includes(t.data.id) && !(KISTE.bildMehrere || []).includes(t.data.id);     // K0: Verben haben keine Mehrzahl; K1: ohneMehrzahl; K7: bildMehrere
  assert.ok(Math.abs(anteil('hoeren', 'S', t => t.data.zahl === 'pl', mitPl) - 0.3) < 0.05);
  assert.strictEqual(anteil('hoeren', 'F', t => t.data.zahl === 'pl'), 0);
  assert.ok(Math.abs(anteil('artikel', 'S', t => t.data.sub === 'unbest', t => !W[t.data.id].nurEinzahl && !(KISTE.ohneMehrzahl || []).includes(t.data.id)) - 0.3) < 0.04);      // K7: Stoffnamen nie mit ein/eine; Final K15: nurEinzahl
  assert.strictEqual(anteil('artikel', 'F', t => t.data.sub === 'unbest'), 0);
  const subs = new Set(); const rng = LA.rng.mulberry32(2);
  for (let i = 0; i < 60; i++) subs.add(LA.app.modes.silben.generate(1, 'F', rng).data.sub);
  assert.deepStrictEqual([...subs].sort(), ['anlaut', 'legen', 'zahl']);
});

testK2('Prüffunktionen: Mehrzahl, ein/eine, Was ist das?, Eins oder viele?, Silben', () => {
  const rng = LA.rng.mulberry32(1), F = LA.app.FORMEN;
  const ev = F.einsviele.make('stift', 'S', rng, 1);
  assert.deepStrictEqual(F.einsviele.check(ev, 'Stifte'), { ok: true });
  assert.strictEqual(F.einsviele.check(ev, 'Stiften').errorCode, 'PL_ENDUNG');
  assert.strictEqual(F.einsviele.check(ev, 'Stifts').errorCode, 'PL_S_UEBER');
  assert.strictEqual(F.einsviele.check(ev, 'stifte').errorCode, 'RS_GROSS');
  const bu = F.einsviele.make('buch', 'S', rng, 1);
  assert.strictEqual(F.einsviele.check(bu, 'Bucher').errorCode, 'PL_UMLAUT');
  assert.strictEqual(F.einsviele.check(bu, 'Bücherer').errorCode, 'PL_DOPPELT');
  for (const id of K.pool('S').filter(x => F.einsviele.passt(x, 'S'))) {     // Auswahl: richtige Form + zwei typische Fehlformen, alle verschieden, jede mit PL_*-Code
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
  for (let s = 0; s < 10; s++) {
    const { first, t } = wiederholung('F', true, { hoeren: [1] }, s + 1);
    if (W[first.data.id].wortart !== 'nomen') { assert.strictEqual(t.kind, 'hoeren', 'Verb: kein „Was ist das?“ → dieselbe Form'); continue; }   // K0
    assert.strictEqual(t.kind, 'wasistdas'); assert.strictEqual(t.data.sub, 'selbst');
  }
  setApp({ phasenFrei: true });
  LA.profiles.settings.modesOff = ['lesen', 'wasistdas'];
  assert.strictEqual(wiederholung('S', false, {}).t.kind, 'hoeren', 'keine andere Form sichtbar → dieselbe Form');
  LA.profiles.settings.modesOff = [];
  setApp();
});

/* ---------- Task 8: Satz- und Textübungen ---------- */
const G = LA.grammatik, KI = LA.kisteInhalt;
const NS = Math.max(200, Math.floor(N / 5));
const neuSatz = t => G.satz(KI.vorlage(KISTE.vorlagen.find(v => v.id === t.data.vorlage), KISTE, W), t.data.belegung, W);
const FELD = { stimmt: 'aussagen', luecke: 'luecken', saetze: 'satzbau', liesmach: 'anweisungen' };
test('Satzübungen: je Modus × Stufe × Lernweg ' + NS + ' Aufgaben – Satz aus satz(), Vorlage der Kiste, Lösung richtig', () => {
  setApp({ silbenN2: true, liesmachN1: true, passtnichtN1: true });
  for (const mode of Object.keys(FELD).filter(m => LA.app.modes[m])) for (const lp of ['F', 'S'].filter(l => LA.engine.modesFor(M, l, LA.profiles.settings).some(x => x.id === mode))) for (const lv of LA.engine.levels(M, mode, lp).map(l => l.id)) {
    const rng = LA.rng.mulberry32(lv * 7 + lp.length);
    for (let i = 0; i < NS; i++) {
      const t = LA.app.modes[mode].generate(lv, lp, rng);
      assert.strictEqual(t.kind, mode);
      assert.ok(KISTE[FELD[mode]][NIV[lp]].includes(t.data.vorlage), mode + ': Vorlage ' + t.data.vorlage + ' nicht für ' + NIV[lp]);
      const s = neuSatz(t);
      assert.deepStrictEqual(t.data.karten, s.karten, mode + ': Karten aus satz()');
      if (mode !== 'saetze') assert.strictEqual(t.data.satz, s.text, mode + ': Satz aus satz()');
      assert.ok(K.pool(lp).includes(t.data.belegung.n), mode + ': Wort im Wortvorrat des Lernwegs');
      assert.ok(LA.app.modes[mode].check(t, t.solution).ok, mode + ': Lösung richtig');
      if (mode === 'saetze') {
        assert.ok(G.pruefeStellung(t.data.karten, t.solution, t.data.typ).ok);
        if (lp === 'F') assert.strictEqual(t.data.karten.length, 3, 'N1: 3 Karten');
      }
      if (mode === 'liesmach') {
        const n = t.data.belegung.n, o = t.data.belegung.o;
        assert.ok(KISTE.szene.dinge.includes(n) && (KISTE.id !== 'k2' || (W[n].merkmale || []).includes('tragbar')), 'Ding in der Szene (K2: tragbar): ' + n);      // K3: Personen gehen in Räume
        if (o) assert.ok(KISTE.szene.orte.some(x => x.id === o), 'Ort in der Szene: ' + o);
        assert.ok(t.data.dinge.includes(n) && new Set(t.data.dinge).size === t.data.dinge.length);
        assert.strictEqual(new Set(t.data.dinge.map(d => W[d].bild)).size, t.data.dinge.length, 'Dinge mit verschiedenen Bildern: ' + t.data.dinge);      // K3: Lehrer/Lehrerin haben dasselbe Bild
      }
      if (!KISTE.wortarten && K.stufe(lv, lp).some(x => LA.app.FORMEN[mode].passt(x, lp))) assert.ok(K.stufe(lv, lp).includes(t.data.id), mode + ' ' + lp + ' ' + lv + ': ' + t.data.id + ' nicht im Paket (K2 füllt nicht auf)');
      if (mode === 'luecke' && !t.data.verb && t.data.teil.art !== 'ohne') assert.ok(/^(der|die|das|den|dem|ein|eine|einen|einem|einer|mein|meine|meinen|meinem|meiner|kein|keine|keinen|keinem|keiner) /i.test(t.solution), 'Lücke beginnt mit dem Artikel (Präposition steht im Satz): ' + t.solution);      // K5: „Mein ___ tut weh.“
      if (mode === 'luecke' && t.data.teil && t.data.teil.praep) assert.ok(t.data.satz.toLowerCase().includes((t.data.teil.praep + ' ' + t.solution).toLowerCase()), 'Präposition vor der Lücke: ' + t.data.satz);      // K5: „Mit der Zunge …“ am Satzanfang
      if (mode === 'luecke' && lp === 'F') { assert.strictEqual(new Set(t.data.choices).size, 3, t.data.vorlage + ": " + t.data.choices); for (const c of t.data.choices) if (c !== t.solution) assert.ok(!LA.app.modes.luecke.check(t, c).ok); }
    }
  }
  setApp();
});

test('Stimmt das? ist ausgewogen (45–55 %), H2 nennt den richtigen Satz', () => {
  setApp();
  for (const lp of ['F', 'S']) {
    const rng = LA.rng.mulberry32(3); let ja = 0;
    const gueltig = {};      // je Vorlage: Wörter, die im Slot n einen gültigen Satz ergeben (das „richtige“ Bild im Tipp)
    for (let i = 0; i < 4000; i++) {
      const t = LA.app.modes.stimmt.generate(1, lp, rng); if (t.solution === 'ja') { ja++; continue; }
      assert.notStrictEqual(t.data.bild, t.data.belegung.n);
      const v = t.data.vorlage, ok = gueltig[v] || (gueltig[v] = G.belegungen(LA.kisteInhalt.vorlage(KISTE.vorlagen.find(x => x.id === v), KISTE, W), Object.keys(W), W));
      assert.ok(ok.some(b => Object.keys(b).every(k => k === 'n' ? b.n === t.data.bild : b[k] === t.data.belegung[k])), v + ': Bild ' + t.data.bild + ' passt nicht in die Vorlage');
    }
    assert.ok(ja / 4000 >= 0.45 && ja / 4000 <= 0.55, lp + ': ' + ja / 4000);
  }
  const t = LA.app.FORMEN.stimmt.make(KISTE.id === 'k2' ? 'heft' : LA.app.modes.stimmt.generate(1, 'F', LA.rng.mulberry32(2)).data.id, 'F', LA.rng.mulberry32(1), 1, { stimmt: false });
  const v = LA.kisteInhalt.vorlage(KISTE.vorlagen.find(x => x.id === t.data.vorlage), KISTE, W);
  assert.ok(t.hints[1].text.includes(G.satz(v, Object.assign({}, t.data.belegung, { n: t.data.bild }), W).text), t.hints[1].text);      // gebeugt: „Das Kind zeigt.“
});

testK2('Lückensatz: den Spitzer richtig, der Spitzer im Akkusativ → KASUS_AKK, andere Fehler', () => {
  const F = LA.app.FORMEN, rng = LA.rng.mulberry32(2);
  const t = F.luecke.make('spitzer', 'S', rng, 1, { vorlage: 'kann_ich' });
  assert.strictEqual(t.solution, 'den Spitzer');
  assert.ok(F.luecke.check(t, 'den Spitzer').ok);
  assert.strictEqual(F.luecke.check(t, 'der Spitzer').errorCode, 'KASUS_AKK');
  assert.strictEqual(F.luecke.check(t, 'das Spitzer').errorCode, 'ART_GENUS');
  assert.strictEqual(F.luecke.check(t, 'den spitzer').errorCode, 'RS_GROSS');
  assert.strictEqual(F.luecke.check(t, 'den Kleber').errorCode, 'WORT_VERWECHSELT');
  const z = F.luecke.make('stift', 'S', rng, 1, { vorlage: 'zwei_liegen' });
  assert.ok(F.luecke.check(z, 'zwei Stifte').ok);
  assert.strictEqual(F.luecke.check(z, 'zwei Stift').errorCode, 'ART_PL');
  const n1 = F.luecke.make('heft', 'F', rng, 1, { vorlage: 'ich_brauche' });
  assert.ok(n1.data.choices.includes('ein Heft'));
});

testK2('Sätze bauen: Verbstellung geprüft, Fehlercodes', () => {
  const F = LA.app.FORMEN, rng = LA.rng.mulberry32(4);
  const t = F.saetze.make('stift', 'S', rng, 1, { vorlage: 'heute_brauche' });       // heute | brauche | ich | einen Stift
  assert.ok(F.saetze.check(t, [0, 1, 2, 3]).ok);
  assert.ok(F.saetze.check(t, [2, 1, 0, 3]).ok, 'ich brauche heute einen Stift');
  assert.strictEqual(F.saetze.check(t, [0, 2, 1, 3]).errorCode, 'INVERSION_FEHLT');
  assert.strictEqual(F.saetze.check(t, [2, 0, 3, 1]).errorCode, 'V_ENDE_HS');
  const j = F.saetze.make('stift', 'S', rng, 1, { vorlage: 'kann_ich' });
  assert.strictEqual(F.saetze.check(j, [1, 0, 2, 3, 4]).errorCode, 'FRAGE_STELLUNG');
  assert.strictEqual(F.saetze.check(j, [0, 1, 2, 4, 3]).errorCode, 'KLAMMER_OFFEN');
});

testK2('Lies und mach: Ding am richtigen Ort / gefärbt; falscher Ort → PRAEP_FALSCH, falsches Ding → WORT_VERWECHSELT', () => {
  const F = LA.app.FORMEN, rng = LA.rng.mulberry32(5);
  const t = F.liesmach.make('stift', 'S', rng, 1, { vorlage: 'leg_auf', belegung: { n: 'stift', o: 'stuhl' } });
  assert.strictEqual(t.data.satz, 'Leg den Stift auf den Stuhl.');
  assert.ok(F.liesmach.check(t, { ding: 'stift', ort: 'stuhl' }).ok);
  assert.strictEqual(F.liesmach.check(t, { ding: 'stift', ort: 'tisch' }).errorCode, 'PRAEP_FALSCH');
  assert.strictEqual(F.liesmach.check(t, { ding: t.data.dinge.find(d => d !== 'stift'), ort: 'stuhl' }).errorCode, 'WORT_VERWECHSELT');
  const m = F.liesmach.make('heft', 'S', rng, 1, { vorlage: 'mal_farbe', belegung: { n: 'heft', f: 'blau' } });
  assert.strictEqual(m.data.satz, 'Mal das Heft blau.');
  assert.ok(F.liesmach.check(m, { ding: 'heft', farbe: 'blau' }).ok);
  assert.strictEqual(F.liesmach.check(m, { ding: 'heft', farbe: 'rot' }).errorCode, 'WORT_VERWECHSELT');
});

test('Kleiner Text: Runde = alle Fragen eines Texts, Codes nach Ebene (Wort-Hilfen: E2E)', () => {
  setApp();
  for (const lp of ['F', 'S']) {
    const texte = KISTE.texte[NIV[lp]];
    const ls = LA.engine.levels(M, 'text', lp).map(l => l.id), gesehen = new Set();
    for (const lv of ls) {
      const r = round('text', lv, lp, lv, 99), fragen = [];
      assert.strictEqual(r.size, LA.app.FORMEN.text.textFuer(lv, lp).fragen.length, 'Rundengröße = Fragen des Texts');
      let t;
      while ((t = r.next())) {
        fragen.push(t.data.frage); gesehen.add(t.data.text);
        const f = LA.app.FORMEN.text.textFuer(lv, lp).fragen[t.data.frage];
        if (lp === 'F') assert.strictEqual(t.data.sub, 'bild');
        const falsch = t.data.sub === 'reihe' ? t.solution.slice().reverse() : t.data.sub === 'rf' ? (t.solution === 'ja' ? 'nein' : 'ja')
          : (t.data.choices.find(c => String(c) !== String(t.solution)));
        const code = LA.app.modes.text.check(t, falsch).errorCode;
        assert.strictEqual(code, f.art === 'reihe' ? 'LV_REIHE' : { lokal: 'LV_LOKAL', global: 'LV_GLOBAL', schluss: 'LV_SCHLUSS' }[f.ebene], 'Code nach Ebene');
        r.submit(t.solution);
      }
      assert.deepStrictEqual(fragen.sort(), LA.app.FORMEN.text.textFuer(lv, lp).fragen.map((f, i) => i), 'jede Frage genau einmal');
    }
    assert.strictEqual(gesehen.size, texte.length, lp + ': alle Texte kommen vor');
  }
});

test('Was passt nicht? – Lösung eindeutig, Begründung nötig, Code WORTFELD_FREMD', () => {
  setApp();
  const F = LA.app.FORMEN.passtnicht;
  for (const lp of ['F', 'S']) {
    const rng = LA.rng.mulberry32(6), seen = new Set();
    for (let i = 0; i < 200; i++) {
      const t = LA.app.modes.passtnicht.generate(1, lp, rng);
      seen.add(t.data.aus);
      const ws = t.data.woerter, inK = id => (W[id].kisten || []).includes(KISTE.id);
      const kand = t.data.grund === 'fremd' ? ws.filter(id => !inK(id)) : ws.filter(id => ws.filter(x => W[x].genus === W[id].genus).length === 1);
      assert.deepStrictEqual(kand, [t.data.aus], 'eindeutig');
      assert.ok(F.check(t, t.solution).ok);
      assert.strictEqual(F.check(t, { wort: ws.find(x => x !== t.data.aus) }).errorCode, t.data.grund === 'fremd' ? 'WORTFELD_FREMD' : 'ART_GENUS');
      assert.ok(!F.check(t, { wort: t.data.aus, grund: t.data.grund === 'fremd' ? 'artikel' : 'fremd' }).ok, 'falsche Begründung');
    }
    assert.ok(seen.size >= 5);
  }
});

/* ---------- Task 9: Abwahl, Schlüssel für die Wortliste ---------- */
testK2('Wörter abwählen: steht in settings.app.woerterAus und fehlt im Wortvorrat; Wortgruppen ebenso', () => {
  setApp();
  LA.app.wortAus('heft', true);
  assert.deepStrictEqual(LA.profiles.settings.app.woerterAus, ['heft']);
  assert.ok(!K.pool('F').includes('heft') && !K.pool('S').includes('heft'));
  const rng = LA.rng.mulberry32(8);
  for (let i = 0; i < 300; i++) assert.notStrictEqual(LA.app.modes.luecke.generate(1, 'S', rng).data.id, 'heft', 'auch Satzübungen');
  LA.app.wortAus('heft', false);
  assert.deepStrictEqual(LA.profiles.settings.app.woerterAus, []);
  assert.ok(K.pool('F').includes('heft'));
  W.stift.gruppen = ['test']; LA.app.gruppeAus('test', true);
  assert.ok(!K.pool('S').includes('stift')); LA.app.gruppeAus('test', false); W.stift.gruppen = [];
  setApp();
});
test('Final: ganzes Paket abgewählt → Übungen der Stufe laufen mit den übrigen Wörtern; alles abgewählt → Abwahl greift nicht', () => {
  setApp();
  const p1 = LA.data.kiste.pakete.N1[0];
  p1.forEach(id => LA.app.wortAus(id, true));
  assert.ok(K.stufe(1, 'F').length > 0 && K.stufe(1, 'F').every(id => !p1.includes(id)));
  const rng = LA.rng.mulberry32(3);
  for (const m of Object.keys(LA.app.modes)) {
    const mo = LA.app.modes[m];
    if (!mo.generate) continue;
    for (let i = 0; i < 20; i++) { const tk = mo.generate(1, 'F', rng); assert.ok(tk && tk.key, m); }
  }
  setApp();
  K.pool('S').slice().forEach(id => LA.app.wortAus(id, true));
  assert.ok(K.stufe(1, 'S').length > 0, 'nie leer');
  assert.doesNotThrow(() => LA.app.modes.hoeren.generate(1, 'S', rng));
  for (const keep of [['stift'], ['schere', 'heft'], ['tafel']]) for (const lp of ['F', 'S']) {        // nur 1–2 Wörter übrig: alle Formen laufen
    LA.profiles.settings.app.woerterAus = K.pool('S').concat(K.pool('F')).filter(id => !keep.includes(id));
    for (const [m, mo] of Object.entries(LA.app.modes)) if (mo.generate) for (const lv of [1, 2, 5]) for (let i = 0; i < 10; i++) assert.ok(mo.generate(lv, lp, rng).key, m + ' ' + lp + ' ' + keep);
  }
  setApp();
});
testK2('Schlüssel der Aufgaben zeigen die Form (Wortliste: erkennen / abrufen / schreiben)', () => {
  const F = LA.app.FORMEN, rng = LA.rng.mulberry32(1);
  assert.ok(/^wasistdas:schere:karten$/.test(F.wasistdas.make('schere', 'F', rng, 1).key));
  assert.ok(/^wasistdas:schere:tippen$/.test(F.wasistdas.make('schere', 'S', rng, 1).key));
  assert.ok(/^einsviele:stift:bilden$/.test(F.einsviele.make('stift', 'S', rng, 1).key));
});

/* ---------- K0: Mini-Aufgaben mit dem echten Inhalt ---------- */
if (APP === 'k0_arbeitsanweisungen') test('K0 Mini-Aufgaben: je Stufe × Lernweg ' + NS + ' Aufgaben – Werkzeuge des Lernwegs, Ziel auf dem Blatt, Lösung richtig', () => {
  setApp();
  const AKT = { F: ['zeigen', 'ankreuzen', 'einkreisen'], S: ['zeigen', 'ankreuzen', 'einkreisen', 'unterstreichen', 'verbinden', 'ausmalen'] };
  for (const lp of ['F', 'S']) for (const lv of LA.engine.levels(M, 'blatt', lp).map(l => l.id)) {
    const rng = LA.rng.mulberry32(lv * 13 + lp.length);
    for (let i = 0; i < NS; i++) {
      const t = LA.app.modes.blatt.generate(lv, lp, rng);
      assert.deepStrictEqual(t.data.werkzeuge, AKT[lp]);
      assert.ok(AKT[lp].includes(t.solution.aktion) && KISTE.blatt.dinge.includes(t.solution.ziel) && t.data.dinge.includes(t.solution.ziel));
      assert.ok(KISTE.blatt[NIV[lp]].includes(t.data.vorlage));
      assert.strictEqual(t.data.satz, neuSatz(t).text);
      assert.ok(LA.app.modes.blatt.check(t, Object.assign({ bild: t.solution.ziel }, t.solution)).ok);
    }
  }
});

const testK3 = APP === 'k3_schulhaus' ? test : name => console.log('  – nur K3: ' + name);
testK3('Final K3: Was ist das? (tippen) – Wort mit demselben Bild ist richtig (der Lehrer / die Lehrerin)', () => {
  setApp();
  const F = LA.app.FORMEN.wasistdas, rng = LA.rng.mulberry32(1);
  for (const [id, anderes] of [['lehrer', 'die Lehrerin'], ['lehrerin', 'der Lehrer']]) {
    const tk = F.make(id, 'S', rng);
    if (tk.data.sub !== 'tippen') continue;
    assert.ok(F.check(tk, anderes).ok, id + ': „' + anderes + '“ hat dasselbe Bild');
    assert.ok(!F.check(tk, 'die Schule').ok);
  }
});
testK3('Final K3: Lückensatz mit Fach (ohne Artikel, Einzahl) – Hinweis und Anweisung ohne Mehrzahl und Artikel', () => {
  setApp();
  const F = LA.app.FORMEN.luecke, rng = LA.rng.mulberry32(2);
  for (const lp of ['F', 'S']) for (const n of ['sport', 'deutsch']) {
    const tk = F.make(n, lp, rng, 3, { vorlage: lp === 'F' ? 'wir_haben' : 'stunde_2' });
    assert.ok(/(Deutsch|Sport)$/.test(String(tk.solution)), tk.data.satz);
    assert.ok(!/Mehrzahl|„“/.test(tk.hints[0].text), lp + ' H1: ' + tk.hints[0].text);
    assert.ok(!/Artikel/.test(tk.prompt), lp + ' Anweisung: ' + tk.prompt);
  }
});

const testK5 = APP === 'k5_koerper' ? test : name => console.log('  – nur K5: ' + name);
testK5('Final K5: Lückensatz in der Mehrzahl mit Artikel – Hinweis und Artikelknöpfe nennen die Mehrzahl, Fehler ART_PL', () => {
  setApp();
  const F = LA.app.FORMEN.luecke, rng = LA.rng.mulberry32(3);
  for (const [lp, v, n, pl, falsch] of [['F', 'sehe_mit', 'auge', 'den', ['dem Augen', 'der Augen']], ['S', 'jetzt_wasche', 'arm', 'meine', ['meinen Arme', 'mein Arme']], ['S', 'jetzt_wasche', 'fuss', 'meine', ['meinen Füße', 'mein Füße']]]) {
    const tk = F.make(n, lp, rng, 99, { vorlage: v });
    assert.strictEqual(tk.data.vorlage, v);
    assert.ok(tk.hints[0].text.includes(pl + ' '), v + ' H1 nennt „' + pl + '“: ' + tk.hints[0].text);
    assert.ok(!/●|▲|■/.test(tk.hints[0].text), v + ' H1 ohne Einzahl-Zeichen: ' + tk.hints[0].text);
    assert.ok(F.artikelKnoepfe(tk.data.teil).includes(pl), v + ': Knopf „' + pl + '“');
    for (const f of falsch) assert.strictEqual(F.check(tk, f).errorCode, 'ART_PL', f);
  }
});
testK5('Final K5: Lückensatz zur Auswahl – falsche Antworten nur aus Wörtern, die die Vorlage erlaubt (nie „zwei Münder“)', () => {
  setApp();
  const F = LA.app.FORMEN.luecke, PL = new Set(KISTE.vorlagen.flatMap(v => v.teile.filter(x => x.slot && x.zahl === 'pl').flatMap(x => v.slots[x.slot].nur || [])));
  for (let seed = 1; seed < 400; seed++) for (const v of ['ich_habe_zwei', 'sehe_mit', 'tut_weh']) {
    const vl = KISTE.vorlagen.find(x => x.id === v), nur = vl.slots.n.nur, rng = LA.rng.mulberry32(seed);
    const id = nur.filter(K.erlaubt)[seed % nur.filter(K.erlaubt).length];
    const tk = F.make(id, 'F', rng, 99, { vorlage: v });
    if (tk.data.vorlage !== v) continue;
    assert.strictEqual(new Set(tk.data.choices).size, 3, v + ': drei Karten ' + tk.data.choices);
    for (const c of tk.data.choices) {
      const nomen = c.split(' ').slice(-1)[0], e = Object.keys(W).find(x => W[x].wort === nomen || W[x].plural === nomen || W[x].plural + 'n' === nomen);      // Dativ Mehrzahl: „den Händen“
      assert.ok((v === 'tut_weh' ? nur : [...PL]).includes(e), v + ': „' + c + '“ passt nicht zur Vorlage');
    }
  }
});

test('K6: Tippen nur mit Wörtern, die die Tastatur schreiben kann (nie „T-Shirt“ tippen)', () => {
  setApp();
  for (const mode of ['wasistdas', 'einsviele', 'luecke']) for (const lp of ['F', 'S']) for (const l of LA.engine.levels(M, mode, lp)) {
    const rng = LA.rng.mulberry32(l.id * 7 + lp.length);
    for (let i = 0; i < 150; i++) {
      const t = LA.app.modes[mode].generate(l.id, lp, rng);
      if (t.data.sub === 'tippen') assert.ok(/^[A-Za-zÄÖÜäöüß ]+$/.test(t.solution), mode + ' ' + lp + ' ' + l.id + ': „' + t.solution + '“ ist mit der Tastatur nicht schreibbar');
    }
  }
});

test('Final K7: Stoffnamen nie mit ein/eine; Wörter mit Mehrfach-Bild (bildMehrere) nie in Eins oder viele?, Mehrzahl-Hören oder Tippen', () => {
  setApp();
  const stoff = KISTE.ohneMehrzahl || [], mehrere = KISTE.bildMehrere || [];
  if (KISTE.id === 'k7') assert.ok(['tomate', 'moehre', 'ei', 'erdbeere', 'kartoffel', 'banane', 'nudel', 'traube'].every(id => mehrere.includes(id)), 'k7: bildMehrere');
  for (const lp of ['F', 'S']) {
    for (const mode of ['artikel', 'einsviele', 'hoeren', 'wasistdas']) for (const l of LA.engine.levels(M, mode, lp)) {
      const rng = LA.rng.mulberry32(l.id * 13 + lp.length);
      for (let i = 0; i < 200; i++) {
        const t = LA.app.modes[mode].generate(l.id, lp, rng);
        if (mode === 'artikel' && t.data.sub === 'unbest') assert.ok(!stoff.includes(t.data.id), 'ein/eine ' + t.data.id);
        if (mode === 'einsviele') assert.ok(!mehrere.includes(t.data.id), 'Eins oder viele? mit ' + t.data.id);
        if (mode === 'hoeren' && t.data.zahl === 'pl') assert.ok(!mehrere.includes(t.data.id), 'Hör genau Mehrzahl mit ' + t.data.id);
        if (mode === 'wasistdas' && t.data.sub === 'tippen') assert.ok(!mehrere.includes(t.data.id), 'Was ist das? tippen mit ' + t.data.id);
      }
    }
  }
});

test('Final K4: nie zwei gleiche Bilder unter den Antwortbildern; Lückenkarten mit Artikel, wenn die Vorlage einen hat; Zwilling zeigt zwei Kinder', () => {
  setApp();
  if (KISTE.id === 'k4') assert.ok((KISTE.bildMehrere || []).includes('zwilling'), 'k4: bildMehrere zwilling');
  for (const lp of ['F', 'S']) {
    for (const mode of ['hoeren', 'lesen', 'blitz', 'luecke']) for (const l of LA.engine.levels(M, mode, lp)) {
      if (!LA.app.modes[mode]) continue;
      const rng = LA.rng.mulberry32(l.id * 17 + lp.length);
      for (let i = 0; i < 300; i++) {
        let t; try { t = LA.app.modes[mode].generate(l.id, lp, rng); } catch (e) { break; }
        if (!t || !t.data.choices) continue;
        if (mode === 'luecke') {
          if (t.data.teil && t.data.teil.art !== 'ohne') for (const c of t.data.choices) assert.ok(/ /.test(c), 'Lückenkarte ohne Artikel: ' + c + ' in ' + t.data.satz);
          continue;
        }
        if (t.data.zahl === 'pl') continue;
        const bilder = t.data.choices.map(c => W[c] && W[c].bild).filter(Boolean);
        assert.strictEqual(new Set(bilder).size, bilder.length, mode + ' ' + lp + ': zwei gleiche Bilder ' + t.data.choices.join(','));
      }
    }
  }
});

test('Final K8: Was ist das? – bei Mehrfach-Bild (bildMehrere) nie die Mehrzahl-Karte als falsche Karte (die Pfannkuchen)', () => {
  setApp();
  for (const id of (KISTE.bildMehrere || [])) {
    const rng = LA.rng.mulberry32(11);
    for (let i = 0; i < 400; i++) {
      const t = LA.app.FORMEN.wasistdas.make(id, 'S', rng);
      if (t.data.sub !== 'karten') continue;
      if (W[id].plural === W[id].wort && W[id].genus !== 'f') assert.ok(!t.data.choices.includes(id + '|f'), id + ': „die ' + W[id].wort + '“ ist die richtige Mehrzahl ' + t.data.choices);
    }
  }
});

test('Final K19: voreingestellt abgewählte Wortgruppen fehlen in Paketen und Runden, zugeschaltet sind sie da', () => {
  const aus = M.settings.gruppenAus || [];
  if (!aus.length) return;
  setApp();
  const inGruppe = id => (W[id].gruppen || []).some(g => aus.includes(g));
  for (const lp of ['F', 'S']) {
    assert.ok(!K.pakete(lp).flat().some(inGruppe), lp + ': abgewählte Gruppe in den Paketen');
    const rng = LA.rng.mulberry32(19);
    for (const mode of ['hoeren', 'lesen', 'wasistdas', 'artikel']) for (const level of LA.engine.levels(M, mode, lp).map(l => l.id)) for (let i = 0; i < 100; i++) {
      const t = LA.app.modes[mode].generate(level, lp, rng);
      assert.ok(!inGruppe(t.data.id) && !(t.data.choices || []).some(c => W[c] && inGruppe(c)), mode + ': ' + t.data.id);
    }
  }
  setApp({ gruppenAus: [] });
  assert.ok(K.pakete('S').flat().some(inGruppe), 'zugeschaltet: Gruppe in den Paketen');
});

test('Final K19: Wörter ohne Artikel (Weihnachten, Ostern) nie mit Artikel angesagt oder gezeigt, nie in Der/die/das? oder Was ist das?', () => {
  setApp({ gruppenAus: [] });
  const ohne = K.pool('S').filter(id => W[id].ohneArtikel);
  if (!ohne.length) return;
  for (const id of ohne) assert.strictEqual(LA.woerter.label(id), W[id].wort, id + ': Etikett ohne Artikel');
  const rng = LA.rng.mulberry32(29);
  for (const lp of ['F', 'S']) for (const mode of ['hoeren', 'lesen', 'wasistdas', 'artikel']) for (const level of LA.engine.levels(M, mode, lp).map(l => l.id)) for (let i = 0; i < 150; i++) {
    const t = LA.app.modes[mode].generate(level, lp, rng);
    if (['wasistdas', 'artikel'].includes(mode)) assert.ok(!ohne.includes(t.data.id), mode + ': ' + t.data.id);
    for (const id of ohne) assert.ok(!new RegExp('\\b(der|die|das|ein|eine) ' + W[id].wort).test(String(t.say || '') + String(t.spoken || '')), mode + ': ' + t.say);
  }
});

test('Final K17: Lückensatz zur Auswahl – nie ein/eine vor Wörtern nur in der Einzahl (ein Wechselgeld)', () => {
  setApp();
  for (const lp of ['F', 'S']) {
    const rng = LA.rng.mulberry32(17);
    for (const level of LA.engine.levels(M, 'luecke', lp).map(l => l.id)) for (let i = 0; i < 600; i++) {
      const t = LA.app.modes.luecke.generate(level, lp, rng);
      for (const c of t.data.choices || []) {
        const [art, ...rest] = String(c).split(' '), wort = rest.join(' ');
        const id = Object.keys(W).find(x => W[x].wortart === 'nomen' && (W[x].wort === wort || W[x].plural === wort));
        if (!id) continue;
        if (/^ein/i.test(art)) assert.ok(!W[id].nurEinzahl, t.data.satz + ': ' + c);
      }
    }
  }
});

/* ---------- Auftrag 31: iPad-Layout ---------- */
test('A31: Memory-Raster je Kartenzahl – alle Karten haben Platz, quer nie mehr Zeilen als hoch, höchstens 8 Spalten', () => {
  for (let n = 4; n <= 16; n += 2) {
    const r = K.memRaster(n);
    for (const o of ['hoch', 'quer']) { const [c, z] = r[o]; assert.ok(c * z >= n && c * (z - 1) < n, n + ' Karten ' + o + ': ' + c + '×' + z); assert.ok(c <= 8, n + ' ' + o); }
    assert.ok(r.quer[1] <= r.hoch[1], n + ' Karten: quer ' + r.quer + ' / hoch ' + r.hoch);
  }
  assert.deepStrictEqual(K.memRaster(14), { hoch: [4, 4], quer: [7, 2] });
  assert.deepStrictEqual(K.memRaster(16), { hoch: [4, 4], quer: [8, 2] });
  assert.deepStrictEqual(K.memRaster(12), { hoch: [4, 3], quer: [6, 2] });
  assert.deepStrictEqual(K.memRaster(8), { hoch: [4, 2], quer: [4, 2] });
  assert.deepStrictEqual(K.memRaster(6), { hoch: [3, 2], quer: [3, 2] });
});
test('A31: lange Wörter (ab 9 Buchstaben) werden erkannt – der Artikel zählt nicht', () => {
  for (const x of ['der Einkaufszettel', 'Bauchschmerzen', 'die Hausaufgabe', 'Reißverschluss', 'der Handschuh', 'schwimmen', 'der Schnupfen']) assert.ok(K.langesWort(x), x);   // 9 Buchstaben ragten im iPad-Hochformat (744 px, 4 Spalten) aus dem Knopf
  for (const x of ['die Ampel', 'der Rucksack', 'das Lineal', 'Ich lade Mira ein.']) assert.ok(!K.langesWort(x), x);
});

console.log(n + ' Tests bestanden (Kisten-Logik ' + APP + ').');
