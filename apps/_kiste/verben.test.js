/* DaZ: neu – Kisten-Logik mit Verben in den Wortpaketen (Auftrag 3, K0): Test-Kiste = K2 mit Verben im ersten Paket.
   node apps/_kiste/verben.test.js   (eigener Prozess: die Kisten-Logik wird je Prozess nur einmal geladen) */
'use strict';
const assert = require('assert');
const VERBEN = ['lesen', 'schreiben', 'ankreuzen', 'einkreisen', 'zeigen'], VERBEN2 = ['unterstreichen', 'verbinden', 'ausmalen'];
const ADJ = ['froh', 'traurig', 'wuetend', 'muede', 'aengstlich', 'angst'];      // K1: Adjektive; ängstlich und die Angst haben dasselbe Bild
const BLATT = { id: 'blatt', title: 'Mini-Aufgaben', phase: 4, rp: 'R', icon: 'zeigen', profiles: ['F', 'S'], nichtleser: 'stimme' };
const LA = require('./testdaten.js')('k2_schulsachen', { manifest: m => Object.assign({}, m, { zusatzModes: [BLATT] }), kiste: k => {
  const N1 = k.pakete.N1.map(p => p.slice()), nomen = N1[0].slice(0, 2);
  N1[0] = nomen.concat(VERBEN, ADJ.slice(0, 3));
  const N2 = k.pakete.N2.map(p => p.slice()); N2[0] = N2[0].concat(VERBEN, VERBEN2, ADJ, ['hallo', 'tschuess', 'danke']);         // wie in echten Kisten: N2 enthält alle Wörter von N1
  return Object.assign({}, k, { wortarten: ['nomen', 'verb'], pakete: { N1, N2 },
    vorlagen: k.vorlagen.concat([
      { id: 't_kreuz', typ: 'imp', teile: [{ rolle: 'verb', slot: 'n', form: 'imp' }, { rolle: 'obj', slot: 'o', kasus: 'akk', art: 'best' }], slots: { n: { wortart: 'verb' }, o: { nur: ['heft'] } } },
      { id: 'b_zeig', typ: 'imp', teile: [{ rolle: 'verb', slot: 'n', form: 'imp' }, { rolle: 'ort', slot: 'd', kasus: 'akk', art: 'best', praep: 'auf' }], slots: { n: { wortart: 'verb', nur: ['zeigen'] }, d: { nur: 'blatt' } } },
      { id: 'b_tun', typ: 'imp', teile: [{ rolle: 'verb', slot: 'n', form: 'imp' }, { rolle: 'obj', slot: 'd', kasus: 'akk', art: 'best' }], slots: { n: { wortart: 'verb', nur: ['ankreuzen', 'einkreisen', 'ausmalen'] }, d: { nur: 'blatt' } } },
      { id: 'b_unter', typ: 'imp', teile: [{ rolle: 'verb', slot: 'n', form: 'imp' }, { rolle: 'obj', text: 'das Wort' }, { rolle: 'obj', slot: 'd', art: 'ohne' }], slots: { n: { wortart: 'verb', nur: ['unterstreichen'] }, d: { nur: 'blatt' } } },
      { id: 'b_verb', typ: 'imp', teile: [{ rolle: 'verb', slot: 'n', form: 'imp' }, { rolle: 'obj', text: 'das Wort' }, { rolle: 'obj', slot: 'd', art: 'ohne' }, { rolle: 'adv', text: 'mit dem Bild' }], slots: { n: { wortart: 'verb', nur: ['verbinden'] }, d: { nur: 'blatt' } } },
      { id: 't_bin', typ: 'aussage', teile: [{ rolle: 'subj', text: 'ich' }, { rolle: 'verb', text: 'bin' }, { rolle: 'obj', slot: 'n' }], slots: { n: { wortart: 'adjektiv' } } },
      { id: 't_weil', typ: 'ns', vor: 'ich bin {n},', teile: [{ rolle: 'konj', text: 'weil' }, { rolle: 'subj', text: 'ich' }, { rolle: 'adv', text: 'viel' }, { rolle: 'verb', text: 'spiele' }], slots: { n: { wortart: 'adjektiv', nur: ['muede'] } } },
      { id: 't_gruss', typ: 'aussage', ende: '!', teile: [{ rolle: 'adv', slot: 'n', zeichen: ',' }, { rolle: 'subj', slot: 'x' }], slots: { n: { wortart: 'funktion', nur: ['hallo', 'tschuess', 'danke'] }, x: { werte: ['Lea'] } } },
      { id: 't_fuehl', typ: 'aussage', teile: [{ rolle: 'subj', text: 'Lea' }, { rolle: 'verb', text: 'ist' }, { rolle: 'obj', slot: 'n' }], slots: { n: { wortart: 'adjektiv', nur: ['froh', 'traurig', 'wuetend'] } } },
      { id: 't_kind', typ: 'aussage', teile: [{ rolle: 'subj', text: 'das Kind' }, { rolle: 'verb', slot: 'n', form: '3' }], slots: { n: { wortart: 'verb', nur: ['lesen', 'schreiben'] } } }]),
    ohneMehrzahl: ['angst'],
    luecken: { N1: k.luecken.N1.concat(['t_kreuz', 't_bin']), N2: k.luecken.N2.concat(['t_bin', 't_gruss']) }, satzbau: { N1: k.satzbau.N1.concat(['t_kreuz']), N2: k.satzbau.N2.concat(['t_weil']) },
    aussagen: { N1: k.aussagen.N1.concat(['t_kind']), N2: k.aussagen.N2 },
    blatt: { dinge: ['stift', 'heft', 'schere', 'kleber', 'lineal', 'radiergummi'], N1: ['b_zeig', 'b_tun'], N2: ['b_zeig', 'b_tun', 'b_unter', 'b_verb'] } });
} });
const K = LA.app.kiste, F = LA.app.FORMEN, W = LA.data.woerter, M = LA.data.manifest;
let n = 0;
const test = (name, fn) => { fn(); n++; console.log('  ✔ ' + name); };
const round = (mode, level, lp, seed, size) => new LA.engine.Round({ appId: M.id, modeId: mode, mode: LA.app.modes[mode], level, lp,
  size: LA.app.modes[mode].roundSize(level, lp, size), rng: LA.rng.mulberry32(seed) });

test('Nomen-Übung in einer Stufe mit 2 Nomen und 4 Verben: Runde à 5 ohne doppelte Lösung, nur Nomen, Stufen-Nomen zuerst', () => {
  const stufe = K.stufe(1, 'F');
  for (const mode of ['artikel', 'wasistdas']) for (let s = 1; s <= 400; s++) {
    const r = round(mode, 1, 'F', s, 5), seen = [];
    assert.strictEqual(r.size, 5);
    for (let i = 0; i < r.size; i++) { const t = r.next(); assert.strictEqual(W[t.data.id].wortart, 'nomen'); assert.ok(!seen.includes(t.data.id), mode + ' doppelt'); seen.push(t.data.id); r.submit(t.solution); }
    assert.ok(seen.slice(0, 2).every(id => stufe.includes(id)), mode + ': Stufen-Nomen zuerst ' + seen);
  }
});

test('Hör genau mit Verben: Lösung aus der Stufe, Ablenker gleicher Wortart', () => {
  const rng = LA.rng.mulberry32(5);
  for (let i = 0; i < 2000; i++) {
    const t = LA.app.modes.hoeren.generate(1, 'F', rng);
    assert.ok(K.stufe(1, 'F').includes(t.data.id));
    for (const c of t.data.choices) assert.strictEqual(W[String(c).split('*')[0]].wortart, W[t.data.id].wortart);
  }
});

test('Lückensatz mit Verb: Lösung „Kreuze“, Präfix bleibt stehen; Infinitiv → KONJ_INF, anderes Verb → WORT_VERWECHSELT', () => {
  const rng = LA.rng.mulberry32(2);
  const t = F.luecke.make('ankreuzen', 'S', rng, 1, { vorlage: 't_kreuz' });
  assert.strictEqual(t.solution, 'Kreuze');
  assert.strictEqual(t.data.satz, 'Kreuze das Heft an.');
  assert.strictEqual(t.data.idx, 0);
  assert.ok(F.luecke.check(t, 'Kreuze').ok);
  assert.strictEqual(F.luecke.check(t, 'kreuzen').errorCode, 'KONJ_INF');
  assert.strictEqual(F.luecke.check(t, 'Kreise').errorCode, 'WORT_VERWECHSELT');
  assert.strictEqual(F.luecke.check(t, 'Kreutze').errorCode.slice(0, 3), 'RS_');
  const f = F.luecke.make('ankreuzen', 'F', rng, 1, { vorlage: 't_kreuz' });
  assert.strictEqual(f.data.choices.length, 3);
  assert.ok(f.data.choices.includes('Kreuze') && f.data.choices.includes('Kreuzen') && f.data.choices.some(c => ['Kreise', 'Male'].includes(c)), 'Ablenker: anderes trennbares Verb – ' + f.data.choices.join(','));
  assert.strictEqual(F.luecke.check(f, 'Kreuzen').errorCode, 'KONJ_INF');
  const l = F.luecke.make('lesen', 'F', rng, 1, { vorlage: 't_kreuz' });
  assert.strictEqual(l.data.satz, 'Lies das Heft.');
  assert.strictEqual(l.data.choices.length, 3);
});

test('Sätze bauen mit Aufforderung: Prompt „Leg die Anweisung.“, Präfix am Ende', () => {
  const t = F.saetze.make('einkreisen', 'S', LA.rng.mulberry32(1), 1, { vorlage: 't_kreuz' });
  assert.strictEqual(t.prompt, 'Leg die Anweisung.');
  assert.deepStrictEqual(t.data.karten.map(k => k.text), ['kreise', 'das Heft', 'ein']);
  assert.ok(F.saetze.check(t, [0, 1, 2]).ok);
  assert.strictEqual(F.saetze.check(t, [0, 2, 1]).errorCode, 'KLAMMER_OFFEN');
  assert.strictEqual(t.hints[0].text, 'Das Verb steht vorn.');
});

test('Stimmt das? mit Verb: Bild eines Verbs, Satz „Das Kind liest.“', () => {
  const t = F.stimmt.make('lesen', 'F', LA.rng.mulberry32(1), 1, { vorlage: 't_kind', stimmt: false });
  assert.strictEqual(t.data.satz, 'Das Kind liest.');
  assert.strictEqual(W[t.data.bild].wortart, 'verb');
  assert.notStrictEqual(t.data.bild, 'lesen');
  assert.ok(F.stimmt.check(t, 'nein').ok);
});

/* ---------- Mini-Aufgaben ---------- */
const setApp = o => { LA.profiles.settings.app = Object.assign({}, M.settings, o || {}); };
const AKT = { F: ['zeigen', 'ankreuzen', 'einkreisen'], S: ['zeigen', 'ankreuzen', 'einkreisen', 'unterstreichen', 'verbinden', 'ausmalen'] };
test('Mini-Aufgaben: 10 000 Aufgaben je Lernweg – Aktion des Lernwegs, Ziel unter den Dingen, Satz aus satz()', () => {
  setApp();
  const D = LA.data.kiste.blatt.dinge;
  for (const lp of ['F', 'S']) {
    const rng = LA.rng.mulberry32(lp.length * 9), seen = new Set();
    for (let i = 0; i < 10000; i++) {
      const lv = LA.engine.levels(M, 'blatt', lp).map(l => l.id)[i % LA.engine.levels(M, 'blatt', lp).length];
      const t = LA.app.modes.blatt.generate(lv, lp, rng);
      assert.strictEqual(t.kind, 'blatt');
      assert.ok(AKT[lp].includes(t.solution.aktion), lp + ': ' + t.solution.aktion);
      assert.deepStrictEqual(t.data.werkzeuge, AKT[lp]);
      assert.strictEqual(t.data.dinge.length, lp === 'F' ? 3 : 4);
      assert.ok(t.data.dinge.includes(t.solution.ziel) && t.data.dinge.every(d => D.includes(d)) && new Set(t.data.dinge).size === t.data.dinge.length);
      assert.deepStrictEqual(new Set(t.data.bilder), new Set(t.data.dinge));
      assert.strictEqual(t.data.satz, LA.grammatik.satz(LA.kisteInhalt.vorlage(LA.data.kiste.vorlagen.find(v => v.id === t.data.vorlage), LA.data.kiste, W), t.data.belegung, W).text);
      assert.ok(LA.app.modes.blatt.check(t, Object.assign({ bild: t.solution.ziel }, t.solution)).ok);
      seen.add(t.solution.aktion);
    }
    assert.deepStrictEqual([...seen].sort(), AKT[lp].slice().sort(), lp + ': alle Aktionen kommen vor');
  }
});

test('Mini-Aufgaben: Sätze – Zeige auf …, Kreuze … an., Unterstreiche das Wort …, Verbinde das Wort … mit dem Bild.', () => {
  const rng = LA.rng.mulberry32(3), F = LA.app.FORMEN;
  assert.strictEqual(F.blatt.make('zeigen', 'S', rng, 1, { vorlage: 'b_zeig', belegung: { d: 'schere' } }).data.satz, 'Zeige auf die Schere.');
  assert.strictEqual(F.blatt.make('ankreuzen', 'S', rng, 1, { vorlage: 'b_tun', belegung: { n: 'ankreuzen', d: 'stift' } }).data.satz, 'Kreuze den Stift an.');
  assert.strictEqual(F.blatt.make('unterstreichen', 'S', rng, 1, { vorlage: 'b_unter', belegung: { d: 'heft' } }).data.satz, 'Unterstreiche das Wort Heft.');
  const v = F.blatt.make('verbinden', 'S', rng, 1, { vorlage: 'b_verb', belegung: { d: 'heft' } });
  assert.strictEqual(v.data.satz, 'Verbinde das Wort Heft mit dem Bild.');
  assert.deepStrictEqual(v.solution, { aktion: 'verbinden', ziel: 'heft' });
  assert.ok(F.blatt.check(v, { aktion: 'verbinden', ziel: 'heft', bild: 'heft' }).ok);
  const anderes = v.data.dinge.find(d => d !== 'heft');
  assert.strictEqual(F.blatt.check(v, { aktion: 'verbinden', ziel: 'heft', bild: anderes }).errorCode, 'LV_WORT');
  assert.deepStrictEqual(F.blatt.check(v, { aktion: 'ankreuzen', ziel: 'heft' }), { ok: false, errorCode: 'WORT_VERWECHSELT', data: { richtung: 'ankreuzen>verbinden' } });
  assert.strictEqual(F.blatt.check(v, { aktion: 'verbinden', ziel: anderes, bild: anderes }).errorCode, 'LV_WORT');
  const k = F.blatt.make('einkreisen', 'F', rng, 1, { vorlage: 'b_tun', belegung: { n: 'einkreisen', d: 'kleber' } });
  assert.ok(F.blatt.check(k, { aktion: 'einkreisen', ziel: 'kleber' }).ok);
  assert.strictEqual(F.blatt.check(k, { aktion: 'einkreisen', ziel: k.data.dinge.find(d => d !== 'kleber') }).errorCode, 'LV_WORT');
  assert.strictEqual(k.hints[1].text, 'So heißt es: Kreise den Kleber ein.');
});

test('Mini-Aufgaben: alle Aktions-Verben abgewählt → Übung läuft weiter (Abwahl greift hier nicht)', () => {
  setApp({ woerterAus: AKT.S.slice() });
  const rng = LA.rng.mulberry32(8);
  for (const lp of ['F', 'S']) for (let i = 0; i < 300; i++) { const t = LA.app.modes.blatt.generate(1, lp, rng); assert.ok(AKT[lp].includes(t.solution.aktion)); }
  setApp({ woerterAus: ['stift', 'heft'] });
  for (let i = 0; i < 300; i++) { const t = LA.app.modes.blatt.generate(1, 'S', rng); assert.ok(!t.data.dinge.includes('stift') && !t.data.dinge.includes('heft')); }
  setApp();
});

test('Nichtleser: Mini-Aufgaben nur mit Gerätestimme sichtbar', () => {
  const sicht = () => LA.engine.modesFor(M, 'F', { app: {} }).filter(m => LA.app.sichtbarFuerNichtleser(m)).map(m => m.id);
  LA.speech.available = true; assert.ok(sicht().includes('blatt'));
  LA.speech.available = false; assert.ok(!sicht().includes('blatt'));
});

test('Final: Stufe ohne Aktionsverb – Runde nie größer als die verfügbaren Werkzeuge, kein Verb doppelt', () => {
  setApp();
  const lv = 2;                                             // N1-Paket 2: nur Nomen
  assert.ok(!K.stufe(lv, 'F').some(id => W[id].wortart === 'verb'));
  for (let s = 1; s <= 50; s++) {
    const r = round('blatt', lv, 'F', s, 5), seen = [];
    assert.ok(r.size <= 3, 'Rundengröße ' + r.size);
    for (let i = 0; i < r.size; i++) { const t = r.next(); assert.ok(!seen.includes(t.data.id), 'doppelt: ' + t.data.id); seen.push(t.data.id); r.submit(Object.assign({ bild: t.solution.ziel }, t.solution)); }
  }
});

test('Final: Nichtleser bekommen kein „Verbinde das Wort …“ (Wortzeile nur als Text)', () => {
  setApp();
  const vorher = LA.shell; LA.shell = { noread: true };
  const rng = LA.rng.mulberry32(4);
  for (let i = 0; i < 2000; i++) assert.notStrictEqual(LA.app.modes.blatt.generate(1, 'S', rng).solution.aktion, 'verbinden');
  assert.notStrictEqual(LA.app.FORMEN.blatt.make('verbinden', 'S', rng, 1).solution.aktion, 'verbinden');
  LA.shell = vorher;
});

test('Final: Nichtleser – Stimme abgeschaltet → Mini-Aufgaben ausgeblendet', () => {
  LA.speech.available = true; LA.speech.enabled = false;
  assert.ok(!LA.app.sichtbarFuerNichtleser(M.modes.find(m => m.id === 'blatt')));
  LA.speech.enabled = true;
  assert.ok(LA.app.sichtbarFuerNichtleser(M.modes.find(m => m.id === 'blatt')));
});

/* ---------- K1: Adjektive, Funktionswörter, weil-Sätze ---------- */
test('Lückensatz mit Adjektiv: drei Karten gleicher Wortart, anderes Adjektiv → WORT_VERWECHSELT', () => {
  setApp();
  const rng = LA.rng.mulberry32(6), F = LA.app.FORMEN;
  const t = F.luecke.make('froh', 'F', rng, 1, { vorlage: 't_bin' });
  assert.strictEqual(t.data.satz, 'Ich bin froh.');
  assert.strictEqual(t.solution, 'froh');
  assert.strictEqual(t.data.choices.length, 3);
  assert.ok(t.data.choices.every(c => Object.values(W).some(e => e.wortart === 'adjektiv' && e.wort === c)), t.data.choices.join(','));
  assert.strictEqual(F.luecke.check(t, 'traurig').errorCode, 'WORT_VERWECHSELT');
  assert.strictEqual(F.luecke.check(t, 'fro').errorCode.slice(0, 3), 'RS_');
  assert.strictEqual(F.luecke.make('muede', 'S', rng, 1, { vorlage: 't_bin' }).data.sub, 'tippen');
  const st = F.stimmt.make('froh', 'F', rng, 1, { vorlage: 't_bin', stimmt: false });
  assert.ok(W[st.data.bild].wortart === 'adjektiv' && st.data.bild !== 'froh');
});

test('Sätze bauen mit weil: Hauptsatz steht fest davor, Verb am Ende (NS_VERB), Prompt und Hilfe passen', () => {
  const t = LA.app.FORMEN.saetze.make('muede', 'S', LA.rng.mulberry32(1), 1, { vorlage: 't_weil' });
  assert.strictEqual(t.data.vor, 'Ich bin müde,');
  assert.strictEqual(t.data.satz, 'Ich bin müde, weil ich viel spiele.');
  assert.strictEqual(t.prompt, 'Bau den Satz.');
  assert.strictEqual(t.hints[0].text, 'Im weil-Satz steht das Verb am Ende.');
  assert.ok(LA.app.FORMEN.saetze.check(t, [0, 1, 2, 3]).ok);
  assert.strictEqual(LA.app.FORMEN.saetze.check(t, [0, 1, 3, 2]).errorCode, 'NS_VERB');
});

test('Hör-Memory und Bildkarten: nie zwei Wörter mit demselben Bild (ängstlich / die Angst)', () => {
  assert.deepStrictEqual(K.verschiedeneBilder(['angst', 'froh', 'aengstlich', 'muede']), ['angst', 'froh', 'muede']);
  const rng = LA.rng.mulberry32(2);
  for (let i = 0; i < 300; i++) {
    const ids = LA.app._intern.memoryWoerter(1, 'S', 6, rng), b = ids.map(id => W[id].bild);
    assert.strictEqual(new Set(b).size, ids.length, ids.join(','));
  }
  for (let i = 0; i < 200; i++) assert.ok(!K.ablenker('aengstlich', 5, rng).some(id => W[id].bild === W.aengstlich.bild));
});

test('ohneMehrzahl: Abstrakta (die Angst) nicht in „Eins oder viele?“, in anderen Wortübungen schon', () => {
  setApp();
  assert.strictEqual(LA.app.FORMEN.einsviele.passt('angst', 'S'), false);
  assert.strictEqual(LA.app.FORMEN.einsviele.passt('stift', 'S'), true);
  assert.strictEqual(LA.app.FORMEN.artikel.passt('angst', 'S'), true);
});

test('Lückensatz „___, Lea!“: Komma bleibt im Satz, Lösung ist nur das Wort', () => {
  setApp();
  const t = LA.app.FORMEN.luecke.make('hallo', 'S', LA.rng.mulberry32(1), 1, { vorlage: 't_gruss' });
  assert.strictEqual(t.solution, 'Hallo');
  assert.ok(LA.app.FORMEN.luecke.check(t, 'Hallo').ok);
  assert.strictEqual(LA.app.FORMEN.luecke.check(t, 'Tschüss').errorCode, 'WORT_VERWECHSELT');
  assert.strictEqual(t.data.zeichen, ',');
});

test('Lückensatz Adjektiv mit Wortliste: falsche Karten aus der Liste des Slots (K11: „Der Ball ist ___.“ nur mit Farben)', () => {
  for (let s = 1; s <= 200; s++) {
    const t = F.luecke.make('froh', 'F', LA.rng.mulberry32(s), 1, { vorlage: 't_fuehl' });
    assert.deepStrictEqual(t.data.choices.slice().sort(), ['froh', 'traurig', 'wütend'], 'Seed ' + s);
  }
});

console.log(n + ' Tests bestanden (Kisten-Logik mit Verben).');
